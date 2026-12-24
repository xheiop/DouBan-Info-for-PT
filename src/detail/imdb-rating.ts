// 详情页站点自己的 IMDb 评分区：标签统一改名、缺的分数与人数由 OMDb 补上。
// 各站评分写的位置不同，按配置的 imdbRating.layout 找落点（见 types/site-config.ts）；
// 不配时按 IMDb 链接附近的结构推测，只在评分区里补，不从整页猜其他平台的分数
import { CURRENT_SITE_INFO } from '@/const';
import { getOmdbRating, hasOmdbApiKey } from '@/omdb';
import { isTmdbRatingText } from './rating';
import type { OmdbRating } from '@/omdb';
import type { ImdbRatingConfig } from '@/types/site-config';
import $ from 'jquery';

// 评分区可能被处理多遍（标签改名在取豆瓣之前，补分在之后），处理过的节点打上标记
const CHECKED = 'omdbRatingChecked';
const isChecked = (node: HTMLElement) => !!node.dataset[CHECKED];
const markChecked = (node: HTMLElement) => {
  node.dataset[CHECKED] = '1';
};
const formatVotes = (votes: number) => votes.toLocaleString('en-US');
// 一位小数的 IMDb 分数：「7」「7.5」「10.0」
const SCORE = '(?:10(?:\\.0+)?|[0-9](?:\\.\\d+)?)';
const RATING_LABEL = /^(?:IMDB\s+)?Rating:?$/i;

// 补在评分旁的链接：只写缺的那几项
const createSupplement = (href: string, text: string) => {
  const link = document.createElement('a');
  link.className = 'omdb-imdb-supplement';
  link.href = href;
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.style.cssText = 'color:inherit;text-decoration:none';
  link.textContent = text;
  return link;
};
const missingParts = (rating: OmdbRating, hasScore: boolean, hasVotes: boolean) => [
  !hasScore && rating.score ? `${rating.score.toFixed(1)} / 10` : '',
  !hasVotes && rating.votes ? `(${formatVotes(rating.votes)} votes)` : '',
].filter(Boolean);
const imdbTitleUrl = (imdbId: string) => `https://www.imdb.com/title/${imdbId}/`;

// 评分表里 IMDb 评分那一行：标签文本是 Rating / IMDB Rating（可带冒号）
// target 与其他配置字段一样是 jQuery 选择器（可以用 :contains）
const queryAll = (selector: string | undefined) => (selector ? $(selector).toArray() : []);
const queryFirst = (selector: string | undefined) => queryAll(selector)[0] || null;

const findRatingRow = (rows: Element[], labelOf: (row: Element) => Element | null) =>
  rows.find(row => RATING_LABEL.test(labelOf(row)?.textContent?.trim() || ''));
const renameLabel = (label: Element | null | undefined) => {
  const name = CURRENT_SITE_INFO!.renameRatingLabel;
  if (label && name) {
    (label.querySelector('b, strong') || label).textContent = name;
  }
};

// ---- thTable（HDB）：标签在 th，值在 td ----
const thTableLabel = (row: Element) => row.querySelector('th');
const prepareThTable = ({ target }: ImdbRatingConfig) => {
  const row = findRatingRow(queryAll(target), thTableLabel);
  renameLabel(row && thTableLabel(row));
  return row?.querySelector('td') || null;
};
const supplementThTable = async (config: ImdbRatingConfig, imdbId: string) => {
  const cell = prepareThTable(config);
  if (!cell || isChecked(cell) || !hasOmdbApiKey()) {
    return;
  }
  markChecked(cell);
  const text = (cell.textContent || '').trim();
  const hasScore = new RegExp(`^${SCORE}\\b`).test(text);
  const hasVotes = /[\d,]+\s+votes/i.test(text);
  if (hasScore && hasVotes) {
    return;
  }
  const rating = await getOmdbRating(imdbId);
  const parts = rating ? missingParts(rating, hasScore, hasVotes) : [];
  if (parts.length && cell.isConnected && !cell.querySelector('.omdb-imdb-supplement')) {
    cell.append(' ', createSupplement(imdbTitleUrl(imdbId), parts.join(' ')));
  }
};

// ---- labelTable（iTS、HDS）：标签在第一格，值在第二格 ----
const labelTableLabel = (row: Element) => row.querySelector('td, th');
const prepareLabelTable = ({ target }: ImdbRatingConfig) => {
  const rows = queryAll(target);
  const row = findRatingRow(rows, labelTableLabel);
  if (!isTmdbRatingText(row?.querySelectorAll('td')[1]?.textContent)) {
    renameLabel(row && labelTableLabel(row));
  }
  return { rows, row };
};
// 值格里写分数的那个文本节点（「7.5」「7.5/10」「7.5/10（123 votes）」）
const findScoreText = (cell: Element) => {
  const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
  const pattern = new RegExp(`^\\s*${SCORE}\\s*(?:\\/\\s*10)?(?:\\s*[（(][\\d,]+\\s+votes[）)])?\\s*$`);
  while (walker.nextNode()) {
    if (pattern.test(walker.currentNode.textContent || '')) {
      return walker.currentNode;
    }
  }
  return null;
};
// 分数与人数统一写成「7.5/10（12345 votes）」，与豆瓣评分行的 {votesText} 一致；保留站点的星星
const formatLabelTable = async (config: ImdbRatingConfig, imdbId: string) => {
  const { rows, row } = prepareLabelTable(config);
  const cell = row?.querySelectorAll<HTMLElement>('td')[1];
  if (!cell || isChecked(cell)) {
    return;
  }
  markChecked(cell);
  // 站点 Rating 行数据来源是 TMDB 时（如新版 HD-Space），配了 OMDb Key 就直接改成 IMDB: 分数与人数（去掉 , TMDB）
  if (isTmdbRatingText(cell.textContent)) {
    if (!hasOmdbApiKey()) {
      return;
    }
    const rating = await getOmdbRating(imdbId);
    const label = row && labelTableLabel(row);
    if (rating?.score && cell.isConnected) {
      if (label) {
        (label.querySelector('b, strong') || label).textContent = 'IMDB:';
      }
      const votesText = rating.votes > 0 ? ` (${formatVotes(rating.votes)} votes)` : '';
      cell.replaceChildren(document.createTextNode(`${rating.score.toFixed(1)}/10${votesText}`));
    }
    return;
  }
  const votesRow = config.mergeVotesRow
    ? rows.find(item => /^Votes:$/i.test(labelTableLabel(item)?.textContent?.trim() || '')) as HTMLElement | undefined
    : undefined;
  let votes = Number((votesRow?.querySelectorAll('td')[1]?.textContent || '').replace(/[^\d]/g, '')) ||
    Number((cell.textContent || '').match(/[（(]([\d,]+)\s+votes/i)?.[1]?.replace(/,/g, '')) || 0;
  if (votesRow) {
    votesRow.hidden = true;
    votesRow.style.display = 'none';
  }
  let scoreText = findScoreText(cell);
  let score = Number((scoreText?.textContent || '').trim().match(/^\d+(?:\.\d+)?/)?.[0]) || 0;
  if (!scoreText) {
    scoreText = cell.appendChild(document.createTextNode(''));
  }
  const textNode = scoreText;
  const render = () => {
    textNode.textContent = score ? `${score.toFixed(1)}/10${votes ? `（${votes} votes）` : ''}` : '暂无评分';
  };
  render();
  if (score && votes) {
    return;
  }
  const rating = await getOmdbRating(imdbId);
  if (rating && cell.isConnected) {
    score = score || rating.score;
    votes = votes || rating.votes;
    render();
  }
};

// ---- badge（BHD）：分数所在元素没有分数时在末尾追加 ----
const hasScoreText = (node: Element) => new RegExp(`(?:^|\\s)${SCORE}(?:\\s|$)`).test((node.textContent || '').trim());
const supplementBadge = async ({ target }: ImdbRatingConfig, imdbId: string) => {
  const node = queryFirst(target);
  // 没配 key 时什么都不会补，也不在页面上留标记
  if (!node || isChecked(node) || !hasOmdbApiKey()) {
    return;
  }
  markChecked(node);
  if (hasScoreText(node)) {
    return;
  }
  const rating = await getOmdbRating(imdbId);
  if (rating?.score && node.isConnected) {
    node.append(document.createTextNode(` ${rating.score.toFixed(2)}`));
  }
};

// ---- strongAfterLink（HDF）：IMDb 链接之后、下一个链接之前的第一个 <strong> 写分数 ----
const findStrongAfter = (link: Element | null) => {
  let node = link?.nextSibling;
  while (node && !(node.nodeType === 1 && (node as Element).tagName === 'A')) {
    if (node.nodeType === 1 && (node as Element).tagName === 'STRONG') {
      return node as HTMLElement;
    }
    node = node.nextSibling;
  }
  return null;
};
const supplementStrongAfterLink = async ({ target }: ImdbRatingConfig, imdbId: string) => {
  const node = findStrongAfter(queryFirst(target));
  // 没配 key 时什么都不会补，也不在页面上留标记
  if (!node || isChecked(node) || !hasOmdbApiKey()) {
    return;
  }
  markChecked(node);
  if (hasScoreText(node)) {
    return;
  }
  const rating = await getOmdbRating(imdbId);
  if (rating?.score && node.isConnected) {
    node.textContent = rating.score.toFixed(1);
  }
};

// ---- 没有配置：按 IMDb 链接附近的结构推测评分区 ----
const supplementNearLink = async (imdbId: string) => {
  if (!hasOmdbApiKey()) {
    return;
  }
  const anchor = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href*="imdb.com/title/"]'))
    .find(link => (link.getAttribute('href') || '').includes(imdbId));
  if (!anchor || isChecked(anchor)) {
    return;
  }
  markChecked(anchor);
  // 图标与数值分两格的表格（如 PTP 的评分栏）：数值格紧跟在链接所在格之后
  const cell = anchor.closest('td');
  const nextCell = cell?.nextElementSibling;
  const pairedCell = nextCell?.tagName === 'TD' && !nextCell.querySelector('img, a') && /\d/.test(nextCell.textContent || '')
    ? nextCell
    : null;
  const scope = anchor.closest('.imdb-info, .imdb-rating, .imdb_rating, .imdb-voters') || pairedCell || anchor.parentElement;
  if (!scope) {
    return;
  }
  const text = scope.textContent || '';
  const scoreNode = scope.querySelector('.rating, #tenBaseRating, [itemprop="ratingValue"]');
  const votesNode = scope.querySelector('#numVotes, [itemprop="ratingCount"], [itemprop="reviewCount"]');
  const hasScore = /\d+(?:\.\d+)?/.test(scoreNode?.textContent || '') ||
    new RegExp(`(?:imdb\\s*:?\\s*|\\b)${SCORE}\\s*\\/\\s*10\\b`, 'i').test(text) ||
    /imdb\s*:?\s*(?:10(?:\.0)?|[0-9]\.\d+)\b/i.test(text);
  // 「(awaiting 5 votes)」是站点暂无有效评分时的占位提示，不算已有投票数
  const realVoteText = text.replace(/\(\s*awaiting\s+[\d,]+\s+votes?\s*\)/gi, '');
  const hasVotes = /\d/.test(votesNode?.textContent || '') || /[\d,.]+\s*(?:votes|ratings|人评价|人評價)/i.test(realVoteText);
  if (hasScore && hasVotes) {
    return;
  }
  const rating = await getOmdbRating(imdbId);
  if (!rating || !anchor.isConnected) {
    return;
  }
  // PTP 一类的双格评分表，数值格里有 .rating 时直接替换占位符，避免与原「- / 10 (awaiting 5 votes)」叠在一起
  if (pairedCell && scoreNode) {
    if (!hasScore && rating.score) {
      scoreNode.textContent = rating.score.toFixed(1);
    }
    if (!hasVotes && rating.votes) {
      const votesText = `(${formatVotes(rating.votes)} votes)`;
      const awaitingNode = Array.from(pairedCell.childNodes)
        .find(node => node.nodeType === 3 && /\(\s*awaiting\s+[\d,]+\s+votes?\s*\)/i.test(node.textContent || ''));
      if (awaitingNode) {
        awaitingNode.textContent = (awaitingNode.textContent || '')
          .replace(/\(\s*awaiting\s+[\d,]+\s+votes?\s*\)/i, votesText);
      } else if (!pairedCell.querySelector('.omdb-imdb-supplement')) {
        const supplement = createSupplement(anchor.href, votesText);
        supplement.style.marginLeft = '6px';
        pairedCell.append(' ', supplement);
      }
    }
    return;
  }
  const parts = missingParts(rating, hasScore, hasVotes);
  if (!parts.length || anchor.parentElement?.querySelector('.omdb-imdb-supplement')) {
    return;
  }
  const supplement = createSupplement(anchor.href, `${hasScore ? '' : 'IMDb '}${parts.join(' ')}`);
  supplement.style.marginLeft = '6px';
  if (pairedCell) {
    pairedCell.append(' ', supplement);
  } else {
    anchor.after(supplement);
  }
};

// 取豆瓣之前：标签改名不依赖豆瓣与 OMDb 有没有数据
const prepareImdbRating = () => {
  const config = CURRENT_SITE_INFO?.imdbRating;
  if (config?.layout === 'thTable') {
    prepareThTable(config);
  } else if (config?.layout === 'labelTable') {
    prepareLabelTable(config);
  }
};

// 豆瓣信息插完之后：补站点缺的分数与人数。失败只影响补分，不影响页面其余部分
const supplementImdbRating = async (imdbId: string) => {
  const config = CURRENT_SITE_INFO?.imdbRating;
  switch (config?.layout) {
    case 'none':
      return;
    case 'thTable':
      return supplementThTable(config, imdbId);
    case 'labelTable':
      return formatLabelTable(config, imdbId);
    case 'badge':
      return supplementBadge(config, imdbId);
    case 'strongAfterLink':
      return supplementStrongAfterLink(config, imdbId);
    default:
      return supplementNearLink(imdbId);
  }
};

export {
  prepareImdbRating,
  supplementImdbRating,
  supplementNearLink,
};
