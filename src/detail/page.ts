import { CURRENT_SITE_INFO } from '../const';
import $ from 'jquery';

// 详情页的 IMDb 编号。imdb 配置可以是一个选择器，也可以按页面类型给多个
// （如 PTP 的种子页与求种页），取第一个在页面上找得到的
const getImdbId = () => {
  const imdbConfig = CURRENT_SITE_INFO!.imdb;
  const selectors = typeof imdbConfig === 'object' ? Object.values(imdbConfig) : [imdbConfig];
  const selector = selectors.find(item => $(item)[0]);
  const imdbLink = selector ? $(selector).attr('href') : '';
  return /tt\d+/.exec(imdbLink || '')?.[0] ?? '';
};
// 详情页的种子标题（剧集按它定位季）。titleDom 是标题元素的选择器；
// 标题只在页面标题里的站点（如 HDT）配 documentTitleStrip，去掉其中站点名的那段
const getTorrentTitle = () => {
  const { titleDom, documentTitleStrip } = CURRENT_SITE_INFO!;
  if (documentTitleStrip) {
    return document.title.replace(new RegExp(documentTitleStrip, 'ig'), '').trim();
  }
  return titleDom ? $(titleDom).text() : '';
};
export {
  getImdbId,
  getTorrentTitle,
};
