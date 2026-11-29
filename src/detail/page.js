import { CURRENT_SITE_INFO, CURRENT_SITE_NAME } from '../const';
import $ from 'jquery';

// 详情页的 IMDb 编号。imdb 配置可以是一个选择器，也可以按页面类型给多个
// （如 PTP 的种子页与求种页），取第一个在页面上找得到的
const getImdbId = () => {
  const imdbConfig = CURRENT_SITE_INFO.imdb;
  const selectors = typeof imdbConfig === 'object' ? Object.values(imdbConfig) : [imdbConfig];
  const selector = selectors.find(item => $(item)[0]);
  const imdbLink = selector ? $(selector).attr('href') : '';
  return /tt\d+/.exec(imdbLink || '')?.[0] ?? '';
};
const getTorrentTitle = () => {
  let { titleDom } = CURRENT_SITE_INFO;
  if (!titleDom) {
    if (CURRENT_SITE_NAME === 'BHD') {
      titleDom = $('.dotborder').find('td:contains(Name)').next('td');
    } else if (CURRENT_SITE_NAME.match(/ACM|BLU/)) {
      const keyMap = {
        Name: 'Name',
        名称: 'Name',
        名稱: 'Name',
      };
      $('#vue+.panel table tr').each((index, element) => {
        const key = $(element).find('td:first').text().replace(/\s/g, '');
        if (keyMap[key]) {
          titleDom = $(element).find('td:last');
        }
      });
    } else if (CURRENT_SITE_NAME === 'HDT') {
      return document.title.replace(/HD-Torrents\.org\s*-/ig, '').trim();
    }
  }
  return $(titleDom).text();
};
export {
  getImdbId,
  getTorrentTitle,
};
