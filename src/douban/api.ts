import { DOUBAN_API_URL, DOUBAN_SUGGEST_URL, DOUBAN_WEB_SEARCH_URL, getDoubanSubjectUrl } from '@/const';
import { containsChinese, stripSeasonSuffix } from '@/core/text';
import { gmFetch } from '@/core/http';
import { createStore } from '@/core/storage';
import { createMediaInfo, isSeries } from '@/media/model';
import type { LegacyMediaInfo, MediaInfo, MediaSubtype } from '@/media/model';
import $ from 'jquery';
import { logError } from '@/core/log';

// 豆瓣数据层。错误处理约定（列表页 list/data.ts、TMDB tmdb.ts 相同）：
//   请求层（gmFetch、fetchDoubanApi）失败时抛出，错误上带 HTTP 状态码；
//   取数据的函数（fetch… / find… / search…）不抛异常，取不到返回 null，
//   取编号返回空串、检索返回空数组，失败原因只记日志。返回的影片信息都是 media/model.ts 的统一结构
//
// ---- 豆瓣接口响应（只列用到的字段）----
// v2 /subject/{id}；列表页 /search 的 subjects 也是这个形状
export interface DoubanSubject {
  id?: string;
  title?: string;
  original_title?: string;
  year?: string;
  subtype?: MediaSubtype;
  summary?: string;
  images?: { large?: string; medium?: string; small?: string };
  rating?: { average?: number | string; numRaters?: number | string };
  ratings_count?: number | string;
  genres?: string[];
  countries?: string[];
  directors?: { name?: string }[];
  casts?: { name?: string }[];
  aka?: string[];
  episodes_count?: number | string;
  // 条目下架或编号失效时只有它（movie_not_found）
  msg?: string;
}
export interface DoubanSearchResponse {
  subjects?: DoubanSubject[];
}
// v2 /imdb/{imdbId}：attrs 的值都是数组
export interface DoubanImdbResponse {
  // 形如 https://api.douban.com/movie/{id}
  id?: string;
  title?: string;
  alt_title?: string;
  image?: string;
  summary?: string;
  mobile_link?: string;
  rating?: { average?: number | string; numRaters?: number | string };
  attrs?: {
    year?: string[];
    episodes?: string[];
    movie_type?: string[];
    country?: string[];
    director?: string[];
    cast?: string[];
    language?: string[];
    movie_duration?: string[];
  };
}
// 条目页 head 里的 ld+json
interface DoubanLdJson {
  url?: string;
  image?: string;
  director?: { name: string }[];
  actor?: { name: string }[];
  datePublished?: string;
  aggregateRating?: { ratingValue?: string; ratingCount?: string };
}

// 详情页的豆瓣数据按 IMDb 编号缓存 30 天（读取与过期判断在 detail/page-flow.ts 的 getCachedInfo）。
// 新写入的是 MediaInfo，旧版本写入的是另一种结构，读出来要经过 normalizeMediaInfo
const DOUBAN_DETAIL_CACHE_EXPIRE_TIME = 30 * 24 * 60 * 60 * 1000;
const doubanDetailCache = createStore<LegacyMediaInfo & { updateTime?: number }>('ids_v2', DOUBAN_DETAIL_CACHE_EXPIRE_TIME);
// 按 IMDb 编号查豆瓣条目编号：先用联想接口（JSON），查不到再用网页版搜索（HTML）
const findDoubanIdBySuggest = async (imdbId: string): Promise<string> => {
  try {
    const results = await gmFetch<{ id?: string }[] | null>(`${DOUBAN_SUGGEST_URL}?q=${encodeURIComponent(imdbId)}`, {
      responseType: 'json',
    });
    return (Array.isArray(results) && results[0]?.id) || '';
  } catch (error) {
    logError(error);
    return '';
  }
};
const findDoubanIdByWebSearch = async (imdbId: string): Promise<string> => {
  try {
    const html = await gmFetch<string>(`${DOUBAN_WEB_SEARCH_URL}&q=${encodeURIComponent(imdbId)}`, {
      responseType: 'text',
    });
    const doc = new DOMParser().parseFromString(html, 'text/html');
    // 搜索结果的链接是跳转地址，条目地址编码在查询参数里
    const href = doc.querySelector<HTMLAnchorElement>('.result-list .result h3 a')?.href || '';
    return decodeURIComponent(href).match(/subject\/(\d+)/)?.[1] || '';
  } catch (error) {
    logError(error);
    return '';
  }
};
// 豆瓣 v2 API 统一用 POST 携带 apikey
// T 是接口响应的结构，见上面的接口类型
const fetchDoubanApi = <T>(path: string) => {
  return gmFetch<T | null>(`${DOUBAN_API_URL}${path}`, {
    data: encodeURI('apikey=0ab215a8b1977939201640fa14c66bab'),
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
};
// 海报换成大图
const getLargePoster = (url = ''): string => {
  return url.replace(/s(_ratio_poster|pic)/g, 'l$1').replace(/img\d/, 'img9');
};
// 豆瓣 API 按条目编号取详情的响应（/subject/{id}，列表页的检索结果也是这个形状）整理成统一结构
const fromDoubanSubject = (data: DoubanSubject): MediaInfo => {
  const images = data.images || {};
  const posterUrl = images.large || images.medium || images.small || '';
  const rating = parseFloat(String(data.rating?.average)) || 0;
  return createMediaInfo({
    doubanId: String(data.id || ''),
    title: data.title || '',
    originalTitle: data.original_title || '',
    year: String(data.year || ''),
    subtype: data.subtype || '',
    summary: (data.summary || '').trim(),
    // 接口给的海报实际是小图，换成大图才清晰；原地址留作加载失败时的回退
    poster: getLargePoster(posterUrl),
    posterFallback: posterUrl,
    rating,
    votes: parseInt(String(data.ratings_count ?? data.rating?.numRaters), 10) || 0,
    ratingSource: rating ? 'douban' : '',
    genres: (data.genres || []).filter(Boolean),
    countries: (data.countries || []).filter(Boolean),
    directors: (data.directors || []).map(item => item?.name || '').filter(Boolean),
    aka: (data.aka || []).filter(Boolean),
    casts: (data.casts || []).map(item => item?.name || '').filter(Boolean),
    episodesCount: parseInt(String(data.episodes_count), 10) || 0,
  });
};
// 解析豆瓣条目页面。给了 imdbId 才按它缓存：剧集其他季的条目没有对应的 IMDb 编号，
// 按第一季的编号缓存会让之后打开这部剧的任何一季都显示成这一季。
// 剧集同样不缓存（与 API 路径一致），每次都要按种子标题重新定位季
const fetchDoubanInfoFromPage = async (doubanId: string, imdbId = ''): Promise<MediaInfo | null> => {
  try {
    const html = await gmFetch<string>(getDoubanSubjectUrl(doubanId), {
      responseType: 'text',
    });
    if (!html) {
      return null;
    }
    const info = { ...parseDoubanSubjectPage(html), doubanId: String(doubanId) };
    if (imdbId && !isSeries(info)) {
      doubanDetailCache.set(imdbId, { ...info, updateTime: Date.now() });
    }
    return info;
  } catch (error) {
    logError(error);
    return null;
  }
};
// 从条目接口取中文名，去掉季数后缀（如「瑞克和莫蒂 第一季」）
const fetchChineseTitleById = async (doubanId: string) => {
  try {
    const { title = '' } = await fetchDoubanApi<DoubanSubject>(`/subject/${doubanId}`) ?? {};
    return containsChinese(title) ? stripSeasonSuffix(title) : '';
  } catch (error) {
    logError(error);
    return '';
  }
};
// 豆瓣 API 按 IMDb 编号取详情
const fetchDoubanInfoByImdb = async (imdbId: string): Promise<MediaInfo | null> => {
  try {
    const data = await fetchDoubanApi<DoubanImdbResponse>(`/imdb/${imdbId}`) ?? {};
    const { title = '', attrs = {}, image = '', summary = '', rating = {}, alt_title: altTitle = '', mobile_link: mobileLink } = data;
    if (!mobileLink) {
      throw new Error('豆瓣API未返回条目');
    }
    const doubanId = mobileLink.match(/subject\/(\d+)/)?.[1] ?? '';
    // 接口的 title 多是原名，中文片名在 alt_title 的第一段
    let chineseTitle = title;
    if (!containsChinese(title) && !/^\d+$/.test(title)) {
      // 部分条目（如 Rick and Morty）alt_title 为空，再从条目接口取中文名
      chineseTitle = altTitle
        ? altTitle.split('/')[0].trim()
        : await fetchChineseTitleById(doubanId) || title;
    }
    const score = parseFloat(String(rating.average)) || 0;
    const episodesCount = parseInt(String(attrs.episodes?.[0]), 10) || 0;
    const info = createMediaInfo({
      doubanId,
      title: chineseTitle,
      originalTitle: containsChinese(title) ? '' : title,
      year: String(attrs.year?.[0] || ''),
      subtype: episodesCount ? 'tv' : 'movie',
      summary,
      poster: getLargePoster(image),
      posterFallback: image,
      // 未开分的条目返回 0 或 0.0
      rating: score,
      votes: parseInt(String(rating.numRaters), 10) || 0,
      ratingSource: score ? 'douban' : '',
      genres: attrs.movie_type || [],
      countries: attrs.country || [],
      directors: attrs.director || [],
      languages: attrs.language || [],
      aka: altTitle.split('/').map(item => item.trim()).filter(Boolean),
      casts: attrs.cast || [],
      runtime: (attrs.movie_duration || []).join(' / '),
      episodesCount,
    });
    // 剧集不缓存：每次都要按种子标题重新定位季
    if (!isSeries(info)) {
      doubanDetailCache.set(imdbId, { ...info, updateTime: Date.now() });
    }
    return info;
  } catch (error) {
    logError(error);
    return null;
  }
};
// 按豆瓣 ID 通过 API 获取详情，用于剧集的其他季（没有对应的 IMDB 条目）。
// 该接口不返回语言和片长，只有 PTP、ANT 用到这两项，它们只有电影不会走到这里
const fetchDoubanInfoById = async (doubanId: string): Promise<MediaInfo | null> => {
  try {
    const data = await fetchDoubanApi<DoubanSubject>(`/subject/${doubanId}`);
    if (!data?.id) {
      throw new Error('豆瓣API未返回条目');
    }
    return fromDoubanSubject(data);
  } catch (error) {
    logError(error);
    return null;
  }
};
// 豆瓣 API 未命中时的备用方案：先通过豆瓣搜索拿到条目编号，再解析条目页面获取详情
const fetchDoubanInfoBySearch = async (imdbId: string): Promise<MediaInfo | null> => {
  const doubanId = await findDoubanIdBySuggest(imdbId) || await findDoubanIdByWebSearch(imdbId);
  return doubanId ? fetchDoubanInfoFromPage(doubanId, imdbId) : null;
};
// 解析豆瓣条目页面（movie.douban.com/subject/{id}）
const parseDoubanSubjectPage = (domString: string): MediaInfo => {
  const dom = new DOMParser().parseFromString(domString, 'text/html');
  const chineseTitle = $('title', dom).text().replace('(豆瓣)', '').trim();
  const ldJson = $('head > script[type="application/ld+json"]', dom).html();
  // 豆瓣风控时会跳到 sec.douban.com 的「载入中」验证页，页面里没有条目数据
  if (!ldJson) {
    throw new Error('豆瓣条目页面解析失败，可能触发了豆瓣安全验证');
  }
  const jsonData: DoubanLdJson = JSON.parse(ldJson.replace(/(\r\n|\n|\r|\t)/gm, ''));
  // #info 栏是「<span class="pl">语言:</span> 英语<br>」这种标签加裸文本的结构，
  // 取文本里含 label 的标签之后紧跟的那段文本
  const textAfterLabel = (label: string) => {
    const labelNode = Array.from(dom.querySelectorAll('#info span.pl'))
      .find(node => node.textContent?.includes(label));
    return labelNode?.nextSibling?.nodeValue?.trim() ?? '';
  };
  const score = parseFloat(String(jsonData.aggregateRating?.ratingValue)) || 0;
  const posterUrl = jsonData.image || '';
  const introductionDom = $('#link-report > span.all.hidden,#link-report-intra > [property="v:summary"], #link-report > [property="v:summary"]', dom);
  // 去掉简介每行的缩进；没有简介时为空串，由展示的地方决定写什么
  const summary = introductionDom.text().split('\n').map(line => line.trim()).filter(Boolean).join('\n');
  const genres = $('#info span[property="v:genre"]', dom).toArray().map(node => (node.textContent || '').trim());
  const episodesCount = parseInt(textAfterLabel('集数'), 10) || 0;
  return createMediaInfo({
    doubanId: jsonData.url?.match(/subject\/(\d+)/)?.[1] || '',
    title: chineseTitle,
    year: (jsonData.datePublished || '').slice(0, 4),
    subtype: episodesCount ? 'tv' : 'movie',
    summary,
    poster: getLargePoster(posterUrl),
    posterFallback: posterUrl,
    rating: score,
    votes: parseInt(String(jsonData.aggregateRating?.ratingCount), 10) || 0,
    ratingSource: score ? 'douban' : '',
    genres,
    // 「美国 / 墨西哥」这类文本拆成数组
    countries: textAfterLabel('制片国家/地区').split(' / ').map(item => item.trim()).filter(Boolean),
    directors: (jsonData.director || []).map(item => item.name).filter(Boolean),
    casts: (jsonData.actor || []).map(item => item.name).filter(Boolean),
    languages: textAfterLabel('语言').split(' / ').map(item => item.trim()).filter(Boolean),
    // 又名按首字（母）排序
    aka: textAfterLabel('又名').split(' / ').map(item => item.trim()).filter(Boolean)
      .sort((a, b) => a.localeCompare(b)),
    // 剧集取单集片长，电影取片长
    runtime: textAfterLabel('单集片长') || $('#info span[property="v:runtime"]', dom).text().trim(),
    // 剧集才有「集数」一栏，用来判断要不要按种子标题换季
    episodesCount,
  });
};
export {
  doubanDetailCache,
  DOUBAN_DETAIL_CACHE_EXPIRE_TIME,
  fetchDoubanApi,
  getLargePoster,
  fromDoubanSubject,
  parseDoubanSubjectPage,
  fetchDoubanInfoFromPage,
  fetchDoubanInfoByImdb,
  fetchDoubanInfoById,
  fetchDoubanInfoBySearch,
};
