// 影片信息的统一结构。豆瓣 API、豆瓣页面、豆瓣检索、TMDB 与各处缓存的数据，
// 进入业务代码前都整理成这一种；详情页、列表页、悬浮面板只认这些字段。

export type MediaSubtype = 'movie' | 'tv' | '';
export type DataSource = 'douban' | 'tmdb' | '';

export interface MediaInfo {
  // 豆瓣条目编号，没有豆瓣条目（整份数据来自 TMDB）时为空
  doubanId: string;
  // 展示用片名：中文片名，没有中文片名时是原名
  title: string;
  // 原名（多是英文）
  originalTitle: string;
  year: string;
  // 未知时为空
  subtype: MediaSubtype;
  // 简介，没有时为空串（展示的地方决定写什么占位）
  summary: string;
  // 海报（大图）；posterFallback 是大图加载失败时的原图
  poster: string;
  posterFallback: string;
  // 评分（0 表示没有评分）、票数、评分来源
  rating: number;
  votes: number;
  ratingSource: DataSource;
  genres: string[];
  countries: string[];
  directors: string[];
  languages: string[];
  aka: string[];
  // 主演
  casts: string[];
  // 片长（文本，如「194分钟」）
  runtime: string;
  // 一句话标语（只有 TMDB 有，没有时为空串）
  tagline: string;
  // 剧集的集数，电影为 0
  episodesCount: number;
  // TMDB 兜底到时的条目信息
  tmdbId: string;
  tmdbUrl: string;
  mediaType: MediaSubtype;
  // 片名取自哪个数据源
  titleSource: DataSource;
}

const EMPTY_MEDIA_INFO: MediaInfo = {
  doubanId: '',
  title: '',
  originalTitle: '',
  year: '',
  subtype: '',
  summary: '',
  poster: '',
  posterFallback: '',
  rating: 0,
  votes: 0,
  ratingSource: '',
  genres: [],
  countries: [],
  directors: [],
  languages: [],
  aka: [],
  casts: [],
  runtime: '',
  tagline: '',
  episodesCount: 0,
  tmdbId: '',
  tmdbUrl: '',
  mediaType: '',
  titleSource: '',
};

const createMediaInfo = (fields: Partial<MediaInfo> = {}): MediaInfo => ({ ...EMPTY_MEDIA_INFO, ...fields });

// 旧版本写进缓存的各种形状（字段都可能缺，值的类型也不可靠）：
//   详情页旧结构：chineseTitle / average / doubanId 或 id / director（字符串或数组）/
//                 genre / region / language / aka（拼好的文本）/ episodes（集数文本）/ link
//   列表页旧结构：id / title / rating / genres / countries / posterRaw 或 posterFallback / episodesCount
type ListField = string | string[];
export interface LegacyMediaInfo {
  doubanId?: string;
  id?: string | number;
  chineseTitle?: string;
  title?: string;
  originalTitle?: string;
  original_title?: string;
  year?: string | number;
  subtype?: MediaSubtype;
  summary?: string;
  poster?: string;
  posterFallback?: string;
  posterRaw?: string;
  rating?: number | string;
  average?: number | string;
  votes?: number | string;
  ratingSource?: DataSource;
  genres?: ListField;
  genre?: ListField;
  countries?: ListField;
  region?: ListField;
  directors?: ListField;
  director?: ListField;
  languages?: ListField;
  language?: ListField;
  aka?: ListField;
  casts?: ListField;
  cast?: ListField;
  runtime?: string;
  episodesCount?: number | string;
  episodes?: number | string;
  tmdbId?: string;
  tmdbUrl?: string;
  mediaType?: MediaSubtype;
  titleSource?: DataSource;
}

// 「剧情 / 爱情」这类拼好的文本拆回数组；已经是数组的去掉空项
const toList = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.map(item => String(item ?? '').trim()).filter(Boolean);
  }
  return String(value ?? '').split(' / ').map(item => item.trim()).filter(Boolean);
};
const toNumber = (value: unknown) => parseFloat(String(value ?? '').replace(/,/g, '')) || 0;
const toInteger = (value: unknown) => parseInt(String(value ?? '').replace(/,/g, ''), 10) || 0;

// 把旧版本缓存的数据整理成统一结构；已经是统一结构的数据原样通过。不是对象时返回 null
const normalizeMediaInfo = (data: unknown): MediaInfo | null => {
  if (!data || typeof data !== 'object') {
    return null;
  }
  const raw = data as LegacyMediaInfo;
  const doubanRating = toNumber(raw.average);
  const rating = toNumber(raw.rating) || doubanRating;
  let ratingSource: DataSource = raw.ratingSource || '';
  if (!ratingSource && rating) {
    ratingSource = 'douban';
  }
  const episodesCount = toInteger(raw.episodesCount) || toInteger(raw.episodes);
  return createMediaInfo({
    doubanId: String(raw.doubanId || raw.id || ''),
    title: raw.chineseTitle || raw.title || '',
    originalTitle: raw.originalTitle || raw.original_title || '',
    year: String(raw.year || ''),
    subtype: raw.subtype || (episodesCount ? 'tv' : ''),
    summary: raw.summary || '',
    poster: raw.poster || '',
    posterFallback: raw.posterFallback || raw.posterRaw || '',
    rating,
    votes: toInteger(raw.votes),
    ratingSource,
    genres: toList(raw.genres ?? raw.genre),
    countries: toList(raw.countries ?? raw.region),
    directors: toList(raw.directors ?? raw.director),
    languages: toList(raw.languages ?? raw.language),
    aka: toList(raw.aka),
    casts: toList(raw.casts ?? raw.cast),
    runtime: raw.runtime || '',
    episodesCount,
    tmdbId: raw.tmdbId || '',
    tmdbUrl: raw.tmdbUrl || '',
    mediaType: raw.mediaType || '',
    titleSource: raw.titleSource || '',
  });
};

const isSeries = (info: Pick<MediaInfo, 'subtype' | 'episodesCount'> | null | undefined) =>
  info?.subtype === 'tv' || (info?.episodesCount ?? 0) > 0;
// 评分展示：保留一位小数，没有评分时为空串
const formatRating = (rating: number) => (rating > 0 ? Number(rating).toFixed(1) : '');
// 列表字段展示成「剧情 / 爱情」
const joinList = (list: string[] | null | undefined) => (list || []).join(' / ');

export {
  createMediaInfo,
  normalizeMediaInfo,
  isSeries,
  formatRating,
  joinList,
};
