// 当前页面是哪一类，以及这一页用哪一套列表配置。入口分派与列表页取配置都靠它，只在这里判断
//
// Top 10 榜单页有两套完全不同的布局，按配置里的 layout 区分走哪份实现：
//   ptp：PTP 的 Top 10 Movies（top10.php，含 Top 100 / Top 250）与影片浏览页
//        （torrents.php）是同一套列表结构，Cover、Huge、List、Compact list 四种视图，
//        每个资源是一部影片而不是发行名。
//        torrents.php 同时是详情页地址（?id= 带组编号），用查询串区分
//   ant：ANT 的 Top 10 / Top 100 / Top 250（top10.php）是海报网格，
//        一部影片一格，与它的影片浏览页（torrents.php）也不是一套结构
import type { ListPageConfig, SiteConfig, Top10Config } from './types/site-config';

export type PageType = 'antTop10' | 'ptpTop10' | 'ptpHome' | 'home' | 'list' | 'detail';
// 列表类页面用的那一套配置：listPage 或 top10，读字段前不知道是哪一套
export type ListViewConfig = Partial<ListPageConfig> & Partial<Omit<Top10Config, 'idPattern'>>;
interface PagePlace {
  pathname: string;
  search: string;
}

const matches = (pattern: string | undefined, text: string) => !!pattern && new RegExp(pattern).test(text);

const isPtpTop10Page = ({ top10 }: SiteConfig, { pathname, search }: PagePlace) => {
  if (top10?.layout !== 'ptp') {
    return false;
  }
  return matches(top10.path, pathname) ||
    (matches(top10.browsePath, pathname) && !/(?:[?&])id=/.test(search));
};
// PTP 首页的最新资源与 Top 10 共用一套片名、悬浮窗与缓存
const isPtpHomePage = ({ top10 }: SiteConfig, { pathname }: PagePlace) => top10?.layout === 'ptp' && matches(top10.homePath, pathname);
const isAntTop10Page = ({ top10 }: SiteConfig, { pathname }: PagePlace) => top10?.layout === 'ant' && matches(top10.path, pathname);
// 站点首页（site.homePath）：目前只有新主题的 BlueBird，首页轮播与排行榜要单独处理
const isHomePage = ({ homePath }: SiteConfig, { pathname }: PagePlace) => matches(homePath, pathname);
// 列表页（如 BHD 的 /torrents）与详情页（/torrents/{id}）是两套页面结构，走不同逻辑
const isListPage = ({ listPage }: SiteConfig, { pathname, search }: PagePlace) => {
  if (!listPage || !matches(listPage.path, pathname)) {
    return false;
  }
  // 站点把列表页与详情页放在同一个路径时（如 HDS 的 index.php），再用查询串区分
  if (listPage.query && !matches(listPage.query, search)) {
    return false;
  }
  // 列表与详情共路径时，详情页靠查询串里的编号识别（如 AlphaRatio 的
  // torrents.php?id= 是影片组详情页）：命中排除规则的查询串走详情页流程，
  // 否则列表页逻辑会在详情页上跑，详情页的豆瓣信息反而插不上
  return !listPage.excludeQuery || !matches(listPage.excludeQuery, search);
};

// type：antTop10 / ptpTop10 / ptpHome / home / list / detail；不支持的站点为 null。
// listConfig：列表类页面用的那一套配置。站点可能同时有影片浏览页（listPage）与
// Top 10 榜单（top10）两套，结构与配置都不一样（如 ANT 的 torrents.php 与 top10.php），
// 悬浮面板的取海报、定位、主题、宽度都靠它拿到正确的选择器
const detectPage = (
  siteInfo: SiteConfig | null,
  { pathname = '', search = '' }: Partial<PagePlace> = {},
): { type: PageType | null; listConfig: ListViewConfig } => {
  if (!siteInfo) {
    return { type: null, listConfig: {} };
  }
  const place = { pathname, search };
  const listConfig: ListViewConfig = siteInfo.top10 && matches(siteInfo.top10.path, pathname)
    ? siteInfo.top10
    : (siteInfo.listPage || {});
  let type: PageType = 'detail';
  if (isAntTop10Page(siteInfo, place)) {
    type = 'antTop10';
  } else if (isPtpTop10Page(siteInfo, place)) {
    type = 'ptpTop10';
  } else if (isPtpHomePage(siteInfo, place)) {
    type = 'ptpHome';
  } else if (isHomePage(siteInfo, place)) {
    type = 'home';
  } else if (isListPage(siteInfo, place)) {
    type = 'list';
  }
  return { type, listConfig };
};

export {
  detectPage,
};
