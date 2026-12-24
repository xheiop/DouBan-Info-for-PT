import { CURRENT_SITE_INFO } from '@/const';
import { hasChineseText, fillPlaceholder } from '@/core/text';
import { matchTrailingYear, isSameTitle, dedupeTitleHtml } from './title';
import { renderDoubanCard } from './card';
import { formatThousands, isTmdbRatingText } from './rating';
import { formatRating } from '@/media/model';
import $ from 'jquery';
import type { MediaInfo } from '@/media/model';
import type { DetailLinks } from '@/types/detail';
import type { SiteConfig } from '@/types/site-config';

// BTN 横幅下方新增中文片名行：中文片名点击跳转片名数据的来源（豆瓣或 TMDB），其后保留站点原英文片名与年份，
// 如「翠鸟谋杀案 Marble Hall Murders (2026)」，横幅本身保持站点原样
const addTitleLine = (doubanData: MediaInfo, titleLink: string) => {
  const { addTitleLineAfter, addTitleLineHtml } = CURRENT_SITE_INFO!;
  const chineseTitle = doubanData.title;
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
  host.parentNode.insertBefore(wrapper.firstChild as ChildNode, host.nextSibling);
  return true;
};
// BTN Series Summary：以原生 tab 形式融入豆瓣简介（左侧豆图标 + 右侧中文简介），
// 点击互斥状态手动管理，风格完全复用站点 jQuery UI tabs 的类名
const addDoubanSummaryTab = (doubanData: MediaInfo) => {
  const { addSummaryTab, addSummaryTabIcon } = CURRENT_SITE_INFO!;
  // 豆瓣没有中文简介时不增加 tab
  const summary = hasChineseText(doubanData.summary) ? doubanData.summary : '';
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
  const anchor = li.querySelector('a') as HTMLAnchorElement;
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
// 配置了其中任一字段的站点走就地融合，否则插入豆瓣卡片
const NATIVE_FUSION_FIELDS: (keyof SiteConfig)[] = [
  'addTitleAfter', 'addTitleBefore', 'addTitleInside', 'addTitleLineAfter',
  'addSummaryTab', 'replaceOverview', 'replaceOverviewLabel',
];
const usesNativeFusion = () => NATIVE_FUSION_FIELDS.some(field => CURRENT_SITE_INFO![field]);
// ---- 就地融合的各个步骤：每一步读自己那几个配置字段，命中并插入了内容时返回 true ----

// 站点原片名所在的文本节点：通常是容器最后一个子节点；容器末尾是其他元素时
// （如 IPT 片名区末尾跟着评分框），回退取第一个有内容的文本子节点
const findTitleTextNode = (host: Element) => (host.lastChild?.nodeType === 3
  ? host.lastChild
  : Array.from(host.childNodes).find((node) => node.nodeType === 3 && node.textContent?.trim()));

// addTitleInside：中文片名插进站点片名容器里，紧跟原片名文本
const insertTitleInside = (host: Element, link: Element, duplicated: boolean) => {
  const textNode = findTitleTextNode(host);
  const titleParent = textNode && textNode.nodeType === 3 ? textNode.parentNode : null;
  if (duplicated) {
    // 站点原片名与豆瓣片名是同一个：删掉站点原片名，只保留豆瓣片名
    // （年份已由 dedupeTitleHtml 补到豆瓣片名上）。站点片名本身是链接时
    // （如 HDS 的 #imdb td.header b a）把豆瓣片名放到它后面，避免链接套链接
    if (host.tagName === 'A') {
      host.parentNode?.insertBefore(link, host.nextSibling);
      host.remove();
    } else if (textNode && titleParent) {
      titleParent.insertBefore(link, textNode.nextSibling);
      textNode.remove();
    } else {
      host.appendChild(link);
    }
    return;
  }
  if (!textNode || !titleParent) {
    host.appendChild(link);
    return;
  }
  // 行尾的 (年份) 挪到中文片名之后，如 Wings of Dread (2026) → Wings of Dread 追风筝的人 (2026)
  const yearMatched = (textNode.textContent || '').match(/^([\s\S]*?)(\s*\(\d{4}\)\s*)$/);
  if (yearMatched) {
    textNode.textContent = `${yearMatched[1].replace(/\s+$/, '')} `;
    titleParent.insertBefore(link, textNode.nextSibling);
    titleParent.insertBefore(document.createTextNode(` ${yearMatched[2].trim()}`), link.nextSibling);
    return;
  }
  // 片名文本后紧邻插入（不是追加到容器尾部），与原片名之间留一个空格
  let after = textNode;
  if (!/\s$/.test(textNode.textContent || '')) {
    const space = document.createTextNode(' ');
    titleParent.insertBefore(space, textNode.nextSibling);
    after = space;
  }
  titleParent.insertBefore(link, after.nextSibling);
};

// 中文片名：挂在站内原片名旁边（addTitleInside / addTitleAfter / addTitleBefore），
// 点击跳转片名数据来源站的条目页
const insertChineseTitle = (chineseTitle: string, titleLink: string) => {
  const { addTitleAfter, addTitleBefore, addTitleInside, addTitleHtml, addTitleYearFrom } = CURRENT_SITE_INFO!;
  if (!addTitleHtml || !chineseTitle) {
    return false;
  }
  // 年份从配置的元素里提取（如站点信息表的 Released 行），取不到时 {year} 替换为空，
  // 便于拼出「追风筝的人 (2007)」这类片名
  const yearSource = addTitleYearFrom ? $(addTitleYearFrom).first().text() : '';
  const yearMatched = yearSource.match(/\b(?:19|20)\d{2}\b/);
  let titleHtml = fillPlaceholder(addTitleHtml, 'link', titleLink);
  titleHtml = fillPlaceholder(titleHtml, 'title', chineseTitle);
  titleHtml = fillPlaceholder(titleHtml, 'year', yearMatched ? ` (${yearMatched[0]})` : '');
  // 站点原片名与豆瓣/TMDB 片名相同时（条目没有中文片名时豆瓣会返回英文原名），
  // 删掉站点原片名只保留豆瓣片名，避免同一个片名并排出现两遍
  const siteTitleText = $(addTitleInside || addTitleAfter || addTitleBefore || '').first().text();
  const { html: mergedTitleHtml, duplicated } = dedupeTitleHtml(titleHtml, siteTitleText);
  if (addTitleInside) {
    const host = $(addTitleInside).first()[0];
    if (!host) {
      return false;
    }
    insertTitleInside(host, $(mergedTitleHtml)[0], duplicated);
    return true;
  }
  const $titleAnchor = $(addTitleAfter || addTitleBefore || '').first();
  if (!$titleAnchor.length) {
    return false;
  }
  if (addTitleAfter) {
    $titleAnchor.after(mergedTitleHtml);
  } else {
    $titleAnchor.before(mergedTitleHtml);
  }
  if (duplicated) {
    $titleAnchor.remove();
  }
  return true;
};

// 剧情（replaceOverview）：整个元素文本替换，原内容留作 tooltip
const replaceOverviewText = (summary: string) => {
  const { replaceOverview } = CURRENT_SITE_INFO!;
  const $overview = replaceOverview && summary ? $(replaceOverview).first() : $();
  if (!$overview.length) {
    return false;
  }
  const original = $overview.text().trim();
  $overview.text(summary).attr('title', original);
  return true;
};

// 从 node 开始往后找第一个有内容的文本节点
const nextTextNode = (node: ChildNode | null) => {
  let current = node;
  while (current && !(current.nodeType === 3 && current.textContent?.trim())) {
    current = current.nextSibling;
  }
  return current;
};
// 剧情（replaceOverviewLabel）：站点剧情是「Plot:」这类标签后的裸文本节点时，替换该文本节点
const replaceOverviewAfterLabel = (summary: string) => {
  const { replaceOverviewLabel } = CURRENT_SITE_INFO!;
  if (!replaceOverviewLabel || !summary) {
    return false;
  }
  const label = Array.from(document.querySelectorAll('font,strong,b,span,td'))
    .find((element) => element.children.length === 0 && element.textContent?.trim() === replaceOverviewLabel);
  if (!label) {
    return false;
  }
  // 标签可能是父容器的最后一个子节点（如 AR 的 <span><span class="size4">PLOT</span></span>），
  // 剧情文本跟在父容器之后，此时从父容器继续向后查找文本节点
  let node = nextTextNode(label.nextSibling);
  if (!node && label.parentElement && label.parentElement !== document.body) {
    node = nextTextNode(label.parentElement.nextSibling);
  }
  if (!node) {
    return false;
  }
  node.textContent = ` ${summary} `;
  return true;
};

// 站点评分重写（ratingRewriteHtml）：把站点自身的星级图评分改成文字标签，并把另行展示的
// 票数并进同一行，如 HDT 的「⭐ 6.5/10 + Votes: 38716」→「IMDB：6.5/10（Votes: 38716）」。
// 返回替换后的评分节点
const rewriteSiteRating = ($rating: JQuery) => {
  const { ratingRewriteHtml, removeRatingVotes } = CURRENT_SITE_INFO!;
  const ratingNode = $rating[0];
  // 评分值：取评分元素自身的 alt，取不到再取紧随其后的评分文本
  let siteScore = ratingNode.getAttribute('alt') || '';
  const ratingTrailing = ratingNode.nextSibling;
  if (!siteScore && ratingTrailing?.nodeType === 3) {
    siteScore = (ratingTrailing.textContent || '').trim();
  }
  siteScore = siteScore.replace(/\/\s*10\s*$/, '').trim();
  // 票数值：票数标签后紧跟的文本，取到后把整行票数清掉避免留下空行。
  // 票数必须紧跟标签之后，取不到就原样保留该行，避免误删站内其他内容
  let siteVotes = '';
  const votesLabel = removeRatingVotes ? $(removeRatingVotes).first()[0] : null;
  const votesText = votesLabel?.nextSibling;
  if (votesLabel?.parentNode && votesText?.nodeType === 3 && /\d/.test(votesText.textContent || '')) {
    const votesParent = votesLabel.parentNode;
    const afterLabel = votesText.nextSibling;
    siteVotes = (votesText.textContent || '').trim().replace(/,/g, '');
    votesParent.removeChild(votesText);
    votesParent.removeChild(votesLabel);
    if (afterLabel?.nodeType === 1 && afterLabel.nodeName === 'BR') {
      votesParent.removeChild(afterLabel);
    }
  }
  let rewrittenHtml = fillPlaceholder(ratingRewriteHtml || '', 'siteScore', siteScore);
  rewrittenHtml = fillPlaceholder(rewrittenHtml, 'siteVotes', siteVotes);
  rewrittenHtml = fillPlaceholder(rewrittenHtml, 'siteVotesComma', formatThousands(siteVotes));
  const $rewritten = $(rewrittenHtml);
  $rewritten.insertBefore($rating);
  $rating.remove();
  // 原评分元素后面紧跟的评分文本（如「&nbsp;&nbsp;6.5/10」）一并移除
  if (ratingTrailing?.nodeType === 3 && ratingTrailing.parentNode) {
    ratingTrailing.parentNode.removeChild(ratingTrailing);
  }
  return $rewritten;
};
// 站点评分的标签与来源（renameRatingLabel / ratingSourceLabel）
const labelSiteRating = ($rating: JQuery) => {
  const { renameRatingLabel, ratingSourceLabel } = CURRENT_SITE_INFO!;
  // 站点评分标签改名（如 HDB 的 Rating → IMDB Rating），豆瓣评分单独占一行
  if (renameRatingLabel && !isTmdbRatingText($rating.text())) {
    const $label = $rating.find('th, td')
      .filter((index, element) => /^\s*Rating\b/i.test(element.textContent || ''))
      .first();
    // 标签常包裹在 <b>Rating:</b> 这类加粗子元素里，改子元素文本以保留站点样式
    const $bold = $label.find('b, strong').first();
    if ($bold.length) {
      $bold.text(renameRatingLabel);
    } else if ($label.length) {
      $label.text(renameRatingLabel);
    }
  }
  // 站点评分未标注来源时（如 FL 的纯星图评分），在星星图标后补上来源名称
  if (ratingSourceLabel) {
    $rating.find('img').first().after(` ${ratingSourceLabel}`);
  }
};
// 豆瓣评分的 HTML：按站点模板（replaceRatingHtml）填入分数、票数、星级
// score 是展示用的分数文本（一位小数），没有评分时为空串
const buildRatingHtml = (score: string, votes: number, doubanLink: string) => {
  const { replaceRatingHtml, starFullHtml, starEmptyHtml } = CURRENT_SITE_INFO!;
  const numericScore = /^\d+(?:\.\d+)?$/.test(String(score)) ? parseFloat(score) : 0;
  let ratingHtml = fillPlaceholder(replaceRatingHtml || '', 'link', doubanLink);
  ratingHtml = fillPlaceholder(ratingHtml, 'score', score);
  // 星级条宽度：豆瓣分按 /10 换算成百分比，供站点自身的星级样式使用
  ratingHtml = fillPlaceholder(ratingHtml, 'scorePercent', `${Math.round(numericScore * 10)}%`);
  // 星级条宽度（像素）：按站点星级图总宽 200px / 10 分折算，
  // 供直接复用站点星级条元素的站点使用（如 IPT 的 .imdb-rating）
  ratingHtml = fillPlaceholder(ratingHtml, 'scoreWidth', `${Math.round(numericScore * 20)}px`);
  ratingHtml = fillPlaceholder(ratingHtml, 'votesComma', formatThousands(votes));
  // 人数括注，与站点 IMDb 评分行的「7.5/10（12345 votes）」写法一致（见 detail/imdb-rating.ts 的 labelTable）
  ratingHtml = fillPlaceholder(ratingHtml, 'votesText', votes > 0 ? `（${votes} votes）` : '');
  // 星星图标沿用站点自身的满星/空星片段（如 HDS 的盒式星级），按豆瓣分折算满星数
  if (starFullHtml && starEmptyHtml) {
    const fullStars = Math.max(0, Math.min(10, Math.round(parseFloat(score))));
    const stars = Array.from({ length: 10 }, (_, star) => (star < fullStars ? starFullHtml : starEmptyHtml)).join('');
    // 星级片段是配置里的 HTML，不转义
    ratingHtml = ratingHtml.replace(/\{stars\}/g, () => stars);
  }
  return fillPlaceholder(ratingHtml, 'votes', votes);
};
// 评分：在站点评分元素旁插入豆瓣评分，沿用站点自身样式类
const insertRating = (score: string, votes: number, doubanLink: string) => {
  const { replaceRating, replaceRatingHtml, replaceRatingPosition, ratingRewriteHtml, groupRating } = CURRENT_SITE_INFO!;
  let $rating = replaceRating && score && replaceRatingHtml ? $(replaceRating).first() : $();
  if (!$rating.length) {
    return false;
  }
  if (ratingRewriteHtml) {
    $rating = rewriteSiteRating($rating);
  }
  labelSiteRating($rating);
  const ratingHtml = buildRatingHtml(score, votes, doubanLink);
  // 评分重写后原评分元素可能被换成多个节点，统一取首/末节点作为插入锚点，
  // 否则豆瓣评分会被重复插到每个节点后面
  if (groupRating) {
    // 评分分组：站点评分框与豆瓣评分框放进同一个右对齐弹性容器，
    // 固定两行显示（站点评分与片名同行在上，豆瓣评分在下），两行左对齐
    const $group = $('<div class="douban-rating-group"></div>');
    $group.insertBefore($rating.first());
    $group.append($rating).append(ratingHtml);
  } else if (replaceRatingPosition === 'before') {
    $rating.first().before(ratingHtml);
  } else {
    $rating.last().after(ratingHtml);
  }
  return true;
};

// 外链按钮：在站点自身的外部链接按钮旁加入豆瓣按钮
const addLinkButton = (doubanLink: string) => {
  const { addLinkButtonAfter, addLinkButtonHtml } = CURRENT_SITE_INFO!;
  const $button = addLinkButtonAfter && addLinkButtonHtml ? $(addLinkButtonAfter).first() : $();
  if (!$button.length) {
    return false;
  }
  $button.after(fillPlaceholder(addLinkButtonHtml || '', 'link', doubanLink));
  return true;
};

// 就地融合：保留站点原片名/原简介，把中文片名挂到原片名旁边，中文简介替换原简介，
// 并在站点评分和外链按钮处加入豆瓣入口。同一页面只做一次
const replaceNativeInfo = (doubanData: MediaInfo | null, doubanLink: string, titleLink = doubanLink) => {
  if (!doubanData || document.documentElement.dataset.doubanInserted) {
    return;
  }
  // 豆瓣没有中文简介时保留站点原简介
  const summary = hasChineseText(doubanData.summary) ? doubanData.summary : '';
  // 每一步都要执行，不能因为前面命中就短路
  const results = [
    // 横幅下方新增中文片名行，横幅保持站点原样（如 BTN 顶部 TVDB 横幅）
    addTitleLine(doubanData, titleLink),
    insertChineseTitle(doubanData.title, titleLink),
    replaceOverviewText(summary),
    replaceOverviewAfterLabel(summary),
    // 站点评分模板是豆瓣样式的，只插豆瓣评分；TMDB 兜底的评分不放进来，免得冒充豆瓣
    insertRating(doubanData.ratingSource === 'douban' ? formatRating(doubanData.rating) : '', doubanData.votes, doubanLink),
    // Series Summary：以原生 tab 形式融入豆瓣简介（豆图标 + 中文简介）
    addDoubanSummaryTab(doubanData),
    addLinkButton(doubanLink),
  ];
  if (results.some(Boolean)) {
    document.documentElement.dataset.doubanInserted = '1';
  }
};
// 影片没有豆瓣条目时，在站点外链按钮处插入暗色占位按钮，
// 与站点自身的「无数据」按钮（暗色、不可点击）保持一致
const addDarkLinkButton = () => {
  const { addDarkLinkButtonAfter, addDarkLinkButtonHtml } = CURRENT_SITE_INFO!;
  if (!addDarkLinkButtonAfter || !addDarkLinkButtonHtml) {
    return;
  }
  const $button = $(addDarkLinkButtonAfter).first();
  if ($button.length) {
    $button.after(addDarkLinkButtonHtml);
  }
};
// 通用详情页：配置了就地融合字段的站点替换站内原生内容，其余站点插入豆瓣卡片。
// link 是豆瓣条目页（豆瓣没有条目时是 TMDB 条目页），titleLink 是片名数据来源的条目页
const renderGenericDetail = async (info: MediaInfo | null, { link, titleLink = link }: DetailLinks) => {
  if (usesNativeFusion()) {
    replaceNativeInfo(info, link, titleLink);
  } else {
    await renderDoubanCard(info, link);
  }
};
export {
  addDarkLinkButton,
  renderGenericDetail,
};
