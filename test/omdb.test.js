import { beforeEach, describe, expect, it } from 'vitest';
import { fetchOmdbRating, getOmdbRating } from '../src/omdb';

// OMDb 的响应按顺序给出；每次请求记下地址
const respond = (...responses) => {
  GM_xmlhttpRequest.mockImplementation((options) => {
    const next = responses.shift();
    if (next === 'timeout') {
      options.ontimeout();
    } else {
      options.onload({ status: next.status ?? 200, response: next.body });
    }
  });
};
const FOUND = { Response: 'True', imdbID: 'tt0120338', imdbRating: '7.9', imdbVotes: '1,234,567' };

beforeEach(() => {
  GM_setValue('omdb_api_key', 'k');
});

describe('OMDb', () => {
  it('没配 key 不发请求', async () => {
    GM_deleteValue('omdb_api_key');
    expect(await getOmdbRating('tt0120338')).toBeNull();
    expect(GM_xmlhttpRequest).not.toHaveBeenCalled();
  });

  it('评分与人数整理成数字，两项都有才缓存', async () => {
    respond({ body: FOUND });
    expect(await getOmdbRating('tt0120338')).toEqual({ score: 7.9, votes: 1234567 });
    expect(await getOmdbRating('tt0120338')).toEqual({ score: 7.9, votes: 1234567 });
    expect(GM_xmlhttpRequest).toHaveBeenCalledTimes(1);
  });

  it('只有一项时照用，但不缓存', async () => {
    respond({ body: { ...FOUND, imdbVotes: 'N/A' } }, { body: FOUND });
    expect(await getOmdbRating('tt0120338')).toEqual({ score: 7.9, votes: 0 });
    expect(await getOmdbRating('tt0120338')).toEqual({ score: 7.9, votes: 1234567 });
    expect(GM_xmlhttpRequest).toHaveBeenCalledTimes(2);
  });

  it('同时要同一部影片只请求一次', async () => {
    respond({ body: FOUND });
    const [a, b] = await Promise.all([getOmdbRating('tt0120338'), getOmdbRating('tt0120338')]);
    expect(a).toEqual(b);
    expect(GM_xmlhttpRequest).toHaveBeenCalledTimes(1);
  });

  it.each([
    [{ status: 401, body: { Response: 'False', Error: 'Invalid API key!' } }, '密钥无效'],
    [{ status: 401, body: null }, '拒绝授权（HTTP 401）'],
    [{ status: 200, body: { Response: 'False', Error: 'Request limit reached!' } }, '额度'],
    [{ status: 200, body: { Response: 'False', Error: 'Incorrect IMDb ID.' } }, '没有找到'],
    [{ status: 200, body: { ...FOUND, imdbID: 'tt9999999' } }, '格式无法识别'],
    [{ status: 200, body: { ...FOUND, imdbRating: 'N/A', imdbVotes: 'N/A' } }, '没有返回 IMDb 评分和人数'],
    ['timeout', '超时'],
  ])('失败原因：%o', async (response, reason) => {
    respond(response);
    const result = await fetchOmdbRating('tt0120338');
    expect(result.ok).toBe(false);
    expect(result.reason).toContain(reason);
  });

  it('请求地址只带编号与 key', async () => {
    respond({ body: FOUND });
    await getOmdbRating('tt0120338');
    expect(GM_xmlhttpRequest.mock.calls[0][0].url).toBe('https://www.omdbapi.com/?i=tt0120338&apikey=k');
  });

  it('force 跳过缓存（菜单里的连接检查）', async () => {
    respond({ body: FOUND }, { body: FOUND });
    await getOmdbRating('tt0120338');
    await fetchOmdbRating('tt0120338', { force: true });
    expect(GM_xmlhttpRequest).toHaveBeenCalledTimes(2);
  });
});
