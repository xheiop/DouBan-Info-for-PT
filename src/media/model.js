// 影片信息的统一结构。豆瓣 API、豆瓣页面、豆瓣检索、TMDB 与各处缓存的数据，
// 进入业务代码前都整理成这一种；详情页、列表页、悬浮面板只认这些字段。
//
//   doubanId       豆瓣条目编号，没有豆瓣条目（整份数据来自 TMDB）时为空
//   title          展示用片名：中文片名，没有中文片名时是原名
//   originalTitle  原名（多是英文）
//   year           年份
//   subtype        movie / tv，未知时为空
//   summary        简介，没有时为空串（展示的地方决定写什么占位）
//   poster         海报（大图）；posterFallback 是大图加载失败时的原图
//   rating         评分（0 表示没有评分）；votes 票数；ratingSource 评分来源 douban / tmdb
//   genres / countries / directors / languages / aka   字符串数组
//   runtime        片长（文本，如「194分钟」）
//   episodesCount  剧集的集数，电影为 0
//   tmdbId / tmdbUrl / mediaType   TMDB 兜底到时的条目信息
//   titleSource    片名取自哪个数据源：douban / tmdb
const EMPTY_MEDIA_INFO = {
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
  runtime: '',
  episodesCount: 0,
  tmdbId: '',
  tmdbUrl: '',
  mediaType: '',
  titleSource: '',
};

const createMediaInfo = (fields = {}) => ({ ...EMPTY_MEDIA_INFO, ...fields });

// 「剧情 / 爱情」这类拼好的文本拆回数组；已经是数组的去掉空项
const toList = (value) => {
  if (Array.isArray(value)) {
    return value.map(item => String(item ?? '').trim()).filter(Boolean);
  }
  return String(value ?? '').split(' / ').map(item => item.trim()).filter(Boolean);
};
const toNumber = (value) => parseFloat(String(value ?? '').replace(/,/g, '')) || 0;
const toInteger = (value) => parseInt(String(value ?? '').replace(/,/g, ''), 10) || 0;

// 把旧版本写进缓存的各种形状整理成统一结构：
//   详情页旧结构：chineseTitle / average / doubanId 或 id / director（字符串或数组）/
//                 genre / region / language / aka（拼好的文本）/ episodes（集数文本）/ link
//   列表页旧结构：id / title / rating / genres / countries / posterRaw 或 posterFallback / episodesCount
// 已经是统一结构的数据原样通过
const normalizeMediaInfo = (raw) => {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const doubanRating = toNumber(raw.average);
  const rating = toNumber(raw.rating) || doubanRating;
  let ratingSource = raw.ratingSource || '';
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
    runtime: raw.runtime || '',
    episodesCount,
    tmdbId: raw.tmdbId || '',
    tmdbUrl: raw.tmdbUrl || '',
    mediaType: raw.mediaType || '',
    titleSource: raw.titleSource || '',
  });
};

const isSeries = (info) => info?.subtype === 'tv' || info?.episodesCount > 0;
// 评分展示：保留一位小数，没有评分时为空串
const formatRating = (rating) => (rating > 0 ? Number(rating).toFixed(1) : '');
// 列表字段展示成「剧情 / 爱情」
const joinList = (list) => (list || []).join(' / ');

export {
  createMediaInfo,
  normalizeMediaInfo,
  isSeries,
  formatRating,
  joinList,
};
