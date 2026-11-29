import { CURRENT_SITE_INFO } from '../const';
import { isChinese, fillPlaceholder } from '../core/text';
import { getDoubanInfo } from '../douban/api';
import { matchTrailingYear, isSameTitle, dedupeTitleHtml } from './title';
import { createDoubanDom } from './card';
import $ from 'jquery';

// BTN 横幅下方新增中文片名行：中文片名点击跳转片名数据的来源（豆瓣或 TMDB），其后保留站点原英文片名与年份，
// 如「翠鸟谋杀案 Marble Hall Murders (2026)」，横幅本身保持站点原样
const addTitleLine = (doubanData, titleLink) => {
  const { addTitleLineAfter, addTitleLineHtml } = CURRENT_SITE_INFO;
  const chineseTitle = doubanData.chineseTitle;
  if (!addTitleLineAfter || !addTitleLineHtml || !chineseTitle) {
    return false;
  }
  const anchor = document.querySelector(addTitleLineAfter);
  if (!anchor) {
    return false;
  }
  // 插入点取横幅所在 h2 的父容器之后（横幅与播放按钮之间），无 h2 时退化到横幅的父节点
  const host = (anchor.closest('h2') || anchor).parentNode;
  if (!host || !host.parentNode || document.querySelector('.douban-title-line')) {
    return true;
  }
  // 英文片名取自 document.title（如 Ghost Adventures :: BroadcasTheNet），年份取自 First Aired
  const rawTitle = (document.title.split(' :: ')[0] || '').trim();
  // document.title 有时自带年份（如 Monster (2022) :: BroadcasTheNet），先取下避免拼出两个年份
  const titleYear = rawTitle.match(/\((\d{4})\)\s*$/);
  const nativeTitle = rawTitle.replace(/\s*\(\d{4}\)\s*$/, '');
  const airedRow = Array.prototype.find.call(
    document.querySelectorAll('tr'),
    (row) => /First Aired/i.test(row.textContent),
  );
  const airedYear = airedRow && airedRow.textContent.match(/\b(?:19|20)\d{2}\b/);
  // 年份优先用 First Aired，没有该行时回退用片名自带的年份
  const year = (airedYear && airedYear[0]) || (titleYear && titleYear[1]) || '';
  // 豆瓣片名与站点原英文片名相同时（条目没有中文片名时豆瓣会返回英文原名），
  // 只保留豆瓣片名，不再重复拼一遍原英文片名
  const titleDuplicated = isSameTitle(chineseTitle, nativeTitle);
  const titleText = titleDuplicated && year && !matchTrailingYear(chineseTitle)
    ? `${chineseTitle} (${year})`
    : chineseTitle;
  let titleHtml = fillPlaceholder(addTitleLineHtml, 'link', titleLink);
  titleHtml = fillPlaceholder(titleHtml, 'title', titleText);
  titleHtml = fillPlaceholder(titleHtml, 'nativeTitle', titleDuplicated ? '' : (year ? `${nativeTitle} (${year})` : nativeTitle))
    // 没有原英文片名时去掉模板里多余的空格
    .replace(/\s+<\/a>/, '</a>');
  const wrapper = document.createElement('div');
  wrapper.innerHTML = titleHtml;
  host.parentNode.insertBefore(wrapper.firstChild, host.nextSibling);
  return true;
};
// BTN Series Summary：以原生 tab 形式融入豆瓣简介（左侧豆图标 + 右侧中文简介），
// 点击互斥状态手动管理，风格完全复用站点 jQuery UI tabs 的类名
const addDoubanSummaryTab = (doubanData) => {
  const { addSummaryTab, addSummaryTabIcon } = CURRENT_SITE_INFO;
  // 豆瓣没有中文简介时不增加 tab
  const summary = doubanData.summary && doubanData.summary !== '暂无相关剧情介绍' && isChinese(doubanData.summary)
    ? doubanData.summary
    : '';
  if (!addSummaryTab || !summary) {
    return false;
  }
  const tabs = document.querySelector(addSummaryTab);
  if (!tabs) {
    return false;
  }
  const panelId = 'douban-summary-panel';
  if (document.getElementById(panelId)) {
    return true;
  }
  const nav = tabs.querySelector('ul.ui-tabs-nav');
  if (!nav) {
    return false;
  }
  const li = document.createElement('li');
  li.className = 'ui-state-default ui-corner-left';
  li.innerHTML = `<a href="#${panelId}" target="_self" title="豆瓣简介"><img src="${addSummaryTabIcon}" width="17" height="17" alt="Douban"></a>`;
  nav.insertBefore(li, nav.firstChild);
  const panel = document.createElement('div');
  panel.id = panelId;
  panel.className = 'ui-tabs-panel ui-widget-content ui-corner-bottom ui-tabs-hide';
  const text = document.createElement('div');
  text.className = 'douban-summary-tab-text';
  text.textContent = summary;
  panel.appendChild(text);
  tabs.appendChild(panel);
  const nativeLis = Array.prototype.filter.call(nav.children, (item) => item !== li);
  const nativePanels = Array.prototype.filter.call(tabs.querySelectorAll('.ui-tabs-panel'), (item) => item !== panel);
  // 默认选中豆瓣 tab：进页面即显示中文简介，原生日志 tab 的选中态一并取消
  nativeLis.forEach((item) => item.classList.remove('ui-tabs-selected', 'ui-state-active'));
  nativePanels.forEach((item) => item.classList.add('ui-tabs-hide'));
  li.classList.add('ui-tabs-selected', 'ui-state-active');
  panel.classList.remove('ui-tabs-hide');
  const anchor = li.querySelector('a');
  anchor.addEventListener('click', (event) => {
    event.preventDefault();
    nativeLis.forEach((item) => item.classList.remove('ui-tabs-selected', 'ui-state-active'));
    nativePanels.forEach((item) => item.classList.add('ui-tabs-hide'));
    li.classList.add('ui-tabs-selected', 'ui-state-active');
    panel.classList.remove('ui-tabs-hide');
  });
  // 原生 tab 的切换由站点 widget 完成，其后隐藏豆瓣面板并取消选中态
  nativeLis.forEach((item) => {
    const nativeAnchor = item.querySelector('a');
    if (nativeAnchor) {
      nativeAnchor.addEventListener('click', () => {
        setTimeout(() => {
          li.classList.remove('ui-tabs-selected', 'ui-state-active');
          panel.classList.add('ui-tabs-hide');
        }, 0);
      });
    }
  });
  return true;
};
const replaceNativeInfo = (doubanData, doubanLink, titleLink = doubanLink) => {
  const {
    addTitleAfter, addTitleBefore, addTitleInside, addTitleHtml, addTitleYearFrom,
    replaceOverview, replaceOverviewLabel,
    replaceRating, replaceRatingHtml, replaceRatingPosition, renameRatingLabel,
    starFullHtml, starEmptyHtml, ratingSourceLabel,
    ratingRewriteHtml, removeRatingVotes, groupRating,
    addLinkButtonAfter, addLinkButtonHtml,
    addTitleLineAfter,
    addSummaryTab,
  } = CURRENT_SITE_INFO;
  if (!doubanData || !(addTitleAfter || addTitleBefore || addTitleInside || addTitleLineAfter || addSummaryTab || replaceOverview || replaceOverviewLabel)) {
    return false;
  }
  if (document.documentElement.dataset.doubanInserted) {
    return true;
  }
  const score = doubanData.average;
  const votes = doubanData.votes ?? 0;
  const votesComma = String(votes).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const chineseTitle = doubanData.chineseTitle;
  // 豆瓣没有中文简介时保留站点原简介
  const summary = doubanData.summary && doubanData.summary !== '暂无相关剧情介绍' && isChinese(doubanData.summary)
    ? doubanData.summary
    : '';
  let replaced = false;

  // 横幅下方新增中文片名行，横幅保持站点原样（如 BTN 顶部 TVDB 横幅）
  if (addTitleLine(doubanData, titleLink)) {
    replaced = true;
  }

  // 中文片名：挂在站内原片名旁边，点击跳转数据来源站的条目页
  if (addTitleHtml && chineseTitle) {
    // 年份从配置的元素里提取（如站点信息表的 Released 行），取不到时 {year} 替换为空，
    // 便于拼出「追风筝的人 (2007)」这类片名
    const yearSource = addTitleYearFrom ? $(addTitleYearFrom).first().text() : '';
    const yearMatched = yearSource.match(/\b(?:19|20)\d{2}\b/);
    let titleHtml = fillPlaceholder(addTitleHtml, 'link', titleLink);
    titleHtml = fillPlaceholder(titleHtml, 'title', chineseTitle);
    titleHtml = fillPlaceholder(titleHtml, 'year', yearMatched ? ` (${yearMatched[0]})` : '');
    // 站点原片名与豆瓣/TMDB 片名相同时（条目没有中文片名时豆瓣会返回英文原名），
    // 删掉站点原片名只保留豆瓣片名，避免同一个片名并排出现两遍
    const siteTitleText = $(addTitleInside || addTitleAfter || addTitleBefore).first().text();
    const { html: mergedTitleHtml, duplicated } = dedupeTitleHtml(titleHtml, siteTitleText);
    if (addTitleInside) {
      const host = $(addTitleInside).first()[0];
      if (host) {
        const link = $(mergedTitleHtml)[0];
        // 片名文本通常是容器最后一个子节点；容器末尾是其他元素时（如 IPT 片名区末尾
        // 跟着评分框），回退取第一个文本子节点
        const lastText = host.lastChild && host.lastChild.nodeType === 3
          ? host.lastChild
          : Array.prototype.find.call(
            host.childNodes,
            (node) => node.nodeType === 3 && node.textContent.trim(),
          );
        // 行尾的 (年份) 挪到中文片名之后，如 Wings of Dread (2026) → Wings of Dread 追风筝的人 (2026)
        const yearMatched = lastText && lastText.nodeType === 3 &&
          lastText.textContent.match(/^([\s\S]*?)(\s*\(\d{4}\)\s*)$/);
        // 片名文本后紧邻插入，避免容器末尾是其他元素时（如 IPT 的片名区末尾跟着
        // 评分框）把中文片名追加到容器尾部
        const titleParent = lastText && lastText.nodeType === 3 ? lastText.parentNode : null;
        if (duplicated) {
          // 站点原片名与豆瓣片名是同一个：删掉站点原片名，只保留豆瓣片名
          // （年份已由 dedupeTitleHtml 补到豆瓣片名上）。站点片名本身是链接时
          // （如 HDS 的 #imdb td.header b a）把豆瓣片名放到它后面，避免链接套链接
          if (host.tagName === 'A') {
            host.parentNode.insertBefore(link, host.nextSibling);
            host.remove();
          } else if (titleParent) {
            titleParent.insertBefore(link, lastText.nextSibling);
            lastText.remove();
          } else {
            host.appendChild(link);
          }
        } else if (titleParent) {
          if (yearMatched) {
            lastText.textContent = `${yearMatched[1].replace(/\s+$/, '')} `;
            titleParent.insertBefore(link, lastText.nextSibling);
            titleParent.insertBefore(document.createTextNode(` ${yearMatched[2].trim()}`), link.nextSibling);
          } else {
            let after = lastText;
            if (!/\s$/.test(lastText.textContent)) {
              const space = document.createTextNode(' ');
              titleParent.insertBefore(space, lastText.nextSibling);
              after = space;
            }
            titleParent.insertBefore(link, after.nextSibling);
          }
        } else {
          host.appendChild(link);
        }
        replaced = true;
      }
    } else {
      const $titleAnchor = $(addTitleAfter || addTitleBefore).first();
      if ($titleAnchor.length) {
        if (addTitleAfter) {
          $titleAnchor.after(mergedTitleHtml);
        } else {
          $titleAnchor.before(mergedTitleHtml);
        }
        // 站点原片名与豆瓣片名相同时删掉站点原片名，只保留豆瓣片名
        if (duplicated) {
          $titleAnchor.remove();
        }
        replaced = true;
      }
    }
  }

  // 剧情：整个元素文本替换，原内容留作 tooltip
  if (replaceOverview && summary) {
    const $overview = $(replaceOverview).first();
    if ($overview.length) {
      const original = $overview.text().trim();
      $overview.text(summary).attr('title', original);
      replaced = true;
    }
  }

  // 剧情：站点剧情是「Plot:」标签后的裸文本节点时，替换该文本节点
  if (replaceOverviewLabel && summary) {
    const label = Array.prototype.find.call(
      document.querySelectorAll('font,strong,b,span,td'),
      (element) => element.children.length === 0 && element.textContent.trim() === replaceOverviewLabel,
    );
    if (label) {
      let node = label.nextSibling;
      while (node && !(node.nodeType === 3 && node.textContent.trim())) {
        node = node.nextSibling;
      }
      // 标签可能是父容器的最后一个子节点（如 AR 的 <span><span class="size4">PLOT</span></span>），
      // 剧情文本跟在父容器之后，此时从父容器继续向后查找文本节点
      if (!node && label.parentNode && label.parentNode !== document.body) {
        node = label.parentNode.nextSibling;
        while (node && !(node.nodeType === 3 && node.textContent.trim())) {
          node = node.nextSibling;
        }
      }
      if (node) {
        node.textContent = ` ${summary} `;
        replaced = true;
      }
    }
  }

  // 评分：在站点评分元素旁插入豆瓣评分，沿用站点自身样式类
  if (replaceRating && score && replaceRatingHtml) {
    let $rating = $(replaceRating).first();
    if ($rating.length) {
      // 站点评分重写：把站点自身的星级图评分改成文字标签，并把另行展示的票数
      // 并进同一行，如 HDT 的「⭐ 6.5/10 + Votes: 38716」→「IMDB：6.5/10（Votes: 38716）」
      if (ratingRewriteHtml) {
        const ratingNode = $rating[0];
        // 评分值：取评分元素自身的 alt，取不到再取紧随其后的评分文本
        let siteScore = ratingNode.getAttribute('alt') || '';
        const ratingTrailing = ratingNode.nextSibling;
        if (!siteScore && ratingTrailing && ratingTrailing.nodeType === 3) {
          siteScore = ratingTrailing.textContent.trim();
        }
        siteScore = siteScore.replace(/\/\s*10\s*$/, '').trim();
        // 票数值：票数标签后紧跟的文本，取到后把整行票数清掉避免留下空行。
        // 票数必须紧跟标签之后，取不到就原样保留该行，避免误删站内其他内容
        let siteVotes = '';
        if (removeRatingVotes) {
          const $votesLabel = $(removeRatingVotes).first();
          const votesLabel = $votesLabel[0];
          const votesText = votesLabel && votesLabel.nextSibling;
          if (votesText && votesText.nodeType === 3 && /\d/.test(votesText.textContent)) {
            const votesParent = votesLabel.parentNode;
            const afterLabel = votesText.nextSibling;
            siteVotes = votesText.textContent.trim().replace(/,/g, '');
            votesParent.removeChild(votesText);
            votesParent.removeChild(votesLabel);
            if (afterLabel && afterLabel.nodeType === 1 && afterLabel.nodeName === 'BR') {
              votesParent.removeChild(afterLabel);
            }
          }
        }
        const siteVotesComma = siteVotes ? Number(siteVotes).toLocaleString('en-US') : '';
        let rewrittenHtml = fillPlaceholder(ratingRewriteHtml, 'siteScore', siteScore);
        rewrittenHtml = fillPlaceholder(rewrittenHtml, 'siteVotes', siteVotes);
        rewrittenHtml = fillPlaceholder(rewrittenHtml, 'siteVotesComma', siteVotesComma);
        const $rewritten = $(rewrittenHtml);
        $rewritten.insertBefore($rating);
        $rating.remove();
        // 原评分元素后面紧跟的评分文本（如「&nbsp;&nbsp;6.5/10」）一并移除
        if (ratingTrailing && ratingTrailing.nodeType === 3 && ratingTrailing.parentNode) {
          ratingTrailing.parentNode.removeChild(ratingTrailing);
        }
        $rating = $rewritten;
      }
      // 站点评分标签改名（如 HDB 的 Rating → IMDB Rating），豆瓣评分单独占一行
      if (renameRatingLabel) {
        const $label = $rating.find('th, td')
          .filter((index, element) => /^\s*Rating\b/i.test(element.textContent))
          .first();
        if ($label.length) {
          // 标签常包裹在 <b>Rating:</b> 这类加粗子元素里，改子元素文本以保留站点样式
          const $bold = $label.find('b, strong').first();
          if ($bold.length) {
            $bold.text(renameRatingLabel);
          } else {
            $label.text(renameRatingLabel);
          }
        }
      }
      // 站点评分未标注来源时（如 FL 的纯星图评分），在星星图标后补上来源名称
      if (ratingSourceLabel) {
        const $icon = $rating.find('img').first();
        if ($icon.length) {
          $icon.after(` ${ratingSourceLabel}`);
        }
      }
      // 星级条宽度：豆瓣分按 /10 换算成百分比，供站点自身的星级样式使用
      const scorePercent = /^\d+(?:\.\d+)?$/.test(String(score))
        ? `${Math.round(parseFloat(score) * 10)}%`
        : '0%';
      // 星级条宽度（像素）：按站点星级图总宽 200px / 10 分折算，
      // 供直接复用站点星级条元素的站点使用（如 IPT 的 .imdb-rating）
      const scoreWidth = /^\d+(?:\.\d+)?$/.test(String(score))
        ? `${Math.round(parseFloat(score) * 20)}px`
        : '0px';
      let ratingHtml = fillPlaceholder(replaceRatingHtml, 'link', doubanLink);
      ratingHtml = fillPlaceholder(ratingHtml, 'score', score);
      ratingHtml = fillPlaceholder(ratingHtml, 'scorePercent', scorePercent);
      ratingHtml = fillPlaceholder(ratingHtml, 'scoreWidth', scoreWidth);
      ratingHtml = fillPlaceholder(ratingHtml, 'votesComma', votesComma);
      // 星星图标沿用站点自身的满星/空星片段（如 HDS 的盒式星级），按豆瓣分折算满星数
      if (starFullHtml && starEmptyHtml) {
        const fullStars = Math.max(0, Math.min(10, Math.round(parseFloat(score))));
        let stars = '';
        for (let star = 0; star < 10; star++) {
          stars += star < fullStars ? starFullHtml : starEmptyHtml;
        }
        ratingHtml = ratingHtml.replace(/\{stars\}/g, stars);
      }
      ratingHtml = fillPlaceholder(ratingHtml, 'votes', votes);
      // 评分重写后原评分元素可能被换成多个节点，统一取首/末节点作为插入锚点，
      // 否则豆瓣评分会被重复插到每个节点后面
      const $ratingFirst = $rating.first();
      const $ratingLast = $rating.last();
      if (groupRating) {
        // 评分分组：站点评分框与豆瓣评分框放进同一个右对齐弹性容器，
        // 固定两行显示（站点评分与片名同行在上，豆瓣评分在下），两行左对齐
        const $group = $('<div class="douban-rating-group"></div>');
        $group.insertBefore($ratingFirst);
        $group.append($rating).append(ratingHtml);
      } else if (replaceRatingPosition === 'before') {
        $ratingFirst.before(ratingHtml);
      } else {
        $ratingLast.after(ratingHtml);
      }
      replaced = true;
    }
  }

  // Series Summary：以原生 tab 形式融入豆瓣简介（豆图标 + 中文简介）
  if (addDoubanSummaryTab(doubanData)) {
    replaced = true;
  }

  // 外链按钮：在站点自身的外部链接按钮旁加入豆瓣按钮
  if (addLinkButtonAfter && addLinkButtonHtml) {
    const $button = $(addLinkButtonAfter).first();
    if ($button.length) {
      $button.after(fillPlaceholder(addLinkButtonHtml, 'link', doubanLink));
      replaced = true;
    }
  }

  if (replaced) {
    document.documentElement.dataset.doubanInserted = '1';
  }
  return replaced;
};
// 影片没有豆瓣条目时，在站点外链按钮处插入暗色占位按钮，
// 与站点自身的「无数据」按钮（暗色、不可点击）保持一致
const addDarkLinkButton = () => {
  const { addDarkLinkButtonAfter, addDarkLinkButtonHtml } = CURRENT_SITE_INFO;
  if (!addDarkLinkButtonAfter || !addDarkLinkButtonHtml) {
    return;
  }
  const $button = $(addDarkLinkButtonAfter).first();
  if ($button.length) {
    $button.after(addDarkLinkButtonHtml);
  }
};
// 已做就地融合的站点只替换站内原生内容，不生成豆瓣卡片；
// 其余站点保持原有的豆瓣信息卡片
// link 由调用方给出：豆瓣有条目时是豆瓣详情页，只有 TMDB 兜底到时是 TMDB 条目页
const renderDoubanInfo = async (doubanInfo, doubanId, imdbId, link, titleLink) => {
  const nativeReplaceFields = [
    'addTitleAfter', 'addTitleBefore', 'addTitleInside', 'addTitleLineAfter',
    'addSummaryTab', 'replaceOverview', 'replaceOverviewLabel',
  ];
  if (nativeReplaceFields.some(field => CURRENT_SITE_INFO[field])) {
    const doubanData = doubanInfo || await getDoubanInfo(doubanId, imdbId);
    if (doubanData) {
      replaceNativeInfo(
        doubanData,
        link || `https://movie.douban.com/subject/${doubanId}`,
        titleLink,
      );
    }
  } else {
    await createDoubanDom(doubanId, imdbId, doubanInfo, link);
  }
};
export {
  addDarkLinkButton,
  renderDoubanInfo,
};
