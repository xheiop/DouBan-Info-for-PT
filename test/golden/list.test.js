// @vitest-environment jsdom
// 列表页、Top10 的快照测试：mock 豆瓣接口返回固定数据，在构造的最小页面上跑完整条流程
// （检索 → 匹配 → 合并 → 插入片名与评分 → 悬浮面板），记录插入后的 DOM。
// 页面不是站点的真实存档，只保证「同样的页面 + 同样的接口数据，重构前后输出一致」
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadSiteConfigs } from '../../scripts/site-config';
import { DOUBAN_API } from './douban-api.js';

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
const { addDoubanTitlesToPtpHome } = await import('../../src/sites/ptp/home');
const { addDoubanTitlesToAntList } = await import('../../src/sites/ant/list');
const { addDoubanTitlesToBluebirdPremiereList } = await import('../../src/sites/bluebird/premiere-list');
const { addDoubanTitlesToAntTop10 } = await import('../../src/sites/ant/top10');
const { getSiteAdapter } = await import('../../src/sites');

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
  document.documentElement.removeAttribute('data-douban-bluebird-list-observer');
  // 换一个新的 body：前面用例挂在旧 body 上的 DOM 监听不会跑到这个页面上
  const body = document.createElement('body');
  body.innerHTML = html;
  document.body.replaceWith(body);
};

beforeEach(() => {
  currentSite = null;
});
// 插入内容触发的 DOM 监听带 300ms 防抖：等补扫在这一页、用这一页的配置跑完再进下一个用例，
// 否则它会拿着下一页的配置处理下一页（或在配置清空后读到 null）
afterEach(() => sleep(400));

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

  it('BlueBird 列表页：中文片名跳站内，IMDb 旁放评分，记下站内 IMDb 分数', async () => {
    await open('bluebird-hd.org', '/browse.php', `<table><tr><td valign="top"><table><tbody><tr><td>
      <a href="details.php?id=31&hit=1"><span style="font-weight: bold">Titanic 1997 1080p BluRay</span></a>
      <a href="https://www.imdb.com/title/tt0120338/">IMDb: 7.9</a>
    </td></tr></tbody></table></td></tr></table>`);
    await getSiteAdapter(currentSite).renderList();
    expect(snapshotBody()).toMatchSnapshot('页面');
    expect(document.querySelector('.douban-list-title a').href).toBe(document.querySelector('a[href*="hit=1"]').href);
    // 字体样式取自链接里的 span（计算样式里 bold 是 700）
    expect(document.querySelector('.douban-list-title a').style.fontWeight).toBe('700');
    expect(GM_getValue('bluebird_imdb/tt0120338')).toMatchObject({ score: 7.9 });
  }, 20000);

  it('BlueBird 新主题列表页：俄文片名就地替换，IMDb 旁放豆瓣评分', async () => {
    await open('bluebird-hd.org', '/browse.php', `<div class="tt-r">
      <div class="tn"><a class="ttl" href="details.php?id=19111&amp;hit=1">Титаник / Titanic (1997) BDRip 1080p -BLUEBIRD</a>
        <div class="rmeta"><span class="pill new">Новинка</span><span class="tp sm"><span>BDRip</span></span></div>
        <div class="rsub"><a href="https://www.imdb.com/title/tt0120338/" class="imdb">IMDb <b>7,9</b></a></div></div>
      <div class="num sd"><a>10</a><span class="nl"> сидов</span></div>
      <div class="num sz"><span>8,7 ГБ</span><span class="sub">1 файл</span></div>
    </div>`);
    await addDoubanTitlesToBluebirdPremiereList();
    expect(snapshotBody()).toMatchSnapshot('页面');
  }, 20000);

  it('HDB 列表页：IMDb 旁只放豆瓣评分', async () => {
    await open('hdbits.org', '/browse.php', `<table><tr>
      <td class="browse_td_name_cell"><b><a href="/details.php?id=41">Titanic 1997 1080p BluRay</a></b>
        <a data-imdb-link="https://www.imdb.com/title/tt0120338/">film info</a></td>
    </tr></table>`);
    await addDoubanTitlesToList();
    expect(snapshotBody()).toMatchSnapshot('页面');
  }, 20000);

  it('HDF 列表页：外链按钮栏加豆瓣按钮', async () => {
    await open('hdf.world', '/torrents.php', `<table><tr class="group"><td>
      <div class="group_info"><a href="torrents.php?id=51">Titanic</a> [1997] 1080p BluRay</div>
      <span class="db-links-container"><a class="tooltip db-link" href="https://www.imdb.com/title/tt0120338/"><img src="imdb.png"></a></span>
    </td></tr></table>`);
    await addDoubanTitlesToList();
    expect(snapshotBody()).toMatchSnapshot('页面');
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

  it('PTP 首页：最新资源补中文片名，元数据取自内联脚本', async () => {
    // 第二部影片的脚本数据组编号对不上：不用它的元数据，按页面标题检索
    await open('passthepopcorn.me', '/', `
      <script>var coverViewJsonData = [];coverViewJsonData[0] = {"Movies":[{"GroupId":"11","Title":"Titanic","Year":"1997","ImdbId":"120338"},{"GroupId":"99","Title":"Wrong","Year":"2001","ImdbId":"1"}]};</script>
      <div id="last5t" data-coverviewindex="0"><table class="last5-movies__table">
        <tr><td><a class="last5-movies__link" data-coverviewjsonindex="0" title="Titanic [1997]"></a></td>
            <td><a class="last5-movies__link" data-coverviewjsonindex="1" title="Totally Unknown Film [2025]"></a></td></tr>
        <tr><td><a class="l_movie" href="torrents.php?id=11"><strong>Titanic</strong></a><br>by James Cameron</td>
            <td><a class="l_movie" href="torrents.php?id=12"><strong>Totally Unknown Film</strong></a><br>by Nobody</td></tr>
      </table></div>`);
    await addDoubanTitlesToPtpHome();
    expect(snapshotBody()).toMatchSnapshot('页面');
    expect(document.querySelectorAll('.douban-top10-title')).toHaveLength(1);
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
