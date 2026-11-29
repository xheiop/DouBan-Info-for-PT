import { CURRENT_SITE_INFO } from '../const';

// 没有原站悬浮简介面板可复刻的站点（Blutopia，以及 BTN、FL、HDS、HDT、iTS），
// 面板按一套自包含的暗色卡片另做，不依赖站点自身的样式类
// 站点可能同时有两套列表页：影片浏览页（listPage）与 Top 10 榜单（top10），
// 结构与配置都不一样（如 ANT 的 torrents.php 与 top10.php）。按当前路径取对应
// 那一套，悬浮面板的取海报、定位、主题、宽度都靠它拿到正确的选择器
const getListPageConfig = () => {
  const { listPage = {}, top10 = {} } = CURRENT_SITE_INFO;
  if (top10.path && new RegExp(top10.path).test(location.pathname)) {
    return top10;
  }
  return listPage;
};
// 中文片名的年份写法由站点配置决定：ANT 的原片名写的就是「片名 [2026]」，
// 中文片名跟着用方括号；其余站点用豆瓣卡片一贯的「片名 (2026)」
const isBracketListYear = () => getListPageConfig().titleYear === 'bracket';
// 没有原站悬浮简介面板可复刻的站点（Blutopia，以及 BTN、FL、HDS、HDT、iTS、ANT 的
// Top10），面板按一套自包含的暗色卡片另做，不依赖站点自身的样式类
const isCardListPopup = () => getListPageConfig().popupTheme === 'card';
export {
  getListPageConfig,
  isBracketListYear,
  isCardListPopup,
};
