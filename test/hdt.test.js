// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createMediaInfo } from '../src/media/model';
import { renderHdtTmdbDetail } from '../src/sites/hdt/detail';

vi.mock('../src/douban/api', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    fetchDoubanApi: async (path) => {
      if (path === '/imdb/tt31378509') {
        return { id: 'https://api.douban.com/movie/35681234' };
      }
      if (path === '/subject/35681234') {
        return {
          id: '35681234',
          title: '沙丘3',
          original_title: 'Dune: Part Three',
          year: '2026',
          subtype: 'movie',
          summary: '保罗·厄崔迪统治帝国近二十年后，面临旧盟友归来与新的威胁。',
          rating: { average: 8.6 },
          ratings_count: 54321,
        };
      }
      throw Object.assign(new Error(`404 ${path}`), { status: 404 });
    },
  };
});
const { addDoubanInfoToHdtHome } = await import('../src/sites/hdt/home');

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

describe('HD-Torrents 首页 Watchlist 悬浮窗', () => {
  it('原片名右侧追加中文片名，TMDB 评分替换为 IMDB，下方增加 DouBan，简介替换为中文', async () => {
    GM_setValue('omdb_api_key', 'k');
    GM_xmlhttpRequest.mockImplementation((options) => options.onload({
      status: 200,
      response: { Response: 'True', imdbID: 'tt31378509', imdbRating: '8.2', imdbVotes: '12,345' },
    }));
    document.body.innerHTML = `
      <div id="lt-pane-watch">
        <div class="single-item lt-w wl-tip">
          <div class="wl-popc">
            <img src="31378509.jpg" alt="">
            <div class="wl-popi">
              <b>Dune: Part Three (2026)</b>
              <span class="wl-kind">Movie</span>
              <div><i>Release date</i>15 Dec 2026</div>
              <div><i>Genre</i>Science Fiction, Adventure</div>
              <div><i>TMDB rating</i>★ 7.2 / 10</div>
              <div><i>Runtime</i>151 min</div>
              <p>Nearly two decades after he seized control of the Imperium.</p>
            </div>
          </div>
          <a href="https://www.imdb.com/title/tt31378509/"><img src="31378509.jpg" alt=""></a>
        </div>
      </div>`;
    await addDoubanInfoToHdtHome();
    const popi = document.querySelector('.wl-popi');
    expect(popi.querySelector(':scope > b').textContent).toBe('Dune: Part Three (2026)');
    const zhTitle = popi.querySelector('.douban-hdt-wl-title');
    expect(zhTitle.textContent).toBe('沙丘3');
    expect(zhTitle.previousElementSibling.tagName).toBe('B');
    expect(zhTitle.style.color).toBe('rgb(153, 153, 153)');
    const rows = Array.from(popi.querySelectorAll(':scope > div')).map(div => div.textContent);
    expect(rows).toContain('IMDB8.2/10 (12,345 votes)');
    expect(rows).toContain('DouBan8.6/10 (54,321 votes)');
    expect(rows.some(text => text.includes('TMDB rating'))).toBe(false);
    expect(popi.querySelector(':scope > p').textContent).toBe('保罗·厄崔迪统治帝国近二十年后，面临旧盟友归来与新的威胁。');
    expect(popi.querySelector(':scope > p').getAttribute('title')).toBe('Nearly two decades after he seized control of the Imperium.');
  }, 15000);
});
