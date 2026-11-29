// @vitest-environment jsdom
// 旧版整对象缓存的快照测试。缓存迁移每次页面加载只跑一次，单独一个文件才能从干净的模块开始
import { beforeEach, describe, expect, it, vi } from 'vitest';
import siteConfig from '../../scripts/site-config.js';
import { installNetwork } from './network.js';
import { PAGES } from './pages.js';

const sites = siteConfig.loadSiteConfigs();
let currentSite = null;
vi.mock('../../src/const', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    get CURRENT_SITE_INFO () {
      return currentSite;
    },
    get CURRENT_SITE_NAME () {
      return currentSite?.siteName ?? '';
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
const pageFor = (site) => PAGES[HOSTS[site]];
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

describe('详情页流程（快照）', () => {
  it('旧版整对象缓存：迁移后直接用缓存', async () => {
    GM_setValue('ids_v2', {
      tt0120338: {
        doubanId: '1292722',
        updateTime: Date.now(),
        chineseTitle: '泰坦尼克号（缓存）',
        summary: '缓存里的简介。',
        average: '9.4',
        votes: 1999999,
        director: ['詹姆斯·卡梅隆'],
        genre: '剧情',
        region: '美国',
        language: '英语',
        runtime: '194分钟',
        aka: '铁达尼号',
        link: 'https://movie.douban.com/subject/1292722',
        poster: 'p.jpg',
      },
    });
    expect(await run('bhd', 'tt0120338')).toMatchSnapshot();
    expect(GM_getValue('ids_v2')).toBeUndefined();
  });
});
