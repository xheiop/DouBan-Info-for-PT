import { formatRating } from '@/media/model';
import type { MediaInfo } from '@/media/model';

export interface DetailRating {
  source: 'douban' | 'tmdb';
  label: '豆瓣' | 'TMDB';
  // 一位小数
  score: string;
  votes: number;
  link: string;
}

// 详情页评分：豆瓣有分用豆瓣；豆瓣没有分、TMDB 兜底到时标成 TMDB，链接指向 TMDB 条目页。
// 两个都没有返回 null。站点自己就展示 TMDb 评分时（如 ANT）传 tmdbFallback: false，避免重复
const getDetailRating = (
  info: MediaInfo | null,
  doubanLink: string,
  { tmdbFallback = true } = {},
): DetailRating | null => {
  if (!info || !(info.rating > 0)) {
    return null;
  }
  const score = formatRating(info.rating);
  if (info.ratingSource !== 'tmdb') {
    return { source: 'douban', label: '豆瓣', score, votes: info.votes, link: doubanLink };
  }
  if (tmdbFallback && info.tmdbUrl) {
    return { source: 'tmdb', label: 'TMDB', score, votes: info.votes, link: info.tmdbUrl };
  }
  return null;
};
// 票数千分位，与站点其它评分一致（IMDb 写的是 8,820）；空值返回空串
const formatThousands = (value: string | number | null | undefined) => {
  const text = String(value ?? '').replace(/,/g, '').trim();
  if (!text) {
    return '';
  }
  const number = Number(text);
  return Number.isFinite(number) ? number.toLocaleString('en-US') : text;
};
// 站点评分写明来源是 TMDB（如新版 HD-Space 的「7/10 (4341 votes, TMDB)」），不能把标签改名成 IMDb
const isTmdbRatingText = (text: string | null | undefined) => /,\s*TMDB\s*\)/i.test(text || '');

export {
  getDetailRating,
  formatThousands,
  isTmdbRatingText,
};
