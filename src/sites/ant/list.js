import { CURRENT_SITE_INFO, DOUBAN_SUBJECT_URL } from '../../const';
import { hasChineseText } from '../../core/text';
import { parseReleaseTitle, formatListTitle } from '../../release';
import { LIST_SEARCH_CONCURRENCY, getSubjectDetail, resolveListEntry, getListRating } from '../../list/data';
import { isBracketListYear } from '../../list/config';
import { getListTitleImdbId } from '../../list/generic';

// ---- 影片浏览页（torrents.php 不带 id）------------------------------------
// 一部影片一行 tr.group，行内自带海报、原片名 [年份]、标签与评分栏。
// 站点自己的悬浮窗（getCover）读元素上的 data-cover / data-title / data-summary
// 三个属性，因此不做自建面板，只做三件事：
//   1. 原片名下方补豆瓣/TMDB 中文片名 [年份]，字体样式逐个拷贝原标题
//   2. 评分栏补豆瓣评分，插在 IMDb 右侧，样式与站点其它评分一致
//   3. 海报链接与片名链接的 data-title / data-summary 换成中文，站点悬浮窗的
//      片名与简介随之替换，海报地址（data-cover）原样不动
// 数据只在扫页时取一次（中文片名、评分本来就要），悬浮窗只读页面里的属性，
// 不再额外发请求
const collectAntListGroups = () => {
  const { listPage = {} } = CURRENT_SITE_INFO;
  const rowSelector = listPage.row || 'tr.group';
  const groups = [];
  document.querySelectorAll(rowSelector).forEach(row => {
    if (row.dataset.doubanAntList) {
      return;
    }
    const info = row.querySelector('.group_info');
    const titleLink = info?.querySelector('a[href*="torrents.php?id="]');
    const groupId = (titleLink?.getAttribute('href')?.match(/id=(\d+)/) || [])[1];
    if (!info || !titleLink || !groupId) {
      return;
    }
    groups.push({
      row,
      info,
      titleLink,
      groupId,
      title: (titleLink.textContent || '').trim(),
      // 年份与原片名同行，写在方括号里：「片名 [2026] [R] by 导演」
      year: pickAntYear(titleLink.nextSibling?.textContent),
      imdbId: getListTitleImdbId(titleLink, row),
      // 站点的悬浮窗挂在 img 上：data-cover / data-title / data-summary 三个属性
      // 都写在 img.browse_poster 上，外层的 <a> 反而没有。取带 data-cover 的那个
      // 节点，鼠标放上去 getCover 读到的才是换过的内容
      posterNode: row.querySelector('.poster_wrap [data-cover]'),
    });
  });
  return groups;
};
// 站点把年份写在原片名后面的方括号里（「片名 [2026]」），优先取方括号中的那个；
// 取不到再退到第一个四位年份。片名本身带年份的（如 2001 太空漫游）
// 靠方括号优先才不会取错。调用方给原片名那一行的文本
const pickAntYear = (text) => {
  const value = String(text || '');
  return (value.match(/\[((?:19|20)\d{2})\]/) || value.match(/((?:19|20)\d{2})/) || [])[1] || '';
};
// 中文片名的落点：站点把「片名 [年份] [分级] by 导演」连同书签写成一整行，
// 行尾是 <br>，其后才是标签与评分栏。块级的中文片名若插在片名链接后面，
// 会把这一行从中间截断（导演、书签都被挤到下一行），所以要插到整行之后。
// 取标签、评分栏里最靠前的那个插在它前面，两者都没有就追加到末尾
const findAntListTitleRef = (parent) => Array.from(parent.children)
  .find(node => node.classList.contains('tags') || node.classList.contains('browse_rating'));
// 中文片名挂在原片名下方：块级、左对齐，字体样式逐个拷贝原标题的计算样式，
// 与其它站点的列表片名同一套做法（大小、颜色、粗细、字体全一致）。
// 站点把悬浮窗挂在行内的 onmouseover 上，中文片名照原片名挂一份，
// 光标放上去同样弹站点自己的悬浮窗
const insertAntListTitle = (titleLink, text, url) => {
  const parent = titleLink.parentNode;
  Array.from(parent.children)
    .filter(node => node.classList.contains('douban-ant-title'))
    .forEach(node => node.remove());
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noreferrer';
  anchor.title = text;
  anchor.textContent = text;
  anchor.setAttribute('onmouseover', 'getCover(event);');
  anchor.setAttribute('onmouseleave', 'ungetCover()');
  const titleStyle = getComputedStyle(titleLink);
  ['fontSize', 'color', 'fontWeight', 'fontFamily', 'fontStyle', 'lineHeight', 'letterSpacing', 'textTransform', 'textDecoration'].forEach(property => {
    anchor.style[property] = titleStyle[property];
  });
  const wrapper = document.createElement('div');
  wrapper.className = 'douban-ant-title';
  wrapper.style.setProperty('display', 'block', 'important');
  wrapper.style.setProperty('text-align', 'left', 'important');
  wrapper.appendChild(anchor);
  parent.insertBefore(wrapper, findAntListTitleRef(parent) || null);
  return anchor;
};
// 评分栏补豆瓣评分：站点自己的评分是一个个 .browse_rating 小方块
// （inline-block、深色底、圆角、11px 字），豆瓣照样做一个插在 IMDb 右侧，
// 没有 IMDb 评分时追加到末尾。内容、字号、颜色全靠站点自己的类，与其它评分一致
const insertAntListRating = (info, rating) => {
  info.querySelectorAll('.browse_rating.douban-ant-rating').forEach(node => node.remove());
  if (!rating) {
    return;
  }
  const box = document.createElement('div');
  box.className = 'browse_rating douban-ant-rating';
  const link = document.createElement('a');
  link.href = rating.link;
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.textContent = `${rating.label}:`;
  box.appendChild(link);
  box.appendChild(document.createTextNode(` ${rating.value}`));
  const imdbBox = Array.from(info.querySelectorAll('.browse_rating'))
    .find(item => item.querySelector('a[href*="imdb.com/title/"]'));
  if (imdbBox) {
    imdbBox.after(box);
  } else {
    info.appendChild(box);
  }
};
// 站点悬浮窗（getCover）读元素上的 data-title / data-summary / data-cover，
// 前两个换成豆瓣/TMDB 的中文片名与简介，海报地址原样不动。海报图、原片名链接与
// 新加的中文片名链接三处都换，光标放到哪里都弹中文内容。
// 中文片名那一行本来没有 data-cover（站点只在海报与原片名上放），补上原海报地址：
// 没有它悬浮窗会显示站点的「无海报」占位图，与原片名上的效果不一致
const applyAntCoverData = (nodes, info) => {
  const title = info.title || '';
  const summary = hasChineseText(info.summary) ? info.summary : '';
  const cover = info.cover || '';
  if (!title && !summary && !cover) {
    return;
  }
  nodes.filter(Boolean).forEach(node => {
    if (title) {
      node.setAttribute('data-title', title);
    }
    if (summary) {
      node.setAttribute('data-summary', summary);
    }
    if (cover) {
      node.setAttribute('data-cover', cover);
    }
  });
};
const addDoubanInfoToAntListGroup = async (group) => {
  group.row.dataset.doubanAntList = '1';
  const release = parseReleaseTitle(group.title) || {};
  // 年份取站点显示的：解析片名时可能把片名里的数字（2049）当年份
  if (group.year) {
    release.year = group.year;
  }
  // 与其它列表页同一套匹配：片名（含 AKA）检索 + IMDb 反查 + TMDB 兜底，
  // 匹配不到豆瓣条目、或没有中文片名时整个资源保持原样
  const entry = await resolveListEntry(release, group.imdbId);
  if (!entry) {
    return;
  }
  const { merged } = entry;
  const doubanId = merged.id || '';
  const doubanUrl = DOUBAN_SUBJECT_URL.replace('{doubanId}', doubanId);
  // 评分与简介在条目详情里，检索结果没有：走详情闸门，不被整页检索排队堵住。
  // 豆瓣没有条目时 merged 整份是 TMDB 数据，直接用它
  const detail = doubanId ? await getSubjectDetail(doubanId, group.imdbId, true, release) : null;
  const info = detail || merged;
  // 中文片名与原片名跳同一处（站点详情页）：片名取自豆瓣还是 TMDB 只影响文字内容，
  // 不影响跳转，读者点中文片名期望看到的就是这个资源的详情页
  const titleUrl = group.titleLink.getAttribute('href') || doubanUrl;
  const titleText = formatListTitle(merged, release, 0, isBracketListYear());
  const chineseTitle = insertAntListTitle(group.titleLink, titleText, titleUrl);
  // 评分不兜底：原站的评分栏里已经带着 TMDb 评分，豆瓣没有评分时留空即可
  insertAntListRating(group.info, getListRating(info, doubanId, false));
  // 悬浮窗只读页面里的属性：片名、简介换成豆瓣/TMDB 的中文内容，
  // 海报地址照原样带走，光标放上去不再发请求
  applyAntCoverData([group.posterNode, group.titleLink, chineseTitle], {
    title: titleText,
    summary: info.summary,
    cover: group.posterNode?.getAttribute('data-cover') || group.titleLink.getAttribute('data-cover') || '',
  });
};
// 与 Top10 一致的控制并发：一页几十部影片，逐个排队请求，避开豆瓣限流。
// 批次不重入：首屏批次要一部部过闸门，我们自己的插入又会触发 observer 补扫，
// 重入会让同一部影片并行处理多遍——评分插两遍、条目详情多打几次接口。
// 补扫在批次结束后自动再跑一轮，批次期间新出现的行（翻页、筛选）不会漏
let antListBatchRunning = false;
const processAntListGroups = async () => {
  if (antListBatchRunning) {
    return;
  }
  antListBatchRunning = true;
  try {
    let groups = collectAntListGroups();
    while (groups.length) {
      const workers = Array.from({ length: Math.min(LIST_SEARCH_CONCURRENCY, groups.length) }, async () => {
        while (groups.length) {
          await addDoubanInfoToAntListGroup(groups.shift());
        }
      });
      await Promise.all(workers);
      groups = collectAntListGroups();
    }
  } finally {
    antListBatchRunning = false;
  }
};
// 列表可能由脚本异步渲染（筛选、翻页、无限滚动），监听 DOM 变化补插新增的行
const observeAntList = () => {
  if (document.documentElement.dataset.doubanAntListObserver) {
    return;
  }
  document.documentElement.dataset.doubanAntListObserver = '1';
  let timer = null;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(processAntListGroups, 300);
  }).observe(document.body, { childList: true, subtree: true });
};
const addDoubanTitlesToAntList = async () => {
  observeAntList();
  await processAntListGroups();
};
export {
  pickAntYear,
  addDoubanTitlesToAntList,
};
