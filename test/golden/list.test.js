// @vitest-environment jsdom
// 列表页、Top10 的快照测试：mock 豆瓣接口返回固定数据，在构造的最小页面上跑完整条流程
// （检索 → 匹配 → 合并 → 插入片名与评分 → 悬浮面板），记录插入后的 DOM。
// 页面不是站点的真实存档，只保证「同样的页面 + 同样的接口数据，重构前后输出一致」
import { beforeEach, describe, expect, it, vi } from 'vitest';
import siteConfig from '../../scripts/site-config.js';
import { DOUBAN_API } from './douban-api.js';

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
// 只替换 v2 接口这一层，检索、匹配、缓存、合并都走真实代码
vi.mock('../../src/douban/api', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    fetchDoubanApi: async (path) => {
      const response = DOUBAN_API[decodeURIComponent(path)];
      if (!response) {
        throw Object.assign(new Error(`404 ${path}`), { status: 404 });
      }
      return JSON.parse(JSON.stringify(response));
    },
  };
});
const { addDoubanTitlesToList } = await import('../../src/list/generic');
const { addDoubanTitlesToPtpTop10 } = await import('../../src/sites/ptp/top10');
const { addDoubanTitlesToAntList } = await import('../../src/sites/ant/list');
const { addDoubanTitlesToAntTop10 } = await import('../../src/sites/ant/top10');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const snapshotBody = () => document.body.innerHTML
  // 悬浮面板的淡入动画、定位与海报加载状态跟时间有关，不进快照
  .replace(/ style="[^"]*(?:top|left):[^"]*"/g, '')
  .replace(/\n\s+/g, '\n');
// 悬浮在元素上，等面板出现（显示延迟 700ms + 详情请求过闸门）
const hover = async (node) => {
  node.dispatchEvent(new MouseEvent('mouseenter'));
  await sleep(1300);
  return document.querySelector('.douban-list-popup')?.innerHTML.replace(/\n\s*/g, '') || '';
};
const open = async (host, path, html) => {
  currentSite = sites[host];
  window.history.replaceState({}, '', path);
  document.documentElement.removeAttribute('data-douban-list-observer');
  document.documentElement.removeAttribute('data-douban-ant-list-observer');
  // 换一个新的 body：前面用例挂在旧 body 上的 DOM 监听不会跑到这个页面上
  const body = document.createElement('body');
  body.innerHTML = html;
  document.body.replaceWith(body);
};

beforeEach(() => {
  currentSite = null;
});

describe('列表页（快照）', () => {
  it('BHD 列表页：电影与整季剧集', async () => {
    await open('beyond-hd.me', '/torrents', `<table>
      <tr><td><a class="torrent-name" href="/torrents/titanic-1997.101">Titanic 1997 1080p BluRay x264-GRP</a></td></tr>
      <tr><td><a class="torrent-name" href="/torrents/the-boys.102">The Boys 2019 S04 2160p AMZN WEB-DL DDP5.1 HEVC-GRP</a></td></tr>
      <tr><td><a class="torrent-name" href="/torrents/unknown.103">Totally Unknown Film 2025 1080p WEB-DL</a></td></tr>
    </table>`);
    await addDoubanTitlesToList();
    expect(snapshotBody()).toMatchSnapshot('页面');
    expect(await hover(document.querySelector('.douban-list-title a'))).toMatchSnapshot('悬浮面板');
  }, 20000);

  it('HDS 列表页：卡片主题的悬浮面板', async () => {
    await open('hd-space.org', '/index.php?page=torrents', `<table>
      <tr><td><a href="index.php?page=torrent-details&id=${'a'.repeat(40)}">Titanic 1997 1080p BluRay</a></td></tr>
    </table>`);
    await addDoubanTitlesToList();
    expect(snapshotBody()).toMatchSnapshot('页面');
    expect(await hover(document.querySelector('.douban-list-title a'))).toMatchSnapshot('悬浮面板');
  }, 20000);

  it('PTP Top10：Cover 与 List 视图', async () => {
    await open('passthepopcorn.me', '/top10.php', `
      <div class="cover-movie-list__movie">
        <a class="cover-movie-list__movie__title" href="torrents.php?id=11">Titanic</a>
        <span class="cover-movie-list__movie__year">1997</span>
        <div class="cover-movie-list__movie__rating-and-tags">
          <a class="cover-movie-list__movie__rating" href="https://www.imdb.com/title/tt0120338/">7.9</a>
        </div>
      </div>
      <table><tr class="basic-movie-list__details-row">
        <td><a class="basic-movie-list__movie__title" href="torrents.php?id=11">Titanic</a>
        <span class="basic-movie-list__movie__year">[1997]</span>
        <div class="basic-movie-list__movie__ratings-and-tags">
          <div class="basic-movie-list__movie__rating-container"><a href="https://www.imdb.com/title/tt0120338/">IMDb</a>: 7.9</div>
        </div></td>
      </tr></table>`);
    await addDoubanTitlesToPtpTop10();
    expect(snapshotBody()).toMatchSnapshot('页面');
  }, 20000);

  it('ANT 影片浏览页', async () => {
    await open('anthelion.me', '/torrents.php', `<table><tr class="group">
      <td><div class="poster_wrap"><img class="browse_poster" data-cover="c.jpg" data-title="Titanic" data-summary="English"></div></td>
      <td><div class="group_info"><a href="torrents.php?id=21" data-title="Titanic">Titanic</a> [1997] by James Cameron
        <div class="browse_rating"><a href="https://www.imdb.com/title/tt0120338/">IMDb</a>: 7.9</div></div></td>
    </tr></table>`);
    await addDoubanTitlesToAntList();
    expect(snapshotBody()).toMatchSnapshot('页面');
  }, 20000);

  it('ANT Top10', async () => {
    await open('anthelion.me', '/top10.php', `<table><tr><td class="top10main">
      <div class="top10posterwrapper"><a href="torrents.php?id=21"><img class="top10poster" src="p.jpg"></a></div>
      <div class="top10title"><a href="torrents.php?id=21">Titanic</a> <strong>[1997]</strong></div>
      <div class="top10ratings"><a href="https://www.imdb.com/title/tt0120338/">IMDb 7.9</a></div>
    </td></tr></table>`);
    await addDoubanTitlesToAntTop10();
    expect(snapshotBody()).toMatchSnapshot('页面');
    expect(await hover(document.querySelector('.douban-ant-top10-title a'))).toMatchSnapshot('悬浮面板');
  }, 20000);
});
