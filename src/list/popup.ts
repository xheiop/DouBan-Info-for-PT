import { escapeHtml } from '../core/text';
import { mergeListInfo, getSubjectDetail } from './data';
import { getTmdbPoster } from '../tmdb';
import { getListPageConfig, isCardListPopup } from './config';
import { parseHoverPoster, getNativeListPoster, loadListPoster } from './poster';
import { logError } from '../core/log';
import type { MediaInfo } from '../media/model';
import type { ReleaseInfo } from '../release-name';

// 悬浮时怎么拿到面板内容：现拉条目详情，或直接渲染扫页时已取到的
type ShowPopup = (link: HTMLElement) => void | Promise<void>;
interface ListPopupState {
  node: HTMLDivElement | null;
  inner: HTMLDivElement | null;
  showTimer: ReturnType<typeof setTimeout> | undefined;
  hideTimer: ReturnType<typeof setTimeout> | undefined;
  // 光标当前停在哪个片名上；请求回来时据此判断还要不要弹
  hoverLink: HTMLElement | null;
}

// 悬浮在豆瓣片名上时弹出豆瓣简介。面板复刻原站的悬浮简介面板：同样的容器类名、
// 内联样式与内部结构（评分徽章、海报、片名年份、简介、类型），只把内容换成豆瓣的，
// 站点主题样式因此能原样生效，形式、大小、布局、颜色与原站一致
const LIST_POPUP_SHOW_DELAY = 700;
const LIST_POPUP_HIDE_DELAY = 400;
// 原站把面板放在链接上方 299px 处；链接太靠屏幕顶部时改放到链接所在行下方
const LIST_POPUP_OFFSET_TOP = 299;
const LIST_POPUP_OFFSET_LEFT = 2;
const listPopup: ListPopupState = { node: null, inner: null, showTimer: undefined, hideTimer: undefined, hoverLink: null };
const hideListPopup = () => {
  clearTimeout(listPopup.showTimer);
  if (listPopup.node) {
    listPopup.node.style.display = 'none';
  }
};
// 定位方式与原站一致：面板放链接上方，链接太靠屏幕顶部时改放到链接所在行下方
const positionListPopup = (node: HTMLElement, link: HTMLElement) => {
  const rect = link.getBoundingClientRect();
  const top = rect.top + window.scrollY;
  let popupTop = top - LIST_POPUP_OFFSET_TOP;
  if (popupTop - window.scrollY < 0) {
    popupTop = top + (link.closest('tr')?.offsetHeight || rect.height) - 12;
  }
  node.style.top = `${popupTop}px`;
  node.style.left = `${Math.max(rect.left + window.scrollX - LIST_POPUP_OFFSET_LEFT, 0)}px`;
};
const getListPopup = (): { node: HTMLDivElement; inner: HTMLDivElement } => {
  // 页面整体重写后原节点已不在文档里，重新挂一个
  if (!listPopup.node || !document.body.contains(listPopup.node)) {
    const node = document.createElement('div');
    node.className = 'librarydiv douban-list-popup';
    node.setAttribute('style', 'z-index: 99999; position: absolute; width: 680px; height: 300px; background: transparent; display: none;');
    // 面板宽度可按站点配置收窄：海报网格类的列表页（如 ANT 的 Top10）
    // 用默认的 680px 会盖住旁边三四格，PTP 的悬浮窗也是窄卡片
    const popupWidth = parseInt(String(getListPageConfig().popupWidth), 10);
    if (popupWidth > 0) {
      node.style.width = `${popupWidth}px`;
    }
    const inner = document.createElement('div');
    if (isCardListPopup()) {
      // 配色、圆角、字体都取站点自己的变量，主题切换时面板跟着变
      inner.className = 'douban-list-popup-inner douban-card-inner';
      inner.setAttribute('style', `width: ${popupWidth > 0 ? popupWidth : 680}px; position: absolute; height: 290px; box-sizing: border-box; padding: 0; overflow: hidden; background: var(--torrent-card-bg, #272727); border: 1px solid #3c3c3c; border-radius: 6px; color: var(--torrent-row-fg, #ccc); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 13px; line-height: 1.46667;`);
    } else {
      inner.className = 'libraryinner';
      // 尺寸与原站完全一致：外层 680x300、内层 680x290，简介超长时内部滚动
      inner.setAttribute('style', 'width: 680px; position: absolute; height: 290px; border: 1px solid #343434; background-color: #242424; padding: 10px; border-radius: 2px;');
    }
    node.appendChild(inner);
    document.body.appendChild(node);
    // 鼠标移到面板上时保持显示，与原站一致，方便停留阅读、滚动简介
    node.addEventListener('mouseenter', () => clearTimeout(listPopup.hideTimer));
    node.addEventListener('mouseleave', () => {
      listPopup.hideTimer = setTimeout(hideListPopup, LIST_POPUP_HIDE_DELAY);
    });
    listPopup.node = node;
    listPopup.inner = inner;
  }
  return { node: listPopup.node, inner: listPopup.inner as HTMLDivElement };
};
// 卡片式面板内容：顶部一条评分栏，下面左边海报、右边片名年份简介，
// 配色和圆角走站点变量（取不到时用内置的暗色值），字段缺失时去掉对应的小节
const buildCardPopupHtml = (detail: MediaInfo, doubanUrl: string) => {
  const url = escapeHtml(doubanUrl);
  const ratingBar = detail.rating
    ? `<div class="douban-card-head"><span class="douban-card-rating" title="豆瓣评分"><span class="douban-card-star">&#9733;</span> ${detail.rating.toFixed(1)}</span></div>`
    : '<div class="douban-card-head"></div>';
  const posterCell = detail.poster
    ? `<div class="douban-list-poster-cell douban-card-poster-cell"><a href="${url}" target="_blank" rel="noreferrer"><img class="douban-list-poster" src="${escapeHtml(detail.poster)}" referrerpolicy="unsafe-url" style="width: 110px !important; height: 164px !important; object-fit: cover; border-radius: 5px;"></a></div>`
    : '';
  const year = detail.year ? `<span class="douban-card-year">(${escapeHtml(detail.year)})</span>` : '';
  const summary = detail.summary
    ? `<div class="douban-card-summary">${escapeHtml(detail.summary)}</div>`
    : '';
  const countries = detail.countries.length
    ? `<div class="douban-card-countries">${detail.countries.map(country => escapeHtml(country)).join('<span class="douban-card-sep">|</span>')}</div>`
    : '';
  const genres = detail.genres.map(genre => `<span class="douban-card-genre">${escapeHtml(genre)}</span>`).join('');
  return `${ratingBar}<div class="douban-card-body">${posterCell}<div class="douban-card-info">
<div class="douban-card-title-line"><a class="douban-card-title" href="${url}" target="_blank" rel="noreferrer">${escapeHtml(detail.title)}</a>${year}</div>
<div class="douban-card-rule"></div>
${summary}${countries}<div class="douban-card-genres">${genres}</div></div></div>`;
};
// 面板内容照原站悬浮面板的结构拼装，字段缺失时去掉对应的小节
const buildListPopupHtml = (detail: MediaInfo, doubanUrl: string) => {
  if (isCardListPopup()) {
    return buildCardPopupHtml(detail, doubanUrl);
  }
  const url = escapeHtml(doubanUrl);
  const ratingRow = detail.rating
    ? `<div class="hd-table"><div class="bhd-td bhd-w100"><div class="rule-line" style="padding-bottom: 6px; margin-bottom: 12px;"><div class="button-holder"><div class="beta-td beta-w40 text-left"></div><div class="beta-td beta-w60 text-right"><h3 class="description_title class-standard" style="padding: 0; margin: 0; text-transform: uppercase; font-size: 12px;"><span class="badge-meta" title="豆瓣评分"><span class="movie-rating-stars"><i class="fal fa-star"></i></span> ${detail.rating.toFixed(1)}</span></h3></div></div></div></div></div>`
    : '';
  // 海报按原站的 110x164 裁切填充，面板高度因此与原站一致
  const posterCell = detail.poster
    ? `<div class="beta-td text-left douban-list-poster-cell" style="width: 120px;"><a href="${url}" target="_blank" rel="noreferrer"><img class="douban-list-poster" src="${escapeHtml(detail.poster)}" referrerpolicy="unsafe-url" style="width: 110px !important; height: 164px !important; object-fit: cover;"></a></div>`
    : '';
  const yearCell = detail.year
    ? `<div class="beta-td text-right"><h3 class="beta-fix-desc-h3" style="margin: 0; padding: 0;"><a class="beta-link-blend" href="${url}" target="_blank" rel="noreferrer" style="text-decoration: none !important; border-bottom: none; font-size: 16px;"><span class="text-bold">${escapeHtml(detail.year)}</span></a></h3></div>`
    : '';
  // 简介超长时在面板内部滚动，面板高度保持原站的 300px
  const summary = detail.summary
    ? `<a href="${url}" target="_blank" rel="noreferrer" class="beta-link-blend" style="display: block; max-height: 120px; overflow-y: auto;">${escapeHtml(detail.summary)}</a><div style="margin-top: 12px;"></div>`
    : '';
  const countries = detail.countries.length
    ? `<div class="font-stat">${detail.countries.map(country => escapeHtml(country)).join('<span style="margin: auto 6px;">|</span>')}</div>`
    : '';
  const genres = detail.genres.map(genre => `<span class="badge-meta beta-link-blend">${escapeHtml(genre)}</span>`).join('');
  return `${ratingRow}<div class="hd-table">${posterCell}<div class="beta-td text-right" style="vertical-align: top; text-align: right;">
<div class="rule-line" style="text-align: right; width: 95%; margin: auto; padding-bottom: 6px;"><div class="bhd-table" style="width: 100%;">
<div class="beta-td text-left" style="width: 80%;"><h3 class="beta-fix-desc-h3" style="margin: 0; padding: 0; font-size: 16px;"><a href="${url}" target="_blank" rel="noreferrer" style="color: #ffffff; font-weight: bold !important;"><span class="beta-link-big">${escapeHtml(detail.title)}</span></a></h3></div>${yearCell}
</div></div>
<div style="margin-right: 0; margin-top: 6px; padding-top: 6px;"></div>
<div style="font-size: 13px; color: #999999; text-align: left; width: 95%; margin: auto;">${summary}${countries}</div></div></div>
<div class="beta-divider" style="padding-top: 12px; margin-top: 12px; font-size: 13px; margin-left: auto; margin-right: auto;"></div>
<div style="width: 100%; text-align: right; margin-left: auto; margin-right: auto;">${genres}</div>`;
};
// 用已经取到的数据渲染面板：ANT 的 Top10 扫页时就把条目详情取好了，
// 悬浮时直接渲染，不再发请求（「只读页面内容」）
const renderListPopup = (link: HTMLElement, detail: MediaInfo, doubanUrl: string, imdbId = '') => {
  // 原站自己有同一条资源的海报，与页面同源，浏览器不会拦：
  // 豆瓣没给海报时先用它顶上，外链图片全被拦时也靠它兜底
  const listPage = getListPageConfig();
  const nativePoster = getNativeListPoster(link, link.closest(listPage.row || 'tr'));
  // 豆瓣条目没有海报（多见于刚上线的新剧集）时借站点海报，缓存里的详情不改动；
  // 配了 preferNativePoster 的站点一律用页面里那一张（与页面同源不会被拦，
  // 也符合「只读页面内容」的要求，如 ANT 的 Top10 海报）
  const popupDetail = nativePoster && (listPage.preferNativePoster || !detail.poster)
    ? { ...detail, poster: nativePoster, posterFallback: detail.posterFallback || detail.poster || '' }
    : detail;
  const { node, inner } = getListPopup();
  inner.innerHTML = buildListPopupHtml(popupDetail, doubanUrl);
  // 海报走加载链：豆瓣大图、原图直连失败后换 TMDB、再换原站海报，
  // 同时由脚本拉豆瓣海报换上。TMDB 海报懒取，只有豆瓣图直连全失败才去请求
  const poster = inner.querySelector<HTMLImageElement>('img.douban-list-poster');
  if (poster) {
    const loadTmdbPoster = async () => {
      try {
        // 优先按 IMDb 编号匹配；站点行里没有 IMDb 编号时（如 BTN），
        // 用豆瓣条目的原始片名 + 年份检索，两个数据源路径都走同一份缓存
        // mediaType 传豆瓣条目的 subtype（'tv'/'movie'），TMDB 检索接口按它选 /search/tv 或 /search/movie
        return (await getTmdbPoster(imdbId, popupDetail.originalTitle, popupDetail.year, popupDetail.subtype)) || '';
      } catch (error) {
        logError(error);
        return '';
      }
    };
    loadListPoster(poster, [popupDetail.poster, popupDetail.posterFallback, nativePoster], loadTmdbPoster);
  }
  positionListPopup(node, link);
  node.style.display = 'block';
  // 淡入与原站的 fadeIn 一致，浏览器不支持动画时直接显示
  node.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
};
const showListPopup = async (
  link: HTMLElement,
  doubanId: string,
  doubanUrl: string,
  imdbId = '',
  release: ReleaseInfo | null = null,
) => {
  // 豆瓣有条目时拉豆瓣详情（缺字段由 TMDB 补），走详情闸门不被整页检索堵住；
  // 豆瓣没有条目时面板直接用 TMDB 的数据（BTN 这类没有 IMDb 编号的站按片名检索）
  const detail = doubanId
    ? await getSubjectDetail(doubanId, imdbId, true, release)
    : await mergeListInfo(null, imdbId, release);
  // 请求期间鼠标可能已经移开，也可能移到了另一个片名上
  if (!detail || listPopup.hoverLink !== link) {
    return;
  }
  renderListPopup(link, detail, doubanUrl, imdbId);
};
// 面板内容由调用方给出：要么按 doubanId 现拉（通用列表页），
// 要么直接用扫页时已取到的详情（ANT 的 Top10，悬浮时不再发请求）
const scheduleListPopup = (link: HTMLElement, show: ShowPopup) => {
  clearTimeout(listPopup.showTimer);
  listPopup.hoverLink = link;
  listPopup.showTimer = setTimeout(() => show(link), LIST_POPUP_SHOW_DELAY);
};
// 原标题与豆瓣片名视为一组，共用同一个简介面板：原站的悬浮面板在列表页已停用，
// 光标放到哪个标题上都弹豆瓣的，延迟与收起时序和原站一致
const bindListPopupTo = (links: HTMLElement[], show: ShowPopup) => {
  links.forEach((link) => {
    // 站点把原生悬浮挂在 inline 的 onmouseover/onmouseout 上（HDS、HDT 的 overlib），
    // 摘掉它，避免和豆瓣面板同时弹出；悬浮里的海报地址先留下来兜底
    const hoverPoster = parseHoverPoster(link);
    if (hoverPoster) {
      link.dataset.doubanListPoster = hoverPoster;
    }
    link.removeAttribute('onmouseover');
    link.removeAttribute('onmouseout');
    link.addEventListener('mouseenter', () => {
      clearTimeout(listPopup.hideTimer);
      scheduleListPopup(link, show);
    });
    link.addEventListener('mouseleave', (event) => {
      clearTimeout(listPopup.showTimer);
      // 光标移到同组的另一个标题上：面板不灭，已打开的直接换个位置
      const nextLink = links.find(item => item === event.relatedTarget);
      if (nextLink) {
        if (listPopup.node && listPopup.node.style.display === 'block') {
          listPopup.hoverLink = nextLink;
          positionListPopup(listPopup.node, nextLink);
        } else {
          scheduleListPopup(nextLink, show);
        }
        return;
      }
      if (listPopup.hoverLink === link) {
        listPopup.hoverLink = null;
      }
      listPopup.hideTimer = setTimeout(hideListPopup, LIST_POPUP_HIDE_DELAY);
    });
    link.addEventListener('click', hideListPopup);
  });
};
const bindListPopup = (
  links: HTMLElement[],
  doubanId: string,
  doubanUrl: string,
  imdbId = '',
  release: ReleaseInfo | null = null,
) => {
  bindListPopupTo(links, (link) => showListPopup(link, doubanId, doubanUrl, imdbId, release));
};
// 扫页时已取到条目详情的页面用这一份：海报、原片名、中文片名三处共用同一个面板，
// 悬浮时直接渲染现成数据，不发请求
const bindListPopupWithDetail = (links: HTMLElement[], detail: MediaInfo, doubanUrl: string, imdbId = '') => {
  bindListPopupTo(links, (link) => renderListPopup(link, detail, doubanUrl, imdbId));
};
export {
  bindListPopup,
  bindListPopupWithDetail,
};
