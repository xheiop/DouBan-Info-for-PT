import { CURRENT_SITE_INFO } from '../const';
import { escapeHtml } from '../core/text';
import { gmFetch } from '../core/http';
import { getDoubanInfo } from '../douban/api';
import $ from 'jquery';

const createDoubanDom = async (doubanId, imdbId, doubanInfo, link) => {
  const div = document.createElement('div');
  let { doubanContainerDom, insertDomSelector, siteName, poster } = CURRENT_SITE_INFO;
  if (siteName.match(/(HDT)$/)) {
    insertDomSelector = $(insertDomSelector).parent();
  }
  $(insertDomSelector).before(doubanContainerDom);
  const doubanLink = link || `https://movie.douban.com/subject/${doubanId}`;

  let htmlData = await gmFetch(`${doubanLink}/output_card`, {
    responseType: 'text',
  });
  htmlData = htmlData.replace(/wrapper/g, 'douban-wrapper').replace(/<script.+?script>/g, '');
  htmlData = htmlData.replace(/(html,)body,/, '$1');// HDB body样式覆盖
  let headDom = htmlData.match(/<head>((.|\n)+)<\/head>/)[1];
  headDom = headDom.replace(/<link.+?>/g, '');
  const bodyDom = htmlData.match(/<body>((.|\n)+)<\/body>/)[1];
  div.insertAdjacentHTML('beforeend', headDom);
  div.insertAdjacentHTML('beforeend', bodyDom);
  $('.douban-dom').append(div).attr('douban-link', doubanLink);
  $('.douban-dom .grid-col4').after(`
  <div class="fix-col grid-col3">
  <div class="line-wrap">
  </div>
  </div>
  <div class="fix-col grid-col5"></div>`);
  const doubanData = doubanInfo || await getDoubanInfo(doubanId, imdbId);
  $('.douban-dom .grid-col5').html(`<div class="summary">${escapeHtml(doubanData?.summary || '暂无简介')}</div>`);
  let posterStyle = $('.picture-douban-wrapper').attr('style');
  // 海报按 豆瓣 → TMDB → 站点原始 取：doubanData.poster 在调用方已经做过字段合并，
  // 豆瓣没有时这里装的是 TMDB 海报，两个都没有才退回站点自己的图
  const posterImg = doubanData?.poster || $(poster).attr('src') || '';
  posterStyle = posterStyle?.replace(/\(.+\)/, `(${posterImg})`);
  $('.picture-douban-wrapper').attr('style', posterStyle);
  $('.douban-dom').click(() => {
    GM_openInTab(doubanLink);
  });
};
export {
  createDoubanDom,
};
