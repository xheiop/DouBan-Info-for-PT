// @vitest-environment jsdom
// 详情页整段流程的快照测试：输入是接口的原始响应（network.js 按 URL 路由），
// 走真实的缓存读写、豆瓣 API / 页面解析、TMDB 合并、换季与站点渲染，记录最终的 DOM
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadSiteConfigs } from '../../scripts/site-config';
import { installNetwork } from './network.js';
import { PAGES, DETAIL_PAGES, BHD_SERIES_PAGE } from './pages.js';

const sites = loadSiteConfigs();
let currentSite = null;
vi.mock('../../src/const', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    get CURRENT_SITE_INFO () {
      return currentSite;
    },
  };
});
const { renderDetailPage } = await import('../../src/detail/page-flow');
const { getSiteAdapter } = await import('../../src/sites');

const HOSTS = {
  ptp: 'passthepopcorn.me',
  ant: 'anthelion.me',
  tl: 'www.torrentleech.org',
  bhd: 'beyond-hd.me',
  kg: 'karagarga.in',
};
const pageFor = (site) => DETAIL_PAGES[site] || PAGES[HOSTS[site]];
const run = async (site, imdbId, html = pageFor(site)) => {
  currentSite = sites[HOSTS[site]];
  document.documentElement.removeAttribute('data-douban-inserted');
  const body = document.createElement('body');
  body.innerHTML = html;
  document.body.replaceWith(body);
  await renderDetailPage(imdbId, getSiteAdapter(currentSite));
  // 豆瓣卡片不等待渲染完成，留一点时间给它
  await new Promise(resolve => setTimeout(resolve, 20));
  return document.body.innerHTML.replace(/\n\s+/g, '\n');
};

beforeEach(() => {
  installNetwork();
});
// PTP 的种子组名观察器带 300ms 防抖（sites/ptp/detail.ts 的 addPtpGroupNames），
// 最后一个 PTP 用例之后的用例跑得快时，定时器会在测试环境销毁后才触发，报 document is not defined。
// 收尾前等它走完
afterAll(() => new Promise(resolve => setTimeout(resolve, 400)));

describe('详情页流程（快照）', () => {
  describe('豆瓣 API 命中的电影', () => {
    it.each(['ptp', 'ant', 'tl', 'bhd', 'kg'])('%s', async (site) => {
      expect(await run(site, 'tt0120338')).toMatchSnapshot();
      // 电影按 IMDb 编号缓存
      const { updateTime, ...cached } = GM_getValue('ids_v2/tt0120338') || {};
      expect(typeof updateTime).toBe('number');
      expect(cached).toMatchSnapshot('缓存');
    });
  });

  it('剧集：按种子标题换到第四季（BHD）', async () => {
    expect(await run('bhd', 'tt1190634', BHD_SERIES_PAGE)).toMatchSnapshot();
    expect(GM_listValues().filter(key => key.startsWith('ids_v2/'))).toEqual([]);
  });

  it('剧集：按种子标题换到第四季（TL）', async () => {
    expect(await run('tl', 'tt1190634')).toMatchSnapshot();
  });

  it('豆瓣 API 没有、靠搜索 + 解析页面找到', async () => {
    expect(await run('bhd', 'tt9000002')).toMatchSnapshot();
  });

  describe('配了 TMDB key', () => {
    beforeEach(() => {
      GM_setValue('tmdb_api_key', '0123456789abcdef0123456789abcdef');
    });

    it.each(['ptp', 'tl', 'bhd'])('%s：豆瓣没开分，TMDB 补评分', async (site) => {
      expect(await run(site, 'tt9000001')).toMatchSnapshot();
    });

    it.each(['ptp', 'bhd'])('%s：豆瓣没有条目，整份数据来自 TMDB', async (site) => {
      expect(await run(site, 'tt0000597')).toMatchSnapshot();
    });
  });

  it.each(['ptp', 'bhd'])('%s：两个数据源都没有', async (site) => {
    expect(await run(site, 'tt0000000')).toMatchSnapshot();
  });
});
