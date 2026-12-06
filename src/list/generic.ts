import { CURRENT_SITE_INFO, getDoubanSubjectUrl } from '@/const';
import { parseReleaseTitle, formatListTitle } from '@/release-name';
import { BATCH_CONCURRENCY, resolveListEntry } from './data';
import { bindListPopup } from './popup';
import { createBatchRunner, observeDomChanges } from '@/core/batch';
import { copyTextStyle } from './dom';
import { addListLinkButton, addListRating } from './row-extras';
import type { ListPageConfig } from '@/types/site-config';
import type { ReleaseInfo } from '@/release-name';

// 列表页的一条种子：同一种子的多个链接（标题、做种数、评论数）按编号并成一条，
// link / text 取文本最长的那个作为原标题
interface ListTitleLink {
  link: HTMLAnchorElement;
  text: string;
}
interface ListTitleItem extends ListTitleLink {
  id: string;
  imdbId: string;
  row: Element | null;
  links: ListTitleLink[];
}
const GRID_STYLE_PROPERTIES = ['gridArea', 'gridRow', 'gridColumn'] as const;

// 中文片名挂在原标题下方：块级元素、左对齐，字体样式逐个拷贝原标题的计算样式，
// 保证大小、颜色、粗细与原标题一致
const insertListTitle = (
  titleLink: HTMLAnchorElement,
  titleText: string,
  doubanLink: string,
  doubanId: string,
  imdbId = '',
  release: ReleaseInfo | null = null,
) => {
  // 站点异步重绘后行里可能留着上一轮的豆瓣片名，先摘掉再插，避免同一行出现两条
  const staleSibling = titleLink.nextElementSibling;
  if (staleSibling?.classList.contains('douban-list-title')) {
    staleSibling.remove();
  }
  const wrapper = document.createElement('div');
  wrapper.className = 'douban-list-title';
  // 块级 + 左对齐，用 important 压过站点自身可能存在的容器对齐规则
  // （如 .torrent .torrent-title 的居中对齐）
  wrapper.style.setProperty('display', 'block', 'important');
  wrapper.style.setProperty('text-align', 'left', 'important');
  const { titleLinkTo, titleStyleFrom } = CURRENT_SITE_INFO!.listPage || {};
  const anchor = document.createElement('a');
  // 跳站内详情页时与原标题同一处；悬浮面板不受影响，仍是 doubanLink 的条目
  anchor.href = titleLinkTo === 'site' ? titleLink.href : doubanLink;
  anchor.target = '_blank';
  anchor.rel = 'noreferrer';
  anchor.title = titleText;
  anchor.textContent = titleText;
  // 字体样式拷贝原标题的，否则中文片名会变成默认的链接蓝色
  copyTextStyle((titleStyleFrom && titleLink.querySelector(titleStyleFrom)) || titleLink, anchor);
  wrapper.appendChild(anchor);
  const parent = titleLink.parentElement as HTMLElement;
  // 原标题在弹性/网格容器里时包一层纵向容器，否则中文片名会排到原标题右边
  if (/flex|grid/.test(getComputedStyle(parent).display)) {
    // 上一轮已经包过的（站点重绘后链接还在老盒子里），直接复用那个盒子
    const oldBox = titleLink.parentElement?.classList.contains('douban-list-title-box')
      ? titleLink.parentElement
      : null;
    if (oldBox) {
      oldBox.querySelector('.douban-list-title')?.remove();
      oldBox.appendChild(wrapper);
      bindListPopup([titleLink, anchor], doubanId, doubanLink, imdbId, release);
      return;
    }
    const box = document.createElement('div');
    box.className = 'douban-list-title-box';
    // 原标题是网格项时（如 Blutopia 用命名网格区域排标题行），把它的网格定位
    // 整个挪到盒子上，片名才会排在原标题正下方；否则盒子被自动排到网格后面的行里，
    // 跑到上传者、图标那一行下面去了
    const titleStyle = getComputedStyle(titleLink);
    GRID_STYLE_PROPERTIES.forEach(property => {
      if (titleStyle[property] && titleStyle[property] !== 'auto') {
        box.style[property] = titleStyle[property];
      }
    });
    parent.insertBefore(box, titleLink);
    box.appendChild(titleLink);
    box.appendChild(wrapper);
    // 原标题的网格定位已由盒子接管，清掉它自己的，免得在盒子的内层布局里错排
    titleLink.style.gridArea = 'auto';
  } else {
    // 标题同一行的行内内容常以 br 显式换行收尾（BTN 是「标题 - 镜像链接」一行、
    // 标签一行）：块级的豆瓣片名若插在 br 之前，br 会落到新块开头撑出一个空行，
    // 行高凭空比站点数据多一行；行内流里没有 br 时也要走到行内内容的尽头再插，
    // 否则标题后面的文字、标签会被截断成新的一行（如 BTN 标签结尾的 "]"）。
    // 插在标题行的换行处，片名紧挨原标题下方，行高只多片名本身那一行
    // 文本节点（CharacterData）同样有 nextElementSibling
    let ref: Element | CharacterData = titleLink;
    while (ref.nextSibling) {
      const next = ref.nextSibling;
      // 3 是文本节点：标题后面的文字、标签都属于标题这一行，插到它们后面
      if (next.nodeType === 3) {
        ref = next as Text;
        continue;
      }
      if (next.nodeType !== 1 || !/^inline(-block|-flex|-grid)?$/.test(getComputedStyle(next as Element).display)) {
        break;
      }
      ref = next as Element;
      if (ref.tagName === 'BR') {
        break;
      }
    }
    // 插入点跳过行内内容后，上一轮的豆瓣片名挂在后面，按新位置再清一次
    if (ref.nextElementSibling?.classList.contains('douban-list-title')) {
      ref.nextElementSibling.remove();
    }
    parent.insertBefore(wrapper, ref.nextSibling);
  }
  // 原标题与豆瓣片名都绑同一个简介面板，光标放到哪个上都弹豆瓣的
  bindListPopup([titleLink, anchor], doubanId, doubanLink, imdbId, release);
};
// 种子行的 library 属性对应悬浮面板 #librarydiv{id}，面板里带 IMDb 链接。
// 详情页就是按 IMDb 编号精确匹配豆瓣的，列表页能拿到时也用它兜底
const getListTitleImdbId = (link: Element, row: Element | null | undefined) => {
  // Blutopia 把 IMDb 编号放在种子行的 data-imdb-id 上，存的是不带前导零的数字
  const dataImdbId = row?.getAttribute('data-imdb-id') ||
    link.closest('[data-imdb-id]')?.getAttribute('data-imdb-id') || '';
  const imdbDigits = (dataImdbId.match(/^(?:tt)?(\d+)$/i) || [])[1];
  if (imdbDigits) {
    // IMDb 编号形如 tt 加 7 位数字，豆瓣接口只认补零后的形式（tt167404 查不到，tt0167404 可以）
    return `tt${imdbDigits.padStart(7, '0')}`;
  }
  // HDS、HDT 的列表页在行内直接放 IMDb 评分链接，取它的编号
  const rowImdb = (row || link.closest('tr'))?.querySelector('a[href*="imdb.com/title/"]')
    ?.getAttribute('href')?.match(/imdb\.com\/title\/(tt\d+)/);
  if (rowImdb) {
    return rowImdb[1];
  }
  // AlphaRatio 把 IMDb 编号放在行的标签链接里（taglist=tt0763840），
  // 行内没有 imdb.com 链接，按配置的正则从这些链接的 href 里提取
  const tagPattern = CURRENT_SITE_INFO!.listPage?.imdbTagPattern;
  if (tagPattern) {
    const tagLinks = Array.from((row || link.closest('tr'))?.querySelectorAll('a[href]') || []);
    for (const tagLink of tagLinks) {
      const tagMatched = tagLink.getAttribute('href')?.match(new RegExp(tagPattern));
      if (tagMatched?.[1]) {
        return tagMatched[1];
      }
    }
  }
  // HDBits 的 IMDb 链接挂在 film info 链接的 data-imdb-link 属性上，取属性的编号
  const dataImdbLink = (row || link.closest('tr'))?.querySelector('[data-imdb-link*="imdb.com/title/"]')
    ?.getAttribute('data-imdb-link')?.match(/imdb\.com\/title\/(tt\d+)/);
  if (dataImdbLink) {
    return dataImdbLink[1];
  }
  const libraryId = link.getAttribute('library');
  if (!libraryId || !/^\d+$/.test(libraryId)) {
    return '';
  }
  const panel = document.querySelector(`#librarydiv${libraryId}`);
  const matched = panel?.querySelector('a[href*="imdb.com/title/"]')
    ?.getAttribute('href')?.match(/imdb\.com\/title\/(tt\d+)/);
  return matched?.[1] ?? '';
};
// 默认的种子编号提取规则：href 形如 /torrents/{slug}.{id}（也兼容 /torrents/{id}）。
// 各站写法不一样（details.php?id=、id=40位哈希等），用配置里的 idPattern 覆盖
const DEFAULT_LIST_ID_PATTERN = /\/torrents\/(?:.+\.)?(\d+)(?:[/?#]|$)/;
// 配置可以给多条编号规则，按顺序试，先命中的赢。同一个链接里常带两个编号，
// 必须取到单条种子那一级：BTN 的 View Torrent 是 torrents.php?id={组}&torrentid={种子}，
// 取 id= 拿到的是剧集组编号，同一集的所有压制版本共用它，会被并成一组、
// 只给其中一个插片名；取不到单条种子编号时才退回组编号
const getListTorrentId = (link: Element, idPattern: ListPageConfig['idPattern']) => {
  const href = link.getAttribute('href') || '';
  const patterns = Array.isArray(idPattern) ? idPattern : [idPattern || DEFAULT_LIST_ID_PATTERN];
  for (const pattern of patterns) {
    const matched = href.match(new RegExp(pattern));
    if (matched?.[1]) {
      return matched[1];
    }
  }
  return '';
};
// 原标题的显示文本。站点常把标题截断，完整发行名放在元素属性（FileList 的 title、
// iTS 的 output）或行内另一个元素（BTN 的 Release Name）里，优先取完整的那个
const getListTitleText = (link: Element, listPage: ListPageConfig, row: Element | null) => {
  const fromAttr = listPage.titleAttr ? link.getAttribute(listPage.titleAttr) : '';
  if (fromAttr && fromAttr.trim()) {
    return fromAttr.trim();
  }
  if (listPage.releaseName && row) {
    const releaseNode = row.querySelector(listPage.releaseName);
    const release = releaseNode?.getAttribute('title') || releaseNode?.textContent || '';
    if (release.trim()) {
      return release.trim();
    }
  }
  // 站点把工具提示的文本放在标题链接里面（IPT 的悬浮卡片占位就是链接的子
  // div），取正文前先剔掉这些节点，否则「Loading...」会粘在发行名尾巴上，
  // 片名检索跟着受影响
  if (listPage.titleTextStrip) {
    const clone = link.cloneNode(true) as Element;
    clone.querySelectorAll(listPage.titleTextStrip).forEach((node) => node.remove());
    const stripped = (clone.textContent || '').trim();
    if (stripped) {
      return stripped;
    }
  }
  return (link.textContent || '').trim();
};
// 列表页的种子标题链接。同一个种子常有标题、做种数、评论数等多个链接，
// 按种子编号分组，取文本最长的作为原标题，避免同一行插多条豆瓣片名
const collectListTitleLinks = (): ListTitleItem[] => {
  const { listPage = {} } = CURRENT_SITE_INFO!;
  const selector = listPage.titleLink || 'a[href*="/torrents/"]';
  const rowSelector = listPage.row || 'tr';
  const groups = new Map<string, ListTitleLink[]>();
  Array.from(document.querySelectorAll<HTMLAnchorElement>(selector)).forEach(link => {
    const id = getListTorrentId(link, listPage.idPattern);
    const text = getListTitleText(link, listPage, link.closest(rowSelector));
    if (!id || !text) {
      return;
    }
    if (!groups.has(id)) {
      groups.set(id, []);
    }
    groups.get(id)!.push({ link, text });
  });
  const titles: ListTitleItem[] = [];
  groups.forEach((items, id) => {
    // 已处理过的种子不再处理，避免异步渲染时反复请求
    if (items.some(item => item.link.dataset.doubanListTitle)) {
      return;
    }
    const title = items.reduce((longest, item) => (item.text.length > longest.text.length ? item : longest));
    const row = title.link.closest(rowSelector);
    titles.push({ ...title, id, imdbId: getListTitleImdbId(title.link, row), row, links: items });
  });
  return titles;
};
const addDoubanTitleToList = async (item: ListTitleItem) => {
  const release = parseReleaseTitle(item.text);
  item.links.forEach(({ link }) => {
    link.dataset.doubanListTitle = '1';
  });
  if (!release) {
    return;
  }
  // 同一集（同一部作品 + 同季同集）的多个版本共用一次检索与合并结果
  const entry = await resolveListEntry(release, item.imdbId);
  if (!entry) {
    return;
  }
  const { merged, episodeCount } = entry;
  // 片名取谁的数据就跳谁的详情页：豆瓣的中文片名跳豆瓣，TMDB 补的中文片名跳 TMDB
  const doubanId = merged.doubanId || '';
  const titleLink = merged.titleSource === 'tmdb' && merged.tmdbUrl
    ? merged.tmdbUrl
    : getDoubanSubjectUrl(doubanId);
  insertListTitle(item.link, formatListTitle(merged, release, episodeCount), titleLink, doubanId, item.imdbId, release);
  if (item.row) {
    addListLinkButton(item.row, doubanId);
    await addListRating(item.row, merged, item.imdbId, release);
  }
};
// 首屏与 DOM 变化后的补扫共用一个批处理：批次不重入，跑完再扫一轮。
// 原先监听回调另起一条串行处理，与首屏的 worker 同时在跑，排队中还没打上标记的
// 种子会被两边各处理一遍
const processListTitles = createBatchRunner({
  collect: collectListTitleLinks,
  handle: addDoubanTitleToList,
  concurrency: BATCH_CONCURRENCY,
});
// 列表可能由脚本异步渲染（筛选、翻页、无限滚动），监听 DOM 变化补插新增的种子
const observeListTitles = () => {
  if (document.documentElement.dataset.doubanListObserver) {
    return;
  }
  document.documentElement.dataset.doubanListObserver = '1';
  observeDomChanges(processListTitles);
};
const addDoubanTitlesToList = async () => {
  // 列表页标记：原站自己的悬浮简介面板在本页停用，统一换成豆瓣简介面板
  document.documentElement.dataset.doubanListPage = '1';
  // 站点名标记：个别站点的行间距要按站点微调（如 BHD 原标题下方自带间距），
  // CSS 按这个属性区分，避免一套间距套到所有站点上
  document.documentElement.dataset.doubanListSite = CURRENT_SITE_INFO!.siteName || '';
  // 先挂上 DOM 监听：列表可能整块异步渲染（Livewire 翻页、筛选后暂无结果），
  // 首屏扫不到种子也要能补上后面出现的行
  observeListTitles();
  await processListTitles();
};
export {
  getListTitleImdbId,
  addDoubanTitlesToList,
};
