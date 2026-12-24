import { beforeEach, describe, expect, it, vi } from 'vitest';

// 站点配置按用例切换
let currentSite = null;
vi.mock('../src/const', async (importOriginal) => ({
  ...(await importOriginal()),
  get CURRENT_SITE_INFO () {
    return currentSite;
  },
}));
const { prepareImdbRating, supplementImdbRating } = await import('../src/detail/imdb-rating');

const IMDB_ID = 'tt0120338';
const omdbReturns = (body) => {
  GM_xmlhttpRequest.mockImplementation((options) => options.onload({ status: 200, response: body }));
};
const FOUND = { Response: 'True', imdbID: IMDB_ID, imdbRating: '7.9', imdbVotes: '1,234' };
const setup = (site, html) => {
  currentSite = site;
  document.body.innerHTML = html;
};

beforeEach(() => {
  GM_setValue('omdb_api_key', 'k');
});

describe('thTable（HDB）', () => {
  const site = { renameRatingLabel: 'IMDB Rating', imdbRating: { layout: 'thTable', target: '#imdbinfo tr' } };
  const page = (value) => `<table id="imdbinfo"><tr><th>Rating</th><td>${value}</td></tr></table>`;

  it('标签改名不依赖 OMDb', () => {
    GM_deleteValue('omdb_api_key');
    setup(site, page('7.9 (1,234 votes)'));
    prepareImdbRating();
    expect(document.querySelector('th').textContent).toBe('IMDB Rating');
  });

  it('缺人数时补在 td 末尾', async () => {
    omdbReturns(FOUND);
    setup(site, page('7.9'));
    await supplementImdbRating(IMDB_ID);
    expect(document.querySelector('td').textContent).toBe('7.9 (1,234 votes)');
    expect(document.querySelector('.omdb-imdb-supplement').href).toBe(`https://www.imdb.com/title/${IMDB_ID}/`);
  });

  it('分数与人数都有时不请求', async () => {
    setup(site, page('7.9 (1,234 votes)'));
    await supplementImdbRating(IMDB_ID);
    expect(GM_xmlhttpRequest).not.toHaveBeenCalled();
  });
});

describe('labelTable（iTS、HDS）', () => {
  const site = { renameRatingLabel: 'IMDB Rating:', imdbRating: { layout: 'labelTable', target: '#imdb tr', mergeVotesRow: true } };
  const page = (value, votes = '') => `<table id="imdb">
    <tr><td><b>Rating:</b></td><td><span class="star"></span>${value}</td></tr>
    ${votes ? `<tr><td><b>Votes:</b></td><td>${votes}</td></tr>` : ''}
    <tr><td><b>DouBan Rating:</b></td><td>9.5/10</td></tr></table>`;

  it('人数并进评分行、隐藏原行，保留星星；分数人数齐了不请求', async () => {
    setup(site, page('7.9', '12,345'));
    await supplementImdbRating(IMDB_ID);
    const rows = document.querySelectorAll('tr');
    expect(rows[0].textContent).toBe('IMDB Rating:7.9/10（12345 votes）');
    expect(rows[0].querySelector('.star')).not.toBeNull();
    expect(rows[1].style.display).toBe('none');
    expect(rows[2].textContent).toBe('DouBan Rating:9.5/10');
    expect(GM_xmlhttpRequest).not.toHaveBeenCalled();
  });

  it('站点没有分数时由 OMDb 补', async () => {
    omdbReturns(FOUND);
    setup(site, page(''));
    await supplementImdbRating(IMDB_ID);
    expect(document.querySelector('tr').textContent).toBe('IMDB Rating:7.9/10（1234 votes）');
  });

  it('都没有时写「暂无评分」', async () => {
    GM_deleteValue('omdb_api_key');
    setup(site, page(''));
    await supplementImdbRating(IMDB_ID);
    expect(document.querySelector('tr').textContent).toBe('IMDB Rating:暂无评分');
  });

  it('站点 Rating 来源是 TMDB 时，用 OMDb 替换为 IMDB: 并去掉 , TMDB', async () => {
    omdbReturns(FOUND);
    setup(site, page('<span>★★★★★★★</span><span>★★★</span> 7/10 (4341 votes, TMDB)'));
    await supplementImdbRating(IMDB_ID);
    const row = document.querySelector('tr');
    expect(row.querySelector('td').textContent).toBe('IMDB:');
    expect(row.querySelectorAll('td')[1].textContent).toBe('7.9/10 (1,234 votes)');
    expect(row.textContent).not.toContain('★');
    expect(row.textContent).not.toContain('TMDB');
  });

  it('站点 Rating 来源是 TMDB 但没配 OMDb Key 时保留原内容', async () => {
    GM_deleteValue('omdb_api_key');
    setup(site, page('7/10 (4341 votes, TMDB)'));
    prepareImdbRating();
    await supplementImdbRating(IMDB_ID);
    expect(document.querySelector('td').textContent).toBe('Rating:');
    expect(document.querySelectorAll('td')[1].textContent).toBe('7/10 (4341 votes, TMDB)');
  });

  it('站点 Rating 来源是 TMDB、OMDb 没有分数时标签不改成 IMDb', async () => {
    omdbReturns({ Response: 'False', Error: 'Error getting data.' });
    setup(site, page('7/10 (4341 votes, TMDB)'));
    prepareImdbRating();
    await supplementImdbRating(IMDB_ID);
    expect(document.querySelector('td').textContent).toBe('Rating:');
    expect(document.querySelectorAll('td')[1].textContent).toBe('7/10 (4341 votes, TMDB)');
  });
});

describe('badge（BHD）', () => {
  const site = { imdbRating: { layout: 'badge', target: '.badge-meta[title="IMDb Rating"] a' } };

  it('没有分数时追加', async () => {
    omdbReturns(FOUND);
    setup(site, '<span class="badge-meta" title="IMDb Rating"><a><i></i></a></span>');
    await supplementImdbRating(IMDB_ID);
    expect(document.querySelector('a').textContent).toBe(' 7.90');
  });

  it('有分数时不请求', async () => {
    setup(site, '<span class="badge-meta" title="IMDb Rating"><a><i></i> 7.9</a></span>');
    await supplementImdbRating(IMDB_ID);
    expect(GM_xmlhttpRequest).not.toHaveBeenCalled();
  });
});

describe('strongAfterLink（HDF）', () => {
  const site = { imdbRating: { layout: 'strongAfterLink', target: '.torrent_description a[href*="imdb.com/title"]' } };

  it('只写 IMDb 链接与下一个链接之间的 strong，不碰豆瓣那格', async () => {
    omdbReturns(FOUND);
    setup(site, `<div class="torrent_description"><a href="https://www.imdb.com/title/${IMDB_ID}/">IMDb</a> : /10 |
      <a href="https://movie.douban.com/subject/1">豆瓣</a> : <strong>9.5</strong>/10</div>`);
    await supplementImdbRating(IMDB_ID);
    expect(GM_xmlhttpRequest).not.toHaveBeenCalled();
    expect(document.querySelector('strong').textContent).toBe('9.5');
  });

  it('空的 strong 填上分数', async () => {
    omdbReturns(FOUND);
    setup(site, `<div class="torrent_description"><a href="https://www.imdb.com/title/${IMDB_ID}/">IMDb</a> : <strong></strong>/10</div>`);
    await supplementImdbRating(IMDB_ID);
    expect(document.querySelector('strong').textContent).toBe('7.9');
  });
});

describe('其他', () => {
  it('none 不请求', async () => {
    setup({ imdbRating: { layout: 'none' } }, `<a href="https://www.imdb.com/title/${IMDB_ID}/">IMDb</a>`);
    await supplementImdbRating(IMDB_ID);
    expect(GM_xmlhttpRequest).not.toHaveBeenCalled();
  });

  it('不配置时：图标与数值分两格的表格，补在数值格', async () => {
    omdbReturns(FOUND);
    setup({}, `<table><tr><td><a href="https://www.imdb.com/title/${IMDB_ID}/"><img></a></td><td><span class="rating">7.9</span> / 10</td></tr></table>`);
    await supplementImdbRating(IMDB_ID);
    expect(document.querySelectorAll('td')[1].textContent).toBe('7.9 / 10 (1,234 votes)');
  });

  it('不配置时：PTP 占位符「- / 10 (awaiting 5 votes)」直接替换为分数与人数', async () => {
    omdbReturns(FOUND);
    setup({}, `<table><tr><td><a href="https://www.imdb.com/title/${IMDB_ID}/"><img></a></td><td><span class="rating">-</span> <span class="mid">/</span> <span class="outof"> 10</span><br>(awaiting 5 votes)</td></tr></table>`);
    await supplementImdbRating(IMDB_ID);
    const cell = document.querySelectorAll('td')[1];
    expect(cell.querySelector('.rating').textContent).toBe('7.9');
    expect(cell.textContent).toBe('7.9 /  10(1,234 votes)');
    expect(cell.querySelector('.omdb-imdb-supplement')).toBeNull();
  });

  it('不配置时：链接旁边只有链接，分数人数都补', async () => {
    omdbReturns(FOUND);
    setup({}, `<div><a href="https://www.imdb.com/title/${IMDB_ID}/">IMDb</a></div>`);
    await supplementImdbRating(IMDB_ID);
    expect(document.querySelector('.omdb-imdb-supplement').textContent).toBe('IMDb 7.9 / 10 (1,234 votes)');
  });
});
