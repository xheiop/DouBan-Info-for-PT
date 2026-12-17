// BlueBird 新主题（Premiere）列表页：一行一个 .tt-r，标题在 a.ttl（「俄文名 / 原片名 (年份) …」）。
// 站点原片名直接就地换成豆瓣/TMDB 的中文片名（保留 / 原片名、(年份) 与技术参数），
// 评分照行的 a.imdb 克隆一份放在它右边，换成豆瓣评分（豆瓣没有评分时用 TMDB）。
// 行内的大小、做种数、时间、类型等俄文先按词典翻译
import { parseReleaseTitle, formatListTitle } from '@/release-name';
import { BATCH_CONCURRENCY, resolveListEntry, getSubjectDetail, getListRating } from '@/list/data';
import { getListTitleImdbId } from '@/list/generic';
import { createBatchRunner, observeDomChanges } from '@/core/batch';
import { bbNorm, bbRetitle, bbReleaseText, bbTranslateTree } from './text';
import type { MediaInfo } from '@/media/model';

interface PremiereListRow {
  row: HTMLElement;
  link: HTMLAnchorElement;
  id: string;
  imdbId: string;
  title: string;
}

const collectPremiereListRows = (): PremiereListRow[] => {
  const rows: PremiereListRow[] = [];
  document.querySelectorAll<HTMLElement>('.tt-r').forEach((row) => {
    const link = row.querySelector<HTMLAnchorElement>('a.ttl');
    const id = (link?.getAttribute('href')?.match(/details\.php\?id=(\d+)/) || [])[1] || '';
    const title = (link?.textContent || '').trim();
    if (!link || !id || !title || link.dataset.doubanListTitle) {
      return;
    }
    rows.push({ row, link, id, title, imdbId: getListTitleImdbId(link, row) });
  });
  return rows;
};
// 大小、文件数、时间、类型、做种标签不依赖网络，先改
const localizePremiereListRow = (row: HTMLElement) => {
  if (!row || row.dataset.bbLocalized) {
    return;
  }
  row.dataset.bbLocalized = '1';
  bbTranslateTree(row, { genres: true });
};
const bbRatingPending = new Map<string, Promise<MediaInfo | null>>();
const addDoubanInfoToPremiereRow = async (item: PremiereListRow) => {
  const { row, link, title } = item;
  link.dataset.doubanListTitle = '1';
  localizePremiereListRow(row);
  // 站点片名是「俄文名 / 原片名 (年份) 技术参数」，解析发行名只用原片名那段
  const release = parseReleaseTitle(bbReleaseText(title));
  if (!release) {
    return;
  }
  const entry = await resolveListEntry(release, item.imdbId);
  if (!entry) {
    return;
  }
  const { merged, episodeCount } = entry;
  const doubanId = merged.doubanId || '';
  const zhTitle = formatListTitle({ ...merged, year: '' }, { ...release, year: '' }, episodeCount);
  if (zhTitle && link.dataset.bbTitle !== '1') {
    const original = link.textContent || '';
    link.title = bbNorm(original);
    link.textContent = bbRetitle(original, zhTitle);
    link.dataset.bbTitle = '1';
  }
  // 按片名检索命中的条目没有评分，即使期间已由 TMDB 兜底填了评分，也要补拉一次豆瓣详情
  let source: MediaInfo = merged;
  if (doubanId && (!merged.rating || merged.ratingSource === 'tmdb')) {
    let pending = bbRatingPending.get(doubanId);
    if (!pending) {
      pending = getSubjectDetail(doubanId, item.imdbId, false, release);
      bbRatingPending.set(doubanId, pending);
    }
    source = (await pending) || merged;
  }
  const rating = getListRating(source, doubanId);
  const imdb = row.querySelector<HTMLAnchorElement>('a.imdb');
  if (!rating || row.querySelector('.bluebird-list-rating')) {
    return;
  }
  const anchor = imdb ? imdb.cloneNode(true) as HTMLAnchorElement : document.createElement('a');
  if (!imdb) {
    anchor.className = 'imdb';
    anchor.append(document.createTextNode(''), document.createElement('b'));
  }
  anchor.classList.add('bluebird-list-rating');
  anchor.href = rating.link;
  anchor.title = `${rating.label}评分 ${rating.value}`;
  anchor.setAttribute('aria-label', `${rating.label}评分 ${rating.value}`);
  const first = Array.from(anchor.childNodes).find(node => node.nodeType === 3);
  if (first) {
    first.nodeValue = `${rating.label} `;
  }
  const score = anchor.querySelector('b');
  if (score) {
    score.textContent = rating.value;
  }
  if (imdb) {
    imdb.after(anchor);
  } else {
    (row.querySelector('.rsub') || row).appendChild(anchor);
  }
};
const processPremiereListRows = createBatchRunner({
  collect: collectPremiereListRows,
  handle: addDoubanInfoToPremiereRow,
  concurrency: BATCH_CONCURRENCY,
});
// 列表可能由脚本异步渲染（筛选、翻页、无限滚动），监听 DOM 变化补插新增的行
const addDoubanTitlesToBluebirdPremiereList = async () => {
  if (!document.documentElement.dataset.doubanBluebirdListObserver) {
    document.documentElement.dataset.doubanBluebirdListObserver = '1';
    observeDomChanges(processPremiereListRows);
  }
  await processPremiereListRows();
};

export {
  addDoubanTitlesToBluebirdPremiereList,
};
