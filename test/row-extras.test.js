// @vitest-environment jsdom
// jsdom：jQuery 在指定范围内查子孙元素时用 :scope，happy-dom 不支持
import { describe, expect, it, vi } from 'vitest';
import { createMediaInfo } from '../src/media/model';

let currentSite = null;
vi.mock('../src/const', async (importOriginal) => ({
  ...(await importOriginal()),
  get CURRENT_SITE_INFO () {
    return currentSite;
  },
}));
const { addListRating, addListLinkButton } = await import('../src/list/row-extras');

const IMDB_LINK = '<a data-imdb-link="https://www.imdb.com/title/tt0120338/" style="font-size: 11px">film info</a>';
const rowWith = (html) => {
  document.body.innerHTML = `<table><tr>${html}</tr></table>`;
  return document.querySelector('tr');
};
const DOUBAN = createMediaInfo({ doubanId: '1292722', rating: 9.5, ratingSource: 'douban' });
const TMDB = createMediaInfo({ rating: 7.9, ratingSource: 'tmdb', tmdbUrl: 'https://www.themoviedb.org/movie/597' });

describe('listPage.ratingAfter', () => {
  it('豆瓣评分跟在 IMDb 链接后面，字体照它', async () => {
    currentSite = { listPage: { ratingAfter: 'a[data-imdb-link*="imdb.com/title/"]' } };
    const row = rowWith(`<td>${IMDB_LINK}</td>`);
    await addListRating(row, DOUBAN, 'tt0120338', {});
    const rating = row.querySelector('a[data-imdb-link] + .douban-list-rating');
    expect(rating.textContent).toBe('豆瓣: 9.5');
    expect(rating.href).toBe('https://movie.douban.com/subject/1292722');
    expect(rating.style.fontSize).toBe('11px');
    // 站点重绘后补扫：不插第二个
    await addListRating(row, DOUBAN, 'tt0120338', {});
    expect(row.querySelectorAll('.douban-list-rating')).toHaveLength(1);
  });

  it('ratingDoubanOnly 时 TMDB 的评分不放', async () => {
    currentSite = { listPage: { ratingAfter: 'a[data-imdb-link]', ratingDoubanOnly: true } };
    const row = rowWith(`<td>${IMDB_LINK}</td>`);
    await addListRating(row, TMDB, '', {});
    expect(row.querySelector('.douban-list-rating')).toBeNull();
  });

  it('默认豆瓣没有评分时用 TMDB 的', async () => {
    currentSite = { listPage: { ratingAfter: 'a[data-imdb-link]' } };
    const row = rowWith(`<td>${IMDB_LINK}</td>`);
    await addListRating(row, TMDB, '', {});
    expect(row.querySelector('.douban-list-rating').textContent).toBe('TMDB: 7.9');
  });

  it('没配置时什么都不做', async () => {
    currentSite = { listPage: {} };
    const row = rowWith(`<td>${IMDB_LINK}</td>`);
    await addListRating(row, DOUBAN, '', {});
    expect(row.querySelector('.douban-list-rating')).toBeNull();
  });
});

describe('listPage.linkButtonAfter', () => {
  const site = {
    addLinkButtonHtml: '<a href="{link}" class="db-link"><img src="data:image/svg+xml;base64,AA==" alt="Douban"></a>',
    listPage: { linkButtonAfter: '.db-links-container a[href*="imdb.com/title"]' },
  };

  it('图标取外链按钮模板里的，类名与尺寸照 IMDb 按钮', () => {
    currentSite = site;
    const row = rowWith('<td><span class="db-links-container"><a class="db-link" href="https://www.imdb.com/title/tt1/"><img style="width: 20px; height: 10px"></a></span></td>');
    addListLinkButton(row, '1292722');
    addListLinkButton(row, '1292722');
    const buttons = row.querySelectorAll('.douban-list-link');
    expect(buttons).toHaveLength(1);
    expect(buttons[0].className).toBe('db-link douban-list-link');
    expect(buttons[0].href).toBe('https://movie.douban.com/subject/1292722');
    const icon = buttons[0].querySelector('img');
    expect(icon.getAttribute('src')).toBe('data:image/svg+xml;base64,AA==');
    expect(icon.style.width).toBe('20px');
  });

  it('没有豆瓣条目时不加', () => {
    currentSite = site;
    const row = rowWith('<td><span class="db-links-container"><a href="https://www.imdb.com/title/tt1/"></a></span></td>');
    addListLinkButton(row, '');
    expect(row.querySelector('.douban-list-link')).toBeNull();
  });
});
