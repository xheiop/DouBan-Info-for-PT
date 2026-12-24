// HD-Torrents 新版详情页（#tmdbinfo）：站内改为异步加载 TMDB 信息卡片，移除了旧的 .imdbnew2。
// 就地融合中文片名、中文简介、豆瓣评分行（保留站点原有的 TMDB 评分行）与 Links 栏豆瓣入口
import { hasChineseText } from '@/core/text';
import { getDetailRating, formatThousands } from '@/detail/rating';
import { supplementNearLink } from '@/detail/imdb-rating';
import { getOmdbRating, hasOmdbApiKey } from '@/omdb';
import type { MediaInfo } from '@/media/model';
import type { DetailContext } from '@/types/detail';

const findMetaRow = (table: Element, label: string) =>
  Array.from(table.querySelectorAll('tr')).find((row) => {
    const first = row.querySelector('td');
    return first && first.textContent?.trim().toLowerCase() === `${label.toLowerCase()}:`;
  });

const buildStars = (score: number) => {
  const fullStars = Math.max(0, Math.min(10, Math.round(score)));
  const filled = document.createElement('span');
  filled.style.cssText = 'color:#f5c518;letter-spacing:1px';
  filled.textContent = '★'.repeat(fullStars);
  const empty = document.createElement('span');
  empty.style.cssText = 'color:#999;letter-spacing:1px';
  empty.textContent = '★'.repeat(10 - fullStars);
  return [filled, empty];
};

const findInfoCell = () => document.querySelector('#tmdbinfo')
  ?.querySelector(':scope > table > tbody > tr, :scope > table > tr')
  ?.querySelector(':scope > td + td');

// 站点 Rating 行数据来源是 TMDB：配了 OMDb Key 且拿到 IMDb 数据时，就地改成 IMDB: 分数与人数（去掉 , TMDB）
const replaceRatingWithImdb = async (imdbId: string) => {
  const metaTable = findInfoCell()?.querySelector(':scope > table');
  const ratingRow = metaTable && findMetaRow(metaTable, 'Rating');
  if (!ratingRow || !imdbId || !hasOmdbApiKey()) {
    return;
  }
  const omdb = await getOmdbRating(imdbId);
  const labelCell = ratingRow.querySelector('td');
  const valueCell = ratingRow.querySelector('td + td');
  if (omdb?.score && labelCell && valueCell && ratingRow.isConnected) {
    const bold = labelCell.querySelector('b') || labelCell;
    bold.textContent = 'IMDB:';
    const [filled, empty] = buildStars(omdb.score);
    const votes = omdb.votes > 0 ? ` (${formatThousands(omdb.votes)} votes)` : '';
    valueCell.replaceChildren(filled, empty, document.createTextNode(` ${omdb.score.toFixed(1)}/10${votes}`));
  }
};

// 不经过 renderHdtTmdbDetail 的页面也要补分：没有影片条目的新版页、旧版 .imdbnew2 页
const supplementHdtRating = async (imdbId: string) => {
  if (document.querySelector('#tmdbinfo table')) {
    await replaceRatingWithImdb(imdbId);
  } else if (imdbId) {
    await supplementNearLink(imdbId);
  }
};

const renderHdtTmdbDetail = async (info: MediaInfo, { link, titleLink = link, imdbId = '' }: Partial<DetailContext> & { link: string; titleLink?: string }) => {
  const infoCell = findInfoCell();
  const metaTable = infoCell?.querySelector(':scope > table');
  if (!infoCell || !metaTable) {
    return;
  }

  // 中文片名追加在原片名同行（保留站点字号与粗细），点击跳片名数据来源页
  const titleDiv = infoCell.querySelector(':scope > div');
  if (titleDiv && hasChineseText(info.title) && !titleDiv.querySelector('.douban-hdt-title')) {
    const anchor = document.createElement('a');
    anchor.className = 'douban-hdt-title';
    anchor.href = titleLink;
    anchor.target = '_blank';
    anchor.rel = 'noreferrer';
    anchor.title = info.title;
    anchor.style.cssText = 'color:inherit;text-decoration:none;margin-left:6px';
    anchor.textContent = info.title;
    titleDiv.appendChild(anchor);
  }

  // 豆瓣评分行插在站点 Rating 行下方（站点已有 TMDB 评分，仅在有豆瓣评分时插入）
  const rating = getDetailRating(info, link);
  const ratingRow = findMetaRow(metaTable, 'Rating');
  if (rating && rating.source === 'douban' && ratingRow && !metaTable.querySelector('.douban-hdt-rating')) {
    const score = parseFloat(rating.score) || 0;
    const row = document.createElement('tr');
    row.className = 'douban-hdt-rating';
    const labelCell = document.createElement('td');
    labelCell.setAttribute('valign', 'top');
    labelCell.style.cssText = 'white-space:nowrap;padding:3px 8px 3px 0';
    labelCell.setAttribute('width', '1%');
    const bold = document.createElement('b');
    bold.textContent = '豆瓣:';
    labelCell.appendChild(bold);
    const valueCell = document.createElement('td');
    valueCell.style.cssText = 'padding:3px 0';
    const [filled, empty] = buildStars(score);
    const anchor = document.createElement('a');
    anchor.href = rating.link;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.cssText = 'color:inherit;text-decoration:none';
    const votes = rating.votes > 0 ? ` (${formatThousands(rating.votes)} votes)` : '';
    anchor.textContent = ` ${rating.score}/10${votes}`;
    valueCell.append(filled, empty, anchor);
    row.append(labelCell, valueCell);
    ratingRow.after(row);
  }

  // 剧情简介：有中文简介时替换 Plot 单元格内容，英文原文留作 tooltip
  const plotRow = findMetaRow(metaTable, 'Plot');
  const plotCell = plotRow?.querySelector('td + td');
  if (plotCell && hasChineseText(info.summary)) {
    plotCell.setAttribute('title', plotCell.textContent?.trim() || '');
    plotCell.textContent = info.summary;
  }

  // Links 行末尾追加豆瓣入口
  const linksRow = findMetaRow(metaTable, 'Links');
  const linksCell = linksRow?.querySelector('td + td');
  if (linksCell && info.doubanId && link && !linksCell.querySelector('.douban-hdt-link')) {
    const anchor = document.createElement('a');
    anchor.className = 'douban-hdt-link';
    anchor.href = link;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = '豆瓣';
    linksCell.append(document.createTextNode(' · '), anchor);
  }

  await replaceRatingWithImdb(imdbId);
};

const waitForHdtInfo = async (timeout = 10000) => {
  const deadline = Date.now() + timeout;
  while (!document.querySelector('#tmdbinfo table, .imdbnew2') && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 250));
  }
};

export {
  renderHdtTmdbDetail,
  supplementHdtRating,
  waitForHdtInfo,
};
