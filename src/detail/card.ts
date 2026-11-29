import { CURRENT_SITE_INFO } from '../const';
import { escapeHtml } from '../core/text';
import { gmFetch } from '../core/http';
import $ from 'jquery';
import { logError } from '../core/log';
import type { MediaInfo } from '../media/model';

// 豆瓣卡片：取豆瓣的 output_card 页面，样式与结构嵌进站点页面，补上简介与海报。
// 先请求、解析成功再插入容器：页面结构不对（如触发了豆瓣安全验证）时不在站点上留下空框
const renderDoubanCard = async (doubanInfo: MediaInfo | null, doubanLink: string) => {
  const { doubanContainerDom, insertDomSelector, poster } = CURRENT_SITE_INFO!;
  let htmlData: string | null = '';
  try {
    htmlData = await gmFetch<string | null>(`${doubanLink}/output_card`, {
      responseType: 'text',
    });
  } catch (error) {
    logError(error);
    return;
  }
  htmlData = String(htmlData || '')
    // 卡片的类名与站点撞名（wrapper），统一加前缀；脚本不执行，直接去掉
    .replace(/wrapper/g, 'douban-wrapper')
    .replace(/<script[\s\S]*?<\/script>/g, '')
    // 卡片样式里的 html,body 选择器会覆盖站点（如 HDB）的 body 样式
    .replace(/(html,)body,/, '$1');
  const headDom = htmlData.match(/<head>([\s\S]+)<\/head>/)?.[1];
  const bodyDom = htmlData.match(/<body>([\s\S]+)<\/body>/)?.[1];
  if (!headDom || !bodyDom) {
    logError('豆瓣卡片页面解析失败，可能触发了豆瓣安全验证');
    return;
  }
  const div = document.createElement('div');
  div.insertAdjacentHTML('beforeend', headDom.replace(/<link.+?>/g, ''));
  div.insertAdjacentHTML('beforeend', bodyDom);
  $(insertDomSelector || '').before(doubanContainerDom || '');
  $('.douban-dom').append(div).attr('douban-link', doubanLink);
  $('.douban-dom .grid-col4').after(`
  <div class="fix-col grid-col3">
  <div class="line-wrap">
  </div>
  </div>
  <div class="fix-col grid-col5"></div>`);
  $('.douban-dom .grid-col5').html(`<div class="summary">${escapeHtml(doubanInfo?.summary || '暂无简介')}</div>`);
  // 海报按 豆瓣 → TMDB → 站点原始 取：doubanInfo.poster 在调用方已经做过字段合并，
  // 豆瓣没有时这里装的是 TMDB 海报，两个都没有才退回站点自己的图
  const posterImg = doubanInfo?.poster || $(poster || '').attr('src') || '';
  const posterStyle = $('.picture-douban-wrapper').attr('style')?.replace(/\(.+\)/, `(${posterImg})`);
  $('.picture-douban-wrapper').attr('style', posterStyle ?? null);
  $('.douban-dom').click(() => {
    GM_openInTab(doubanLink);
  });
};
export {
  renderDoubanCard,
};
