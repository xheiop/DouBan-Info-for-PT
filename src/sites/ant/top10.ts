import { CURRENT_SITE_INFO, getDoubanSubjectUrl } from '../../const';
import { parseReleaseTitle, formatListTitle } from '../../release-name';
import { BATCH_CONCURRENCY, getSubjectDetail, resolveListEntry, getListRating } from '../../list/data';
import { isBracketListYear } from '../../list/config';
import { bindListPopupWithDetail } from '../../list/popup';
import { copyTextStyle, findImdbIdIn } from '../../list/dom';
import { pickAntYear } from './list';
import { createBatchRunner, observeDomChanges } from '../../core/batch';
import { logError } from '../../core/log';
import type { ListRating } from '../../list/data';
import type { MediaInfo } from '../../media/model';
import type { ReleaseInfo } from '../../release-name';

// 榜单里的一格（td.top10main）
interface AntTop10Movie {
  node: HTMLElement;
  titleLink: HTMLAnchorElement;
  groupId: string;
  title: string;
  year: string;
  imdbId: string;
  posterLink: HTMLElement | null;
}
// 一部影片取到的数据，同一部影片的各格共用
interface AntTop10Data {
  doubanId: string;
  doubanUrl: string;
  release: ReleaseInfo;
  // 「中文片名 [年份]」
  titleText: string;
  rating: ListRating | null;
  // 悬浮面板的内容
  detail: MediaInfo;
}

// ---- Top 10 / Top 100 / Top 250（top10.php）-------------------------------
// 一部影片一格 td.top10main，格内是海报、原片名 [年份]、标签与评分栏。
// 站点自己没有悬浮窗，海报、原片名、中文片名三处统一挂脚本生成的暗色卡片面板
// （与 PTP 同款），内容取页面里的海报 + 扫页时已取到的豆瓣/TMDB 数据，
// 悬浮时不再发请求
// 32×32 的评分行图标另做一份：详情页那个 100×88 的票根缩到 16px 会认不出
const ANT_TOP10_DOUBAN_ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">' +
  '<rect x="0" y="0" width="32" height="32" rx="6" fill="#007722"/>' +
  '<text x="16" y="23.5" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,' +
  'Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="20" font-weight="700" ' +
  'fill="#ffffff">豆</text>' +
  '</svg>',
)}`;
const collectAntTop10Movies = (): AntTop10Movie[] => {
  const { top10 = {} } = CURRENT_SITE_INFO!;
  const rowSelector = top10.row || 'td.top10main';
  const movies: AntTop10Movie[] = [];
  document.querySelectorAll<HTMLElement>(rowSelector).forEach(node => {
    if (node.dataset.doubanAntTop10) {
      return;
    }
    const titleLink = node.querySelector<HTMLAnchorElement>(top10.titleLink || '.top10title a[href*="torrents.php?id="]');
    const groupId = (titleLink?.getAttribute('href')?.match(/id=(\d+)/) || [])[1];
    if (!titleLink || !groupId) {
      return;
    }
    movies.push({
      node,
      titleLink,
      groupId,
      title: (titleLink.textContent || '').trim(),
      // 年份与原片名同行，写在方括号里：「Sense and Sensibility [2026]」
      year: pickAntYear(node.querySelector('.top10title strong')?.textContent),
      imdbId: findImdbIdIn(node),
      posterLink: node.querySelector<HTMLElement>(top10.posterLink || '.top10posterwrapper > a'),
    });
  });
  return movies;
};
// 中文片名挂在原片名下方：块级、居中（站点自己的标题行就是居中的），
// 字体样式逐个拷贝原标题的计算样式；链接指向站点详情页，与原片名跳同一处
const insertAntTop10Title = (titleLink: HTMLAnchorElement, text: string) => {
  const parent = (titleLink.closest('.top10title') || titleLink.parentElement) as HTMLElement;
  Array.from(parent.children)
    .filter(node => node.classList.contains('douban-ant-top10-title'))
    .forEach(node => node.remove());
  // 站点把「片名 [年份]」里的年份写在 <strong> 里而不是链接里，年份因此是正文色、
  // 片名是链接色。中文片名的年份也照原样拆出来单独放，颜色取 <strong> 的，
  // 不跟着链接色走，两边才一致
  const yearMatch = String(text).match(/\s*\[((?:19|20)\d{2})\]\s*$/);
  const titleText = yearMatch ? text.slice(0, yearMatch.index) : text;
  const yearText = yearMatch ? yearMatch[0].trim() : '';
  const anchor = document.createElement('a');
  anchor.href = titleLink.getAttribute('href') || '#';
  anchor.target = '_blank';
  anchor.rel = 'noreferrer';
  anchor.title = text;
  anchor.textContent = titleText;
  const copyTitleStyle = (node: HTMLElement) => copyTextStyle(titleLink, node);
  copyTitleStyle(anchor);
  const wrapper = document.createElement('div');
  wrapper.className = 'douban-ant-top10-title';
  wrapper.style.setProperty('display', 'block', 'important');
  // 原标题行常禁止换行，长片名一行放不下会溢出，中文片名允许折行
  wrapper.style.setProperty('white-space', 'normal', 'important');
  wrapper.appendChild(anchor);
  if (yearText) {
    const year = document.createElement('span');
    year.textContent = ` ${yearText}`;
    copyTitleStyle(year);
    // 先整套拷片名的（字号、字体一致），再把颜色换回 <strong> 的正文色
    const strong = titleLink.closest('strong');
    const strongColor = strong ? getComputedStyle(strong).color : '';
    if (strongColor) {
      year.style.color = strongColor;
    }
    wrapper.appendChild(year);
  }
  // 站点是「<strong>片名 [年份]</strong><br/>标签」：<strong> 后面那个 <br> 会
  // 在块级的中文片名之前多撑出一整个空行，原片名与中文片名之间就空出一大截。
  // 中文片名本身是块级、自带换行，<br> 是多余的，先删掉再插入，三行（原片名、
  // 中文片名、标签）的间距才匀得开；剩下的间距由样式表统一补成与标签一致
  const lineBreak = parent.querySelector(':scope > strong + br');
  if (lineBreak) {
    lineBreak.remove();
  }
  parent.insertBefore(wrapper, parent.querySelector('.top10tags'));
  return anchor;
};
// 评分栏补豆瓣评分：站点自己的评分是一个个 <a>（16px 图标 + 分数），IMDb 那条带
// top10rating 类（左内边距 30px）。豆瓣照样做一个跟在 IMDb 右侧，没有 IMDb 评分时
// 追加到末尾
// 站点自己的两条链接一律不动：标题格内容宽 194px，站点原样（TMDb 无内边距 +
// IMDb 左内边距 30px）下两条共 102px，加上豆瓣这条 69px 是 171px，放得下；
// 实测最坏情况（TMDb 100 / IMDb 10.0 / 豆瓣 10.0）也才 191px。若按老做法把三条
// 的内边距统一缩到 8px，总宽反而涨到 162px 以上，再把站点自己的间距也改了——
// 折行的正是这种「统一缩间距」的版本（三条总宽 288px，评分栏从 25px 涨到 31px，
// 第二条被固定高度切掉一半）。这里只加 nowrap 兜底：正常情况根本用不上，
// 万一哪个站把格子改窄了也不会折成两行
const insertAntTop10Rating = (node: Element, rating: ListRating | null) => {
  const box = node.querySelector<HTMLElement>('.top10ratings');
  box?.querySelectorAll('a.douban-ant-top10-rating').forEach(item => item.remove());
  if (!box || !rating) {
    return;
  }
  const link = document.createElement('a');
  link.className = 'top10rating douban-ant-top10-rating';
  link.href = rating.link;
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.title = rating.label;
  const img = document.createElement('img');
  img.src = ANT_TOP10_DOUBAN_ICON;
  img.className = 'top10douban';
  link.appendChild(img);
  link.appendChild(document.createTextNode(` ${rating.value}`));
  const imdbLink = Array.from(box.querySelectorAll('a'))
    .find(item => /imdb\.com\/title/.test(item.getAttribute('href') || ''));
  if (imdbLink) {
    imdbLink.after(link);
  } else {
    box.appendChild(link);
  }
  box.style.setProperty('white-space', 'nowrap', 'important');
};
const renderAntTop10Movie = (movie: AntTop10Movie, data: AntTop10Data) => {
  const chineseTitle = insertAntTop10Title(movie.titleLink, data.titleText);
  insertAntTop10Rating(movie.node, data.rating);
  // 海报、原片名、中文片名三处挂同一个简介面板：面板是脚本生成的暗色卡片
  // （与 PTP 同款），海报取页面里那一张，其余内容用扫页时已取到的数据。
  // 数据现成，悬浮时直接渲染，不再发请求
  const links = [movie.posterLink, movie.titleLink, chineseTitle].filter((link): link is HTMLElement => !!link);
  if (links.length) {
    bindListPopupWithDetail(links, data.detail, data.doubanUrl, movie.imdbId);
  }
};
// 同一部影片在一页里会出现多次（多个榜单分类），站点重绘后也会再扫到。
// 按组编号存正在处理的任务：并发的工作协程同时拿到同一部影片时挂在同一个
// Promise 上等，条目详情与 TMDB 兜底都只走一次，不会重复打接口
const antTop10Infos = new Map<string, AntTop10Data>();
const antTop10Pending = new Map<string, Promise<AntTop10Data | null>>();
const addToAntTop10Movie = async (movie: AntTop10Movie) => {
  movie.node.dataset.doubanAntTop10 = '1';
  if (antTop10Infos.has(movie.groupId)) {
    renderAntTop10Movie(movie, antTop10Infos.get(movie.groupId)!);
    return;
  }
  let pending = antTop10Pending.get(movie.groupId);
  if (!pending) {
    pending = (async () => {
      try {
        const parsed: ReleaseInfo = parseReleaseTitle(movie.title) || {};
        // 年份取站点显示的，解析片名时可能把片名里的数字（2049）当年份
        const release = { ...parsed, year: movie.year || parsed.year || '' };
        const entry = await resolveListEntry(release, movie.imdbId);
        if (!entry) {
          return null;
        }
        const { merged } = entry;
        const doubanId = merged.doubanId || '';
        // 评分与简介在条目详情里，检索结果没有：走详情闸门，不被整页检索排队堵住。
        // 豆瓣没有条目时 merged 整份是 TMDB 数据，直接用它
        const detail = doubanId ? await getSubjectDetail(doubanId, movie.imdbId, true, release) : null;
        const info = detail || merged;
        const data: AntTop10Data = {
          doubanId,
          doubanUrl: getDoubanSubjectUrl(doubanId),
          release,
          titleText: formatListTitle(merged, release, 0, isBracketListYear()),
          // 评分不兜底：原站每一格自己就带着 TMDb 评分
          rating: getListRating(info, doubanId, false),
          detail: info,
        };
        antTop10Infos.set(movie.groupId, data);
        return data;
      } catch (error) {
        // 一部影片的意外不能把整批 Worker 带崩：其余影片继续处理
        logError(error);
        return null;
      }
    })();
    antTop10Pending.set(movie.groupId, pending);
  }
  const data = await pending;
  if (data) {
    renderAntTop10Movie(movie, data);
  }
};
const processAntTop10Movies = createBatchRunner({
  collect: collectAntTop10Movies,
  handle: addToAntTop10Movie,
  concurrency: BATCH_CONCURRENCY,
});
const observeAntTop10Movies = () => observeDomChanges(processAntTop10Movies);
const addDoubanTitlesToAntTop10 = async () => {
  observeAntTop10Movies();
  await processAntTop10Movies();
};
export {
  addDoubanTitlesToAntTop10,
};
