// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createMediaInfo } from '../src/media/model';
import { renderHdtTmdbDetail } from '../src/sites/hdt/detail';

const tmdbPage = () => `
  <div id="tmdbinfo">
    <table><tbody><tr>
      <td><img src="poster.jpg" alt="Poster"></td>
      <td>
        <div style="font-size:15px;font-weight:bold;margin-bottom:2px">Runner (2026)</div>
        <table><tbody>
          <tr><td><b>Rating:</b></td><td><span>★★★★★★★★</span><span>★★</span> 8.1/10 (930 votes, TMDB)</td></tr>
          <tr><td><b>Plot:</b></td><td>A former soldier is thrown into a brutal race against time.</td></tr>
          <tr><td><b>Links:</b></td><td><a href="https://www.imdb.com/title/tt31349844/">IMDb</a> · <a href="https://www.themoviedb.org/movie/1377237">TMDB</a></td></tr>
        </tbody></table>
      </td>
    </tr></tbody></table>
  </div>`;

describe('HD-Torrents 新版详情页（#tmdbinfo）', () => {
  it('追加中文片名、豆瓣评分行与 Links 豆瓣链接，替换 Plot 并保留英文 tooltip', async () => {
    document.body.innerHTML = tmdbPage();
    await renderHdtTmdbDetail(
      createMediaInfo({
        doubanId: '36806351',
        title: '送货员',
        summary: '一名前士兵被迫卷入残酷的生死竞速。',
        rating: 7.4,
        votes: 12345,
        ratingSource: 'douban',
      }),
      { link: 'https://movie.douban.com/subject/36806351', titleLink: 'https://movie.douban.com/subject/36806351' },
    );
    expect(document.querySelector('.douban-hdt-title')?.textContent).toBe('送货员');
    const ratingRow = document.querySelector('tr.douban-hdt-rating');
    expect(ratingRow).not.toBeNull();
    expect(ratingRow.textContent).toContain('豆瓣:');
    expect(ratingRow.textContent).toContain('7.4/10 (12,345 votes)');
    expect(ratingRow.previousElementSibling.textContent).toContain('8.1/10 (930 votes, TMDB)');
    const plotCell = Array.from(document.querySelectorAll('#tmdbinfo tr'))
      .find(row => row.querySelector('td')?.textContent === 'Plot:')
      ?.querySelector('td + td');
    expect(plotCell.textContent).toBe('一名前士兵被迫卷入残酷的生死竞速。');
    expect(plotCell.getAttribute('title')).toBe('A former soldier is thrown into a brutal race against time.');
    expect(document.querySelector('.douban-hdt-link')?.getAttribute('href')).toBe('https://movie.douban.com/subject/36806351');
  });

  it('配了 OMDb Key 时将 Rating 行（TMDB）替换为 IMDB: 分数与人数并去掉 , TMDB', async () => {
    GM_setValue('omdb_api_key', 'k');
    GM_xmlhttpRequest.mockImplementation((options) => options.onload({
      status: 200,
      response: { Response: 'True', imdbID: 'tt31349844', imdbRating: '6.9', imdbVotes: '4,367' },
    }));
    document.body.innerHTML = tmdbPage();
    await renderHdtTmdbDetail(
      createMediaInfo({ title: '送货员', summary: '简介' }),
      { link: '', titleLink: '', imdbId: 'tt31349844' },
    );
    const ratingRow = Array.from(document.querySelectorAll('#tmdbinfo tr'))
      .find(row => row.querySelector('td')?.textContent === 'IMDB:');
    expect(ratingRow).not.toBeNull();
    expect(ratingRow.textContent).toContain('6.9/10 (4,367 votes)');
    expect(ratingRow.textContent).not.toContain('TMDB');
  });

  it('仅有 TMDB 数据时不重复插评分行也不伪造豆瓣链接', async () => {
    document.body.innerHTML = tmdbPage();
    await renderHdtTmdbDetail(
      createMediaInfo({
        title: '送货员',
        summary: '一名前士兵被迫卷入残酷的生死竞速。',
        rating: 8.1,
        votes: 930,
        ratingSource: 'tmdb',
        tmdbUrl: 'https://www.themoviedb.org/movie/1377237',
      }),
      { link: 'https://www.themoviedb.org/movie/1377237', titleLink: 'https://www.themoviedb.org/movie/1377237' },
    );
    expect(document.querySelector('.douban-hdt-title')?.textContent).toBe('送货员');
    expect(document.querySelector('tr.douban-hdt-rating')).toBeNull();
    expect(document.querySelector('.douban-hdt-link')).toBeNull();
  });

  it('无中文数据时保留站点原文', async () => {
    document.body.innerHTML = tmdbPage();
    await renderHdtTmdbDetail(createMediaInfo({ title: 'Runner' }), { link: '', titleLink: '' });
    expect(document.querySelector('.douban-hdt-title')).toBeNull();
    expect(document.querySelector('tr.douban-hdt-rating')).toBeNull();
    const plotCell = Array.from(document.querySelectorAll('#tmdbinfo tr'))
      .find(row => row.querySelector('td')?.textContent === 'Plot:')
      ?.querySelector('td + td');
    expect(plotCell.textContent).toBe('A former soldier is thrown into a brutal race against time.');
  });
});
