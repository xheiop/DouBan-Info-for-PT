import { escapeHtml, hasChineseText } from '../../core/text';
import { dedupePrependedTitle } from '../../detail/title';
import { getDetailRating, formatThousands } from '../../detail/rating';
import { joinList } from '../../media/model';
import $ from 'jquery';
import type { MediaInfo } from '../../media/model';
import type { DetailLinks } from '../../types/detail';

// ANT 详情页评分栏的豆瓣图标：站点自带的几个外站评分都是 SVG 位图
// （TMDb、IMDb 是 50px 宽的标标，烂番茄是 30px 高的图标），豆瓣按同一套规范做，
// 造型照 PTP 详情页那张来：浅绿票根斜垫在后面，深绿票根压在前面并刻出两侧缺口，
// 中间放「豆瓣」字样。用内联 SVG 数据地址，不请求外网，随脚本一起分发。
// 画布 120×100，50px 宽时高 41.7px，比 TMDb 图标（251.34×222.81，50px 宽时
// 44.3px 高）矮：评分行的高度仍由站点原生的 TMDb 图标决定，不会变高。
// 票根占画布 73% 宽、56% 高（与 PTP 那张 75%×59% 同比例），「豆瓣」用 25px
// 字号，上下各留 7px 空白，缩到 50px 也认得清
const ANT_DOUBAN_RATING_ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" width="120" height="100">' +
  '<g transform="translate(6 -7) rotate(12 60 50)">' +
  '<rect x="16" y="22" width="88" height="56" rx="5" fill="#009845"/></g>' +
  '<path fill="#007722" d="M16 22h88a5 5 0 0 1 5 5v17.5a5.5 5.5 0 0 0 0 11v17.5a5 5 0 0 1-5 5H16' +
  'a5 5 0 0 1-5-5v-17.5a5.5 5.5 0 0 0 0-11v-17.5a5 5 0 0 1 5-5z"/>' +
  '<text x="60" y="58.8" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,' +
  'Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="25" font-weight="700" ' +
  'fill="#ffffff" letter-spacing="1">豆瓣</text>' +
  '</svg>',
)}`;
// ANT 详情页（站点专属布局，不走通用原生融合）：
// 1. 片名前加豆瓣中文片名，中文简介直接替换站点原有 Synopsis（不另挂面板），
//    豆瓣、TMDB 都没有中文简介时保留站点原英文不动
// 2. 评分栏补豆瓣：图标照站点其它评分的规格做（50px 宽的 SVG 位图），
//    数值格的结构与 TMDb、IMDb 两格完全一致
// 3. 评分栏的间距沿用站点自己的表格算法，不指定列宽：站点各站图标本来宽窄不一
//    （TMDb、IMDb 50px 宽、烂番茄 30px 高），数值格也宽窄不同，这是站点原生的
//    排布；硬把各列拉成齐平会把表格总宽顶到表宽之外，浏览器再按比例压缩数值格，
//    「(8,820 votes)」被折成三行，整个评分栏就变高了。间距靠单元格自带的 5px
//    内边距本来就是均匀的，插进来的豆瓣格与相邻格一致即可
// link 是豆瓣条目页（豆瓣没有条目时是 TMDB 条目页），titleLink 是片名数据来源的条目页
const renderAntDetail = (data: MediaInfo, { link, titleLink = link }: DetailLinks) => {
  $('.header h2').prepend(`<a target='_blank' href="${escapeHtml(titleLink)}">[${escapeHtml(data.title)}] </a>`);
  // 豆瓣片名与站点原片名相同时删掉站点原片名，只保留豆瓣片名
  dedupePrependedTitle('.header h2', data.title);
  // 中文简介整个替换站点原有 Synopsis，原文不留悬坠（与 PTP 一致）。
  // 豆瓣、TMDB 都没有中文简介时保留站点原英文，不动
  if (hasChineseText(data.summary)) {
    const synopsisDom = document.querySelector('.torrent_description .body, .box_request_desc .body');
    if (synopsisDom) {
      synopsisDom.textContent = data.summary;
    }
  }
  $('.box_details:first').before(`
    <div class="box box_details">
      <div class="head"><strong></strong>电影信息</div>
      <div class="pad">
        <ul class="stats nobullet">
          <li><strong>导演:</strong> ${escapeHtml(joinList(data.directors))}</li>
          <li><strong>类型:</strong> ${escapeHtml(joinList(data.genres))}</li>
          <li><strong>制片国家/地区:</strong> ${escapeHtml(joinList(data.countries))}</li>
          <li><strong>语言:</strong> ${escapeHtml(joinList(data.languages))}</li>
          <li><strong>时长:</strong> ${escapeHtml(data.runtime)}</li>
          <li><strong>又名:</strong>  ${escapeHtml(joinList(data.aka))}</li>
        </ul>
      </div>
    </div>`);
  // 只补豆瓣评分：站点评分栏自己就有 TMDb 一格，豆瓣没有分时不拿 TMDB 的来填
  const rating = getDetailRating(data, link, { tmdbFallback: false });
  if (rating) {
    // 两格的结构与站点原生的 TMDb、IMDb 两格逐字对应：图标一个 td、
    // 数值一个 td，数值格里的 id 与 display:inline 的小 div 也照站点写法
    $('.box.torrent_ratings .body tr').prepend(
    `<td colspan="1">
      <a target="_blank" href="${escapeHtml(rating.link)}" rel="noreferrer">
        <img src="${ANT_DOUBAN_RATING_ICON}" style="width:50px;" title="Douban" />
      </a>
    </td>
    <td>
      <div id="doubanrating" style="display:inline">${escapeHtml(rating.score)}</div> / 10 <br />
      (<div id="doubanratingvotecount" style="display:inline">${escapeHtml(formatThousands(rating.votes))}</div>
      votes)
    </td>`);
  }
  $('.main_column').prepend($('.box.torrent_ratings'));
};
export {
  renderAntDetail,
};
