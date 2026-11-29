// 详情页的整段流程：读缓存 → 取豆瓣 → 按字段合并 TMDB → 算链接 → 交给站点适配器渲染
import { getDoubanSubjectUrl } from '../const';
import { containsChinese } from '../core/text';
import { logError } from '../core/log';
import {
  fetchDoubanInfoByImdb, fetchDoubanInfoBySearch, doubanDetailCache, DOUBAN_DETAIL_CACHE_EXPIRE_TIME,
} from '../douban/api';
import { addDarkLinkButton } from './native';
import { normalizeMediaInfo } from '../media/model';
import { mergeTmdbInfo } from '../tmdb';
import type { MediaInfo } from '../media/model';
import type { SiteAdapter } from '../types/detail';

// 读取本地缓存的豆瓣数据，过期视为未命中。旧版本写入的缓存是另一种结构，读出来整理成统一结构；
// 旧版本在豆瓣 API 没有中文别名时会把英文片名存进缓存，这类缓存同样视为未命中重新获取
const getCachedInfo = (imdbId: string): MediaInfo | null => {
  const cached = doubanDetailCache.get(imdbId);
  const expired = cached?.updateTime && Date.now() - cached.updateTime >= DOUBAN_DETAIL_CACHE_EXPIRE_TIME;
  const info = cached && !expired ? normalizeMediaInfo(cached) : null;
  return info && containsChinese(info.title) ? info : null;
};

// 依次尝试本地缓存、豆瓣 API、搜索 + 解析豆瓣条目页面。找不到返回 null：
// 调用方需要知道豆瓣是否找到了条目（有编号就跳豆瓣，没有才跳 TMDB），
// 哪怕条目的中文片名是英文、没有剧情
const loadDoubanData = async (imdbId: string): Promise<MediaInfo | null> => getCachedInfo(imdbId) ||
  await fetchDoubanInfoByImdb(imdbId) ||
  await fetchDoubanInfoBySearch(imdbId);

// adapter 是站点适配器（sites/index.ts 的 getSiteAdapter）
const renderDetailPage = async (imdbId: string, adapter: SiteAdapter) => {
  try {
    // 豆瓣缺中文片名、剧情、海报、评分时按字段从 TMDB 补齐；TMDB 也没有就留空，
    // 由站点展示自己的原始内容。返回 null 表示两个数据源都没有这个条目
    const info = await mergeTmdbInfo(await loadDoubanData(imdbId), imdbId);
    if (!info) {
      throw new Error('没有找到影片条目');
    }
    // 豆瓣入口按钮、豆瓣评分、豆瓣卡片始终跳豆瓣；只有 TMDB 兜底到时才跳 TMDB，
    // 两个都没有则不跳
    const link = info.doubanId
      ? getDoubanSubjectUrl(info.doubanId)
      : (info.tmdbUrl || '');
    // 片名取谁的数据就跳谁的详情页：豆瓣片名（含豆瓣只有英文片名时）跳豆瓣，
    // 中文片名由 TMDB 补上时跳 TMDB
    const titleLink = info.titleSource === 'tmdb' && info.tmdbUrl ? info.tmdbUrl : link;
    await adapter.renderDetail(info, { imdbId, link, titleLink });
  } catch (error) {
    logError(error);
    // 没有影片条目时，站点专属的、不依赖豆瓣数据的优化照常做（如 PTP 的种子组名、预告片入口）
    adapter.onDetailMissing();
    // 没有影片条目时补上暗色的豆瓣入口按钮，保持外链栏完整
    addDarkLinkButton();
  }
};

export {
  renderDetailPage,
};
