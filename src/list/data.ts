import { getDoubanSubjectUrl } from '@/const';
import { containsChinese, numberToChinese, stripSeasonSuffix, titleKey } from '@/core/text';
import { createRequestGate } from '@/core/http';
import { createStore } from '@/core/storage';
import { fetchDoubanApi, getLargePoster, fromDoubanSubject } from '@/douban/api';
import { createMediaInfo, normalizeMediaInfo } from '@/media/model';
import { pickListSubject, isSameListSubject } from './match';
import { mergeTmdbInfo, getTmdbSeasonEpisodeCount } from '@/tmdb';
import { logError } from '@/core/log';
import type { HttpError } from '@/core/http';
import type { DoubanImdbResponse, DoubanSearchResponse, DoubanSubject } from '@/douban/api';
import type { MediaInfo } from '@/media/model';
import type { ReleaseInfo } from '@/release-name';

// 列表条目的匹配结果：合并过 TMDB 的影片信息，与剧集该季的总集数（电影、取不到时为 0）
export interface ListEntry {
  merged: MediaInfo;
  episodeCount: number;
}
// 列表里展示的评分
export interface ListRating {
  label: '豆瓣' | 'TMDB';
  // 一位小数，如 7.0
  value: string;
  link: string;
}
// IMDb 反查到条目编号、却拿不到条目详情（条目已下架）
interface MissingSubject {
  missing: true;
}
// 列表页缓存（一个命名空间，按键区分）：
//   {查询词}           检索结果 subjects
//   detail:{豆瓣编号}   条目详情 detail
//   imdb:{IMDb 编号}   IMDb 反查到的条目 subject
//   poster:{豆瓣编号}   检索结果带回的海报 poster（大图）/ raw（原图）
// 条目数据是旧版本写入时为另一种结构，读出来经过 normalizeMediaInfo，所以声明成 unknown
interface ListCacheEntry {
  updateTime: number;
  subjects?: unknown[];
  detail?: unknown;
  subject?: unknown;
  poster?: string;
  raw?: string;
}

// ---------- 列表页（如 BHD /torrents）：给每个种子标题下方补豆瓣中文片名 ----------
const LIST_SEARCH_CACHE_KEY = 'douban_list_v1';
const LIST_CACHE_EXPIRE_TIME = 30 * 24 * 60 * 60 * 1000;
// 列表页、Top10 批量处理时同时请求豆瓣的并发数，几十行逐个串行等待太久
const BATCH_CONCURRENCY = 5;
// 豆瓣接口有频控，一页几十行集中打出会被限流（报错或返回空结果）。
// 所有列表页请求排进同一个时间槽，相邻请求至少间隔这么久，
// 五个并发实际被削成串行，一页 70 多个请求约半分钟铺完
const LIST_REQUEST_INTERVAL = 400;
// 请求失败（网络波动或被频控）后，退避这么久再重试一次
const LIST_RETRY_DELAY = 1500;
const waitListRequestSlot = createRequestGate(LIST_REQUEST_INTERVAL);
// 悬浮面板的详情请求走单独一条闸门，不排在整页种子检索后面：一页几十行时
// 检索请求能占满半分钟，光标放上去要等它们逐个走完才出面板。
// 两条闸门各 400ms，最坏情况下每秒 5 个豆瓣请求，仍比豆瓣的限流宽裕
const LIST_DETAIL_INTERVAL = 400;
const waitListDetailSlot = createRequestGate(LIST_DETAIL_INTERVAL);
// 按字段合并 TMDB 兜底，规则与详情页完全一致（见 tmdb.ts 的 mergeTmdbInfo）。
// info 为空（豆瓣没有条目）时也要合并：整份数据都取自 TMDB，两个数据源都没有时返回 null。
// imdbId 为空（如 BTN 的列表页不放外部编号）时带上发行名，由 TMDB 按片名 + 年份检索
const mergeListInfo = async (
  info: MediaInfo | null,
  imdbId: string,
  release: ReleaseInfo | null = null,
): Promise<MediaInfo | null> => {
  if (!imdbId && !release?.queries?.length && !release?.name) {
    return info;
  }
  try {
    return (await mergeTmdbInfo(info, imdbId, release)) || info;
  } catch (error) {
    logError(error);
    return info;
  }
};
// 列表页统一走这个入口请求豆瓣，详情页的请求不受影响；
// 失败时退避重试一次，避免整行种子因为一次抖动拿不到中文片名。
// 悬浮面板的详情走 detailGate，排单独的闸门，不被整页检索堵住
const fetchDoubanListApi = async <T>(path: string, allowRetry = true, detailGate = false): Promise<T | null> => {
  await (detailGate ? waitListDetailSlot() : waitListRequestSlot());
  try {
    return await fetchDoubanApi<T>(path);
  } catch (error) {
    // 404 是豆瓣明确回答「没有这个条目」，重试一次还是一样的结果，白打一次接口
    if (!allowRetry || (error as HttpError)?.status === 404) {
      throw error;
    }
    await new Promise(resolve => setTimeout(resolve, LIST_RETRY_DELAY));
    return fetchDoubanListApi<T>(path, false, detailGate);
  }
};
// 检索结果（按查询词）、条目详情（detail:）、IMDb 反查（imdb:）、检索带回的海报（poster:）
// 共用一个命名空间，逐条存储
const listCache = createStore<ListCacheEntry>(LIST_SEARCH_CACHE_KEY, LIST_CACHE_EXPIRE_TIME);
// 豆瓣 v2 检索接口按片名检索，一次返回中文片名、年份、原始片名和所有季的条目，
// 按查询词缓存，翻页和重复资源不再打接口
const searchDoubanSubjects = async (query: string): Promise<MediaInfo[]> => {
  const cached = listCache.get(query);
  if (cached && Date.now() - cached.updateTime < LIST_CACHE_EXPIRE_TIME) {
    // 旧版本缓存的检索结果是另一种结构，读出来整理成统一结构
    return (cached.subjects || []).map(normalizeMediaInfo).filter((item): item is MediaInfo => !!item?.doubanId);
  }
  try {
    const data = await fetchDoubanListApi<DoubanSearchResponse>(`/search?q=${encodeURIComponent(query)}`);
    // 检索结果里就带海报：条目接口对剧集不返回 images，悬浮面板的海报只能从这里拿
    const subjects = (data?.subjects ?? []).map(fromDoubanSubject).filter(item => item.doubanId);
    // 海报按条目编号缓存，详情接口没有 images 时（如剧集）用它兜底
    subjects.forEach((item) => {
      if (item.poster) {
        listCache.set(`poster:${item.doubanId}`, { poster: item.poster, raw: item.posterFallback, updateTime: Date.now() });
      }
    });
    listCache.set(query, { subjects, updateTime: Date.now() });
    return subjects;
  } catch (error) {
    logError(error);
    return [];
  }
};
// 条目详情：海报、简介、类型、评分与该季总集数，悬浮简介弹窗用。
// 整季资源在列表渲染时本来就要拉一次条目接口，顺手全量缓存，悬浮时不必再请求
const getSubjectDetail = async (
  doubanId: string,
  imdbId = '',
  detailGate = false,
  release: ReleaseInfo | null = null,
): Promise<MediaInfo | null> => {
  if (!doubanId) {
    return null;
  }
  const cacheKey = `detail:${doubanId}`;
  const cached = listCache.get(cacheKey);
  // 合并放在缓存读取之后：缓存里存的是豆瓣原始数据，TMDB 有自己的 30 天缓存，
  // 每次读都合一次也不会有额外请求，还能避免「没带 IMDb 编号时合过的结果被缓存」
  // release 一并带下去：没有 IMDb 编号时（torrents.php 有少量影片不放 IMDb 链接），
  // TMDB 合并要靠片名 + 年份检索，豆瓣没评分才补得到 TMDB 评分
  const applyTmdb = async (detail: MediaInfo) => mergeListInfo(detail, imdbId, release);
  if (cached && Date.now() - cached.updateTime < LIST_CACHE_EXPIRE_TIME) {
    // 旧版本缓存的详情不带编号，补上
    return applyTmdb(createMediaInfo({ ...normalizeMediaInfo(cached.detail), doubanId: String(doubanId) }));
  }
  try {
    const data = await fetchDoubanListApi<DoubanSubject>(`/subject/${doubanId}`, true, detailGate);
    // 条目下架或编号失效时豆瓣只返回 {msg: movie_not_found}，没有 id 和片名。
    // 这种空结果既不入缓存（否则 30 天都补不回来），也不往下拼面板
    if (!data || (!data.id && !data.title)) {
      return null;
    }
    const detail = fromDoubanSubject(data);
    detail.doubanId = String(doubanId);
    // 条目接口对剧集不返回 images，海报回落到检索结果里按条目缓存的地址
    if (!detail.poster) {
      const cachedPoster: Partial<ListCacheEntry> = listCache.get(`poster:${doubanId}`) || {};
      const posterUrl = cachedPoster.raw || cachedPoster.poster || '';
      detail.poster = getLargePoster(posterUrl);
      detail.posterFallback = posterUrl;
    }
    listCache.set(cacheKey, { detail, updateTime: Date.now() });
    return applyTmdb(detail);
  } catch (error) {
    logError(error);
    return null;
  }
};
// 按 IMDb 编号匹配豆瓣，与详情页一致：先取条目编号，再取条目详情拿中文片名。
// 列表页种子行的 library 属性对应悬浮面板，面板里带 IMDb 链接，能拿到就用它精确匹配
const getSubjectByImdb = async (imdbId: string): Promise<MediaInfo | MissingSubject | null> => {
  const cacheKey = `imdb:${imdbId}`;
  const cached = listCache.get(cacheKey);
  if (cached && Date.now() - cached.updateTime < LIST_CACHE_EXPIRE_TIME) {
    return normalizeMediaInfo(cached.subject);
  }
  try {
    const { id: idUrl } = await fetchDoubanListApi<DoubanImdbResponse>(`/imdb/${imdbId}`) ?? {};
    // 条目编号的形如 https://api.douban.com/movie/{id}
    const doubanId = String(idUrl || '').match(/(?:movie|subject)\/(\d+)/)?.[1];
    if (!doubanId) {
      return null;
    }
    // 条目详情里带着中文片名、年份与该季总集数，一次请求全拿到
    const detail = await getSubjectDetail(doubanId);
    if (!detail) {
      // 反查到条目编号却拿不到详情，是条目已下架：返回标记告诉调用方
      // 「这部片豆瓣有记录但已不可用」，与「压根没有条目」区分开。
      // 标记不入缓存：网络抖动同样会走到这里，缓存下来会把后面 30 天的匹配都判死
      return { missing: true };
    }
    const subject = { ...detail, doubanId };
    listCache.set(cacheKey, { subject, updateTime: Date.now() });
    return subject;
  } catch (error) {
    logError(error);
    return null;
  }
};
// 定位剧集对应季的条目：条目带了其他季的标记（如要第二季却命中第一季）时，
// 用中文片名 + 季数再查一次。详情页的剧集条目常不带季标记（标题就是剧名），
// 传 searchUnmarked 也去查。精查结果必须还是同一部作品，否则沿用原条目
const findSeasonSubject = async <T extends MediaInfo | null>(
  subject: T,
  release: ReleaseInfo | null,
  { searchUnmarked = false } = {},
): Promise<T | MediaInfo> => {
  const season = release?.season || 0;
  if (!release || season <= 1 || !subject?.title) {
    return subject;
  }
  const hitSeason = subject.title.match(/第(.+?)季/)?.[1] ?? '';
  if (hitSeason === String(season) || hitSeason === numberToChinese(season) || (!hitSeason && !searchUnmarked)) {
    return subject;
  }
  const seasonSubject = pickListSubject(
    await searchDoubanSubjects(`${stripSeasonSuffix(subject.title)} 第${season}季`),
    release,
  );
  // 豆瓣按「中文片名 第N季」检索时返回很松，会把别家剧集的同一季混进来
  // （如《大战消费者》第9季搜回《乐高忍者》第九季），中文片名或原始片名对得上才认；
  // 对不上就沿用原条目，季数显示仍取资源里的
  return seasonSubject && isSameListSubject(seasonSubject, subject) ? seasonSubject : subject;
};
// 列表条目匹配豆瓣：按片名（含 AKA 别名）逐个走 v2 检索，
// 再按 IMDb 编号精确匹配（与详情页一致）；
// 剧集最后定位到对应季的条目（其他季没有对应的 IMDB 条目，只能按片名检索）
const resolveListSubject = async (release: ReleaseInfo, imdbId = ''): Promise<MediaInfo | null> => {
  const queries = release.queries?.length ? release.queries : [release.name || ''];
  let subject: MediaInfo | null | undefined = null;
  for (const query of queries) {
    subject = pickListSubject(await searchDoubanSubjects(query), release);
    if (subject) {
      break;
    }
  }
  // 电影检索结果与资源年份不一致时也走 IMDb 反查：英文片名完全相同的条目
  // 常是同名不同片（2019 的《返校》撞上 2008 的《Detention》），
  // 反查到的条目才是权威。剧集不查：条目年份是首播年，与资源里的季年份本就要错开
  const yearMismatch = !release.season && !!release.year && !!subject?.year &&
    String(subject.year) !== String(release.year);
  // 片名完全对不上、或检索到的条目没有中文片名时，
  // 按 IMDb 编号精确匹配再试一次（如外语片的豆瓣片名与资源片名毫无关系）
  if (imdbId && (!subject || !containsChinese(stripSeasonSuffix(subject.title)) || yearMismatch)) {
    const imdbSubject = await getSubjectByImdb(imdbId);
    if (imdbSubject && 'missing' in imdbSubject) {
      // 反查到条目却已下架：按片名命中的活条目是另一部片子，整个匹配作废
      // （如《返校》2019 反查到已下架的 Fanxiao，检索里的《Detention》2008 不能用）
      if (yearMismatch) {
        subject = null;
      }
    } else if (imdbSubject && containsChinese(stripSeasonSuffix(imdbSubject.title))) {
      subject = imdbSubject;
    }
  }
  if (!subject) {
    return null;
  }
  return findSeasonSubject(subject, release);
};
// TMDB 兜底路径的该季总集数：只有剧集、且整季资源才需要，
// 编号或媒体类型对不上时返回 0，片名格式退回不带「全N集」
const getTmdbSeasonCount = async (merged: MediaInfo | null, season: number) => {
  if (!merged?.tmdbId || merged.mediaType !== 'tv' || !season) {
    return 0;
  }
  try {
    return (await getTmdbSeasonEpisodeCount(merged.tmdbId, season)) || 0;
  } catch (error) {
    logError(error);
    return 0;
  }
};
// 整季资源要显示豆瓣该季的总集数，只有条目接口返回 episodes_count
const getSubjectEpisodeCount = async (doubanId: string) => {
  if (!doubanId) {
    return 0;
  }
  const detail = await getSubjectDetail(doubanId);
  return detail?.episodesCount || 0;
};
// 同一部作品的多个版本共用一次检索结果：BTN 这类站同一集常有十几种压制版本，
// 逐个查豆瓣又慢又费配额，而它们的片名、季数、集数完全一样，只是发行名后缀不同。
// 键里带上季集——单集与整季的展示格式不同，集数还要拿去校验匹配是否可靠，不能混。
// 缓存只在本页内存里，刷新页面即清空
const listResolveCache = new Map<string, Promise<ListEntry | null>>();
// 检索 + TMDB 合并 + 该季总集数一次算完，同键的后续版本直接拿现成结果。
// 匹配不可靠（没有中文片名、单集集数远超该季总集数）时返回 null，同样入缓存，
// 免得同一集的每个版本都把失败的检索再走一遍
const resolveListEntry = async (release: ReleaseInfo, imdbId: string): Promise<ListEntry | null> => {
  // 编号与片名都进键：单看编号，站点给出占位或错误编号时会把不同作品并成一组；
  // 单看片名，同一集各版本的发行名后缀不同也可能解析出不一样的片名。
  // 两者都对上才认同一份结果，宁可不共用也不要把别的内容挂过来
  const key = [
    imdbId ? `imdb:${imdbId}` : '',
    `name:${titleKey(release.name)}`,
    release.year || '',
    release.season || 0,
    release.episode || 0,
  ].join('|');
  if (listResolveCache.has(key)) {
    return listResolveCache.get(key) as Promise<ListEntry | null>;
  }
  // 存 Promise 而不是结果：同一集的多个版本由并发的工作协程同时处理，
  // 先到的那个发起请求，后来的直接挂在同一个 Promise 上等，不会重复打接口
  const pending = (async () => {
    const subject = await resolveListSubject(release, imdbId);
    // 豆瓣缺中文片名（或压根没有条目）时按字段从 TMDB 兜底：谁有中文片名就用谁的，
    // 两个数据源都没有中文片名才保持原样。BTN 这类行内没有 IMDb 编号的站，
    // 带上发行名让 TMDB 按片名 + 年份检索，豆瓣没有条目也能兜底
    const merged = await mergeListInfo(subject, imdbId, release);
    if (!merged || !containsChinese(stripSeasonSuffix(merged.title))) {
      return null;
    }
    // 剧集都要取该季总集数：整季用来显示「全N集」，单集用来校验匹配是否可靠。
    // 豆瓣没有条目（整份数据来自 TMDB）时改按 TMDB 剧集编号取这一季的集数
    const episodeCount = release.season
      ? (merged.doubanId ? await getSubjectEpisodeCount(merged.doubanId) : await getTmdbSeasonCount(merged, release.season))
      : 0;
    // 单集条目的集数远超该季总集数，说明匹配错了条目（如动画版匹配到真人版），保持原样
    if (release.episode && episodeCount > 0 && release.episode > episodeCount * 2 + 5) {
      return null;
    }
    return { merged, episodeCount };
  })();
  listResolveCache.set(key, pending);
  return pending;
};
// 评分二选一：豆瓣优先，豆瓣没有评分（含豆瓣没有条目）时用 TMDB 的，两个都没有就不加。
// 评分取谁的数据就跳谁的详情页。doubanId 由调用方从检索结果带进来：条目详情接口
// 返回的对象不带编号，直接读会拿不到豆瓣链接。
// 列表页（BHD 的种子列表、ANT 的浏览页与 Top10）与 PTP 的 Top10 共用这一份。
// tmdbFallback 决定「豆瓣没有评分时要不要拿 TMDB 顶上」：PTP 的 Top10 自己不带
// TMDb 评分，顶上才不会少一份；ANT 的浏览页与 Top10 原站就挂着 TMDb 评分，再补
// 一份就是并排两个一样的分数，所以这两个页面传 false。片名与简介的兜底不受影响，
// 该用 TMDB 还用
const getListRating = (info: MediaInfo, doubanId: string, tmdbFallback = true): ListRating | null => {
  const score = parseFloat(String(info.rating)) || 0;
  if (!score) {
    return null;
  }
  // 站点自己的评分都带一位小数（IMDb 6.0、MC 38），豆瓣与 TMDB 的原始值
  // 有的是整数，统一成一位小数与站点格式一致
  const value = score.toFixed(1);
  if (!doubanId || info.ratingSource === 'tmdb') {
    if (!tmdbFallback) {
      return null;
    }
    return info.tmdbUrl ? { label: 'TMDB', value, link: info.tmdbUrl } : null;
  }
  return { label: '豆瓣', value, link: getDoubanSubjectUrl(doubanId) };
};
export {
  BATCH_CONCURRENCY,
  mergeListInfo,
  findSeasonSubject,
  getSubjectByImdb,
  getSubjectDetail,
  resolveListEntry,
  getListRating,
};
