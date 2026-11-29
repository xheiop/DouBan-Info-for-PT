import { CURRENT_SITE_INFO } from './const';
import { getImdbId } from './detail/page';
import { renderDetailPage } from './detail/page-flow';
import { addDoubanTitlesToPtpTop10 } from './sites/ptp/top10';
import { addDoubanTitlesToAntTop10 } from './sites/ant/top10';
import { getSiteAdapter } from './sites';
import { registerTmdbMenu } from './tmdb';
import './style.css';

// 部分站点的 IMDB 信息由页面脚本异步注入（如 HDS 的 #imdb 链接由 imdb.js 延迟填充），
// 取不到 IMDB 链接时轮询等待其出现，超时后放弃
const waitForImdbId = async (timeout = 15000) => {
  const deadline = Date.now() + timeout;
  let imdbId = getImdbId();
  while (!imdbId && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 300));
    imdbId = getImdbId();
  }
  return imdbId;
};

// Top 10 榜单页有两套完全不同的布局，按配置里的 layout 区分走哪份实现：
//   ptp：PTP 的 Top 10 Movies（top10.php，含 Top 100 / Top 250）与影片浏览页
//        （torrents.php）是同一套列表结构，Cover、Huge、List、Compact list 四种视图，
//        每个资源是一部影片而不是发行名。
//        torrents.php 同时是详情页地址（?id= 带组编号），用查询串区分
//   ant：ANT 的 Top 10 / Top 100 / Top 250（top10.php）是海报网格，
//        一部影片一格，与它的影片浏览页（torrents.php）也不是一套结构
const top10Layout = () => CURRENT_SITE_INFO.top10?.layout || '';
const isPtpTop10Page = () => {
  const { top10 } = CURRENT_SITE_INFO;
  if (!top10 || top10Layout() !== 'ptp') {
    return false;
  }
  if (top10.path && new RegExp(top10.path).test(location.pathname)) {
    return true;
  }
  return !!top10.browsePath &&
    new RegExp(top10.browsePath).test(location.pathname) &&
    !/(?:[?&])id=/.test(location.search);
};
const isAntTop10Page = () => {
  const { top10 } = CURRENT_SITE_INFO;
  return !!top10?.path && top10Layout() === 'ant' &&
    new RegExp(top10.path).test(location.pathname);
};
// 列表页（如 BHD 的 /torrents）与详情页（/torrents/{id}）是两套页面结构，走不同逻辑
const isListPage = () => {
  const { listPage } = CURRENT_SITE_INFO;
  if (!listPage?.path || !new RegExp(listPage.path).test(location.pathname)) {
    return false;
  }
  // 站点把列表页与详情页放在同一个路径时（如 HDS 的 index.php），再用查询串区分
  if (listPage.query && !new RegExp(listPage.query).test(location.search)) {
    return false;
  }
  // 列表与详情共路径时，详情页靠查询串里的编号识别（如 AlphaRatio 的
  // torrents.php?id= 是影片组详情页）：命中排除规则的查询串走详情页流程，
  // 否则列表页逻辑会在详情页上跑，详情页的豆瓣信息反而插不上
  return !listPage.excludeQuery || !new RegExp(listPage.excludeQuery).test(location.search);
};

(async () => {
  if (!CURRENT_SITE_INFO) {
    return;
  }
  // TMDB API Key 设置入口。没配 key 时兜底整体关闭，脚本行为与之前一致
  registerTmdbMenu();
  if (isAntTop10Page()) {
    addDoubanTitlesToAntTop10();
    return;
  }
  if (isPtpTop10Page()) {
    addDoubanTitlesToPtpTop10();
    return;
  }
  // 站点专属逻辑由配置里的 adapter 字段选择，没有配置的站点走通用实现
  const adapter = getSiteAdapter(CURRENT_SITE_INFO);
  if (isListPage()) {
    adapter.renderList();
    return;
  }
  const imdbId = await waitForImdbId();
  if (!imdbId) {
    return;
  }
  await renderDetailPage(imdbId, adapter);
})();
