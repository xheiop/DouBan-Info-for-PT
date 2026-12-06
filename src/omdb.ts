// OMDb：给详情页补站点缺的 IMDb 评分与人数（落点见 detail/imdb-rating.ts）。
// 用户在脚本菜单里填自己的 API Key，只存在本地 GM 存储里；没配 key 时一个请求都不发。
// OMDb 的 key 只能放在 URL 查询参数里，日志里一律不输出请求地址与第三方返回的错误原文
import { createStore } from '@/core/storage';
import { getImdbId } from '@/detail/page';
import { logError } from '@/core/log';

const OMDB_API_URL = 'https://www.omdbapi.com/';
const OMDB_API_KEY_STORAGE = 'omdb_api_key';
const OMDB_CACHE_EXPIRE_TIME = 30 * 24 * 60 * 60 * 1000;
const OMDB_REQUEST_TIMEOUT = 10000;

export interface OmdbRating {
  // 0 表示 OMDb 没给（评分与人数可能只有一项）
  score: number;
  votes: number;
}
// 失败时带上给用户看的原因（菜单里的连接检查用）
export type OmdbResult = { ok: true; rating: OmdbRating } | { ok: false; reason: string };
// OMDb 的响应（只列用到的字段）；出错时 Response 是 "False"，原因在 Error
interface OmdbResponse {
  Response?: 'True' | 'False';
  Error?: string;
  imdbID?: string;
  imdbRating?: string;
  imdbVotes?: string;
}

const omdbCache = createStore<OmdbRating & { updateTime: number }>('omdb_v1', OMDB_CACHE_EXPIRE_TIME);
// 同一部影片同时被几处要分数时（如 BlueBird 详情页）共用一次请求
const omdbPending = new Map<string, Promise<OmdbResult>>();

const getOmdbApiKey = () => String(GM_getValue(OMDB_API_KEY_STORAGE) || '').trim();
const hasOmdbApiKey = () => !!getOmdbApiKey();

// HTTP 401、429 时也读响应体：要靠 Error 区分密钥无效、额度用完与网络问题
const requestOmdb = (url: string) => new Promise<{ status: number; data: OmdbResponse | null }>((resolve, reject) => {
  GM_xmlhttpRequest({
    method: 'GET',
    url,
    responseType: 'json',
    timeout: OMDB_REQUEST_TIMEOUT,
    onload: (response) => {
      let data: unknown = response.response;
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch (error) {
          data = null;
        }
      }
      resolve({ status: response.status, data: data && typeof data === 'object' ? data as OmdbResponse : null });
    },
    ontimeout: () => reject(new Error('timeout')),
    onerror: () => reject(new Error('network')),
  });
});

const describeOmdbFailure = (status: number, data: OmdbResponse | null) => {
  const reason = String(data?.Error || '').toLowerCase();
  if (/limit|quota|too many/.test(reason) || status === 429) {
    return 'OMDb 请求额度已用完或请求过于频繁。';
  }
  if (/invalid api key|invalid key/.test(reason)) {
    return 'OMDb 返回密钥无效。请检查是否复制完整，以及是否已通过邮件激活。';
  }
  if (/no api key|api key required|unauthorized/.test(reason) || status === 401 || status === 403) {
    return `OMDb 拒绝授权（HTTP ${status}）。请检查密钥是否激活及脚本管理器跨域权限。`;
  }
  if (/not found|incorrect imdb/.test(reason)) {
    return 'OMDb 没有找到这部影片。';
  }
  if (status !== 200) {
    return `OMDb 返回 HTTP ${status || '未知状态'}。`;
  }
  if (reason) {
    return 'OMDb 返回错误，可能是影片未收录或密钥不可用。';
  }
  return 'OMDb 返回的数据格式无法识别。';
};

// 把 OMDb 的评分与人数整理成数字：评分只认 (0, 10]，人数只认「12,345」这种写法（N/A 等算没有）
const parseOmdbRating = (data: OmdbResponse): OmdbRating => {
  const score = Number(data.imdbRating);
  const votesText = String(data.imdbVotes || '');
  return {
    score: score > 0 && score <= 10 ? score : 0,
    votes: /^\d[\d,]*$/.test(votesText) ? Number(votesText.replace(/,/g, '')) : 0,
  };
};

const requestOmdbRating = async (imdbId: string, apiKey: string): Promise<OmdbResult> => {
  try {
    const { status, data } = await requestOmdb(`${OMDB_API_URL}?i=${encodeURIComponent(imdbId)}&apikey=${encodeURIComponent(apiKey)}`);
    if (status !== 200 || !data || data.Response !== 'True' || (data.imdbID && data.imdbID !== imdbId)) {
      const reason = describeOmdbFailure(status, data);
      logError(`OMDb：${reason}`);
      return { ok: false, reason };
    }
    const rating = parseOmdbRating(data);
    if (!rating.score && !rating.votes) {
      return { ok: false, reason: 'OMDb 已找到影片，但没有返回 IMDb 评分和人数。' };
    }
    // 两项都有才缓存：只有一项时过些天可能就补齐了
    if (rating.score && rating.votes) {
      omdbCache.set(imdbId, { ...rating, updateTime: Date.now() });
    }
    return { ok: true, rating };
  } catch (error) {
    const reason = (error as Error)?.message === 'timeout' ? '连接 OMDb 超时。' : '无法连接 OMDb，请检查网络或脚本管理器跨域权限。';
    logError(`OMDb：${reason}`);
    return { ok: false, reason };
  }
};

// force 跳过缓存（菜单里的连接检查）
const fetchOmdbRating = async (imdbId: string, { force = false } = {}): Promise<OmdbResult> => {
  const apiKey = getOmdbApiKey();
  if (!apiKey) {
    return { ok: false, reason: '尚未配置 OMDb API Key，请先在脚本菜单中设置。' };
  }
  if (!/^tt\d+$/.test(imdbId)) {
    return { ok: false, reason: `IMDb 编号格式不对（${imdbId}）。` };
  }
  const cached = omdbCache.get(imdbId);
  if (!force && cached?.score && cached.votes && Date.now() - cached.updateTime < OMDB_CACHE_EXPIRE_TIME) {
    return { ok: true, rating: { score: cached.score, votes: cached.votes } };
  }
  let pending = omdbPending.get(imdbId);
  if (!pending) {
    pending = requestOmdbRating(imdbId, apiKey).finally(() => omdbPending.delete(imdbId));
    omdbPending.set(imdbId, pending);
  }
  return pending;
};

// 只要结果的地方用这个：没配 key、请求失败、没有数据都返回 null
const getOmdbRating = async (imdbId: string): Promise<OmdbRating | null> => {
  const result = await fetchOmdbRating(imdbId);
  return result.ok ? result.rating : null;
};

const registerOmdbMenu = () => {
  GM_registerMenuCommand('设置 OMDb API Key（IMDb 评分）', () => {
    const input = window.prompt(
      '请输入 OMDb API Key（在 omdbapi.com/apikey.aspx 申请）。\n留空并确定可清除密钥，保存后刷新页面生效。',
      getOmdbApiKey(),
    );
    if (input === null) {
      return;
    }
    GM_setValue(OMDB_API_KEY_STORAGE, input.trim());
    window.alert(input.trim() ? 'OMDb API Key 已保存，刷新页面后生效。' : 'OMDb API Key 已清除。');
  });
  GM_registerMenuCommand('检查 OMDb 连接与评分', async () => {
    const imdbId = getImdbId();
    if (!imdbId) {
      window.alert('当前页面没有找到 IMDb 编号，请在影片详情页运行检查。');
      return;
    }
    const result = await fetchOmdbRating(imdbId, { force: true });
    if (!result.ok) {
      window.alert(`OMDb 查询未成功（${imdbId}）：\n${result.reason}`);
      return;
    }
    const { score, votes } = result.rating;
    window.alert(`OMDb 查询成功（${imdbId}）\nIMDb 评分：${score ? score.toFixed(1) : '未提供'}\n评分人数：${votes ? votes.toLocaleString('en-US') : '未提供'}`);
  });
};

export {
  hasOmdbApiKey,
  fetchOmdbRating,
  getOmdbRating,
  registerOmdbMenu,
};
