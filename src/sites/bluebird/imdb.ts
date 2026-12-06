// BlueBird 的 IMDb 评分：详情页只有一张评分图，没有数字；列表页每行的 IMDb 链接文本是「IMDb: 7.5」。
// 列表页扫到的分数按 IMDb 编号记 30 天，详情页按编号取；没记过时用原始片名在站内搜一次，
// 只认同一个 IMDb 编号的结果。OMDb 配了 key 时以它为准（还带人数）
import { createStore } from '@/core/storage';
import { observeDomChanges } from '@/core/batch';
import { logError } from '@/core/log';

const SITE_IMDB_EXPIRE_TIME = 30 * 24 * 60 * 60 * 1000;
const siteImdbScores = createStore<{ score: number; updateTime: number }>('bluebird_imdb', SITE_IMDB_EXPIRE_TIME);

const IMDB_LINK = 'a[href*="imdb.com/title/"]';
const imdbIdOf = (link: Element) => link.getAttribute('href')?.match(/\/title\/(tt\d+)/)?.[1] || '';
// 「IMDb: 7.5」→ 7.5；不是 (0, 10] 的分数算没有
const parseListScore = (link: Element) => {
  const score = Number((link.textContent || '').match(/IMDb\s*:\s*(\d+(?:\.\d+)?)/i)?.[1]);
  return score > 0 && score <= 10 ? score : 0;
};

const rememberScore = (imdbId: string, score: number) => {
  if (imdbId && score && siteImdbScores.get(imdbId)?.score !== score) {
    siteImdbScores.set(imdbId, { score, updateTime: Date.now() });
  }
};
const rememberListScores = (root: ParentNode = document) => {
  root.querySelectorAll(IMDB_LINK).forEach(link => rememberScore(imdbIdOf(link), parseListScore(link)));
};
// 列表页：首屏记一遍，翻页、筛选后补记
const watchListImdbScores = () => {
  rememberListScores();
  observeDomChanges(() => rememberListScores());
};

// 详情页：先看记下的分数，没有再按原始片名搜站内列表
const getSiteImdbScore = async (imdbId: string, originalTitle: string) => {
  const cached = siteImdbScores.get(imdbId);
  if (cached?.score && Date.now() - cached.updateTime < SITE_IMDB_EXPIRE_TIME) {
    return cached.score;
  }
  if (!originalTitle) {
    return 0;
  }
  try {
    // 站内页面，带着登录态同源请求
    const response = await window.fetch(`/browse.php?search=${encodeURIComponent(originalTitle)}`, { credentials: 'same-origin' });
    if (!response.ok) {
      return 0;
    }
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    const matched = Array.from(page.querySelectorAll(IMDB_LINK)).find(link => imdbIdOf(link) === imdbId);
    const score = matched ? parseListScore(matched) : 0;
    rememberScore(imdbId, score);
    return score;
  } catch (error) {
    logError(error);
    return 0;
  }
};

export {
  imdbIdOf,
  watchListImdbScores,
  getSiteImdbScore,
};
