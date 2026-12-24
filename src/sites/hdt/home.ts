// HD-Torrents 首页 Watchlist（#lt-pane-watch）：站点悬浮窗直接复制每个卡片内 .wl-popc 的内容。
// 按卡片里的 IMDb 编号取豆瓣/TMDB/OMDb 数据，就地优化 .wl-popi：
// 原片名右侧追加中文片名、TMDB 评分替换为 IMDB（OMDb）、下方增加 DouBan 评分、简介替换为中文
import { hasChineseText } from '@/core/text';
import { createBatchRunner } from '@/core/batch';
import { getSubjectByImdb, BATCH_CONCURRENCY } from '@/list/data';
import { mergeTmdbInfo } from '@/tmdb';
import { getOmdbRating, hasOmdbApiKey } from '@/omdb';
import { formatRating } from '@/media/model';
import { formatThousands } from '@/detail/rating';

interface WatchlistCard {
  node: HTMLElement;
  popi: HTMLElement;
  imdbId: string;
}

const collectWatchlistCards = (): WatchlistCard[] => {
  const cards: WatchlistCard[] = [];
  document.querySelectorAll<HTMLElement>('#lt-pane-watch .lt-w').forEach((node) => {
    const popi = node.querySelector<HTMLElement>('.wl-popc .wl-popi');
    const href = node.querySelector<HTMLAnchorElement>('a[href*="imdb.com/title/"]')?.getAttribute('href') || '';
    const input = node.querySelector<HTMLInputElement>('input[name="imdb"]')?.value || '';
    const imdbId = (href.match(/imdb\.com\/title\/(tt\d+)/) || input.match(/^(tt\d+)$/i) || [])[1] || '';
    if (!popi || !imdbId || node.dataset.doubanWatchlist) {
      return;
    }
    cards.push({ node, popi, imdbId });
  });
  return cards;
};

const findRowByLabel = (popi: HTMLElement, label: string) =>
  Array.from(popi.querySelectorAll<HTMLElement>(':scope > div'))
    .find(div => div.querySelector('i')?.textContent?.trim().toLowerCase() === label.toLowerCase()) || null;

const createRatingRow = (label: string, text: string, className: string) => {
  const div = document.createElement('div');
  div.className = className;
  const italic = document.createElement('i');
  italic.textContent = label;
  div.append(italic, document.createTextNode(text));
  return div;
};

const handleWatchlistCard = async ({ node, popi, imdbId }: WatchlistCard) => {
  node.dataset.doubanWatchlist = '1';
  const [rawInfo, omdb] = await Promise.all([
    getSubjectByImdb(imdbId).then(subject => mergeTmdbInfo(subject && !('missing' in subject) ? subject : null, imdbId)),
    hasOmdbApiKey() ? getOmdbRating(imdbId) : Promise.resolve(null),
  ]);

  // 原片名下方增加中文片名（字号较小，颜色与下方信息栏标题 #999 一致）
  const titleNode = popi.querySelector<HTMLElement>(':scope > b');
  if (titleNode && rawInfo && hasChineseText(rawInfo.title) && !popi.querySelector('.douban-hdt-wl-title')) {
    const span = document.createElement('span');
    span.className = 'douban-hdt-wl-title';
    span.style.cssText = 'display:block;font-size:12px;font-weight:normal;color:#999;margin:-2px 0 4px';
    span.textContent = rawInfo.title;
    titleNode.after(span);
  }

  // TMDB 评分替换为 IMDB（OMDb）
  const tmdbRow = findRowByLabel(popi, 'TMDB rating');
  let insertAfter = tmdbRow || findRowByLabel(popi, 'Genre') || findRowByLabel(popi, 'Release date');
  if (omdb?.score) {
    const votes = omdb.votes > 0 ? ` (${formatThousands(omdb.votes)} votes)` : '';
    const text = `${omdb.score.toFixed(1)}/10${votes}`;
    if (tmdbRow) {
      const italic = tmdbRow.querySelector('i');
      if (italic) {
        italic.textContent = 'IMDB';
      }
      Array.from(tmdbRow.childNodes).forEach((child) => {
        if (child !== italic) {
          child.remove();
        }
      });
      tmdbRow.appendChild(document.createTextNode(text));
      insertAfter = tmdbRow;
    } else {
      const row = createRatingRow('IMDB', text, 'douban-hdt-wl-imdb');
      if (insertAfter) {
        insertAfter.after(row);
      } else {
        popi.appendChild(row);
      }
      insertAfter = row;
    }
  }

  // 下方增加 DouBan 评分（与详情页格式一致）
  if (rawInfo?.doubanId && rawInfo.rating > 0 && rawInfo.ratingSource !== 'tmdb' && !popi.querySelector('.douban-hdt-wl-rating')) {
    const votes = rawInfo.votes > 0 ? ` (${formatThousands(rawInfo.votes)} votes)` : '';
    const row = createRatingRow('DouBan', `${formatRating(rawInfo.rating)}/10${votes}`, 'douban-hdt-wl-rating');
    if (insertAfter) {
      insertAfter.after(row);
    } else {
      popi.appendChild(row);
    }
  }

  // 简介替换为中文（英文原文保留在 title 属性）
  const summaryNode = popi.querySelector<HTMLElement>(':scope > p');
  if (summaryNode && rawInfo && hasChineseText(rawInfo.summary)) {
    summaryNode.setAttribute('title', summaryNode.textContent?.trim() || '');
    summaryNode.textContent = rawInfo.summary;
  }
};

const addDoubanInfoToHdtHome = createBatchRunner({
  collect: collectWatchlistCards,
  handle: handleWatchlistCard,
  concurrency: BATCH_CONCURRENCY,
});

export {
  addDoubanInfoToHdtHome,
};
