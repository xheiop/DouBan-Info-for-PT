import { escapeHtml, hasChineseText } from '../../core/text';
import { getDetailRating, formatThousands } from '../../detail/rating';
import type { MediaInfo } from '../../media/model';
import type { DetailLinks } from '../../types/detail';

// TL 评分栏的豆瓣小图标：站点自带的 IMDb 图标高 20px（.imdb-info #imdbImg），
// 豆瓣图标按同样高度做一块绿色圆角牌，40×20 与 IMDb 图标的宽高比协调
const TL_DOUBAN_RATING_ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60" width="40" height="20">' +
  '<rect width="120" height="60" rx="12" fill="#007722"/>' +
  '<text x="60" y="42" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,' +
  'Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="32" font-weight="700" ' +
  'fill="#ffffff">豆瓣</text>' +
  '</svg>',
)}`;
// 豆瓣没有评分、由 TMDB 兜底时用的同尺寸 TMDB 牌子
const TL_TMDB_RATING_ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60" width="40" height="20">' +
  '<rect width="120" height="60" rx="12" fill="#01b4e4"/>' +
  '<text x="60" y="41" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" ' +
  'font-size="30" font-weight="700" fill="#ffffff">TMDB</text>' +
  '</svg>',
)}`;
// TL 详情页（站点专属布局，不走通用原生融合）：
// 1. Torrent Description 下方的原片名（.torrent-info-details h3）整体换成豆瓣/TMDB
//    中文片名，字号、颜色、风格沿用 h3 自身；资源名称（#torrentnameid）下不加内容
// 2. 站点英文简介替换为中文简介，原文留悬停
// 3. 评分栏重建为「Rating: [IMDb 图标] 分数/票数 [豆瓣图标] 分数/票数」（豆瓣没有分时换成 TMDB）：
//    删掉站点原有的星级图与 Your Rating 表单，Rating 标签沿用站点 description 样式
// link 是豆瓣条目页（豆瓣没有条目时是 TMDB 条目页），titleLink 是片名数据来源的条目页
const renderTlDetail = (data: MediaInfo | null, { link, titleLink = link }: DetailLinks) => {
  const chineseTitle = data?.title || '';
  // 片名：豆瓣与 TMDB 都没有中文片名时保留站点原片名
  if (chineseTitle) {
    const titleDom = document.querySelector('.torrent-info-details h3');
    if (titleDom) {
      titleDom.textContent = '';
      titleDom.insertAdjacentHTML('beforeend',
        `<a class="douban-title-link" href="${escapeHtml(titleLink)}" target="_blank" rel="noreferrer" title="${escapeHtml(chineseTitle)}" style="color:inherit;text-decoration:none">${escapeHtml(chineseTitle)}</a>`);
    }
  }
  // 简介：中文简介整个替换，原英文留作悬停
  const summary = data?.summary || '';
  if (hasChineseText(summary)) {
    const summaryDom = document.querySelector('.torrent-summary p');
    if (summaryDom) {
      summaryDom.setAttribute('title', (summaryDom.textContent || '').trim());
      summaryDom.textContent = summary;
    }
  }
  // 评分栏
  const imdbInfo = document.querySelector('.imdb-info');
  if (!imdbInfo) {
    return;
  }
  // 站点星级图与 Your Rating 表单整个删掉（Your Rating 表单包在 .mt-10 里）
  imdbInfo.querySelector('#torrent_imdb_rating')?.remove();
  const rateForm = imdbInfo.querySelector('#rate_torrent');
  if (rateForm) {
    const rateBox = rateForm.closest('.mt-10');
    if (rateBox && rateBox !== imdbInfo) {
      rateBox.remove();
    } else {
      rateForm.remove();
    }
  }
  const imdbIcon = imdbInfo.querySelector('a[href*="imdb.com/title"]');
  const imdbIconHtml = imdbIcon ? imdbIcon.outerHTML : '';
  const siteScoreHtml = imdbInfo.querySelector('#tenBaseRating')?.outerHTML || '';
  const siteVotesDom = imdbInfo.querySelector('#numVotes');
  const siteVotesHtml = siteVotesDom ? `(${siteVotesDom.outerHTML})` : '';
  const rating = getDetailRating(data, link);
  const groups = ['<span class="description">Rating: </span>'];
  if (imdbIconHtml && siteScoreHtml) {
    groups.push(`${imdbIconHtml} ${siteScoreHtml}${siteVotesHtml ? ` ${siteVotesHtml}` : ''}`);
  }
  if (rating) {
    const icon = rating.source === 'douban' ? TL_DOUBAN_RATING_ICON : TL_TMDB_RATING_ICON;
    const votes = formatThousands(rating.votes);
    groups.push(
      `<a href="${escapeHtml(rating.link)}" target="_blank" rel="noreferrer" title="${rating.label}评分 ${escapeHtml(votes || 0)}人评价" style="text-decoration:none;margin-left:6px">` +
      `<img src="${icon}" alt="${rating.source === 'douban' ? 'Douban' : 'TMDB'}" style="height:20px;vertical-align:middle"></a> ` +
      `<span style="font-weight:bold">${escapeHtml(rating.score)}</span>/10 (${escapeHtml(votes || 0)} Votes)`);
  }
  imdbInfo.innerHTML = `<p style="margin:0">${groups.join(' ')}</p>`;
};
export {
  renderTlDetail,
};
