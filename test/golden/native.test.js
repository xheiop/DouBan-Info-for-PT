// @vitest-environment jsdom
// 就地融合的快照测试：按各站 YAML 配置里的选择器手工构造最小页面，记录插入后的 DOM。
// 页面不是站点的真实存档，只保证「同样的页面 + 同样的数据，重构前后输出一致」。
// jsdom 环境：配置里大量用到 jQuery 的 :contains，happy-dom 下不生效
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadSiteConfigs } from '../../scripts/site-config';
import { SAMPLE_INFO, SAMPLE_LINKS, TMDB_ONLY_INFO } from './samples.js';
import { PAGES } from './pages.js';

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
const { renderGenericDetail } = await import('../../src/detail/native');

const render = async (host, info) => {
  currentSite = sites[host];
  document.documentElement.removeAttribute('data-douban-inserted');
  document.head.innerHTML = '';
  document.body.innerHTML = PAGES[host];
  const titleNode = document.body.querySelector('title');
  if (titleNode) {
    document.title = titleNode.textContent;
    titleNode.remove();
  }
  await renderGenericDetail(info, SAMPLE_LINKS);
  return document.body.innerHTML.replace(/\n\s+/g, '\n');
};

beforeEach(() => {
  currentSite = null;
});

describe('就地融合（快照）', () => {
  it('每个就地融合站点都有页面', () => {
    const fusionSites = Object.entries(sites)
      // HDT 新版详情页切到 adapter: hdt，但旧版 .imdbnew2 仍走通用就地融合，保留快照覆盖
      .filter(([host, site]) => (!site.adapter || host === 'hd-torrents.org') && !site.doubanContainerDom)
      .map(([host]) => host)
      .sort();
    expect(Object.keys(PAGES).sort()).toEqual(fusionSites);
  });

  it.each(Object.keys(PAGES))('%s：豆瓣数据', async (host) => {
    expect(await render(host, SAMPLE_INFO)).toMatchSnapshot();
  });

  it.each(Object.keys(PAGES))('%s：只有 TMDB 数据', async (host) => {
    expect(await render(host, TMDB_ONLY_INFO)).toMatchSnapshot();
  });

  it('hd-space.org：站点评分来源是 TMDB 时，插豆瓣评分不把标签改成 IMDb', async () => {
    currentSite = sites['hd-space.org'];
    document.documentElement.removeAttribute('data-douban-inserted');
    document.body.innerHTML = '<table id="imdb"><tr><td><b>Rating:</b></td><td>7/10 (4341 votes, TMDB)</td></tr></table>';
    await renderGenericDetail(SAMPLE_INFO, SAMPLE_LINKS);
    const labels = Array.from(document.querySelectorAll('#imdb tr'), row => row.querySelector('td').textContent);
    expect(labels).toEqual(['Rating:', 'DouBan:']);
  });
});
