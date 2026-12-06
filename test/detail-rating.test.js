import { describe, expect, it } from 'vitest';
import { getDetailRating, formatThousands } from '../src/detail/rating';
import { renderPtpDetail, addPtpGroupNames } from '../src/sites/ptp/detail';
import { renderAntDetail } from '../src/sites/ant/detail';
import { renderTlDetail } from '../src/sites/tl/detail';
import { createMediaInfo } from '../src/media/model';

const DOUBAN = 'https://movie.douban.com/subject/1';
const TMDB = 'https://www.themoviedb.org/movie/2';
const doubanRated = createMediaInfo({ doubanId: '1', title: '片名', rating: 8.5, votes: 12345, ratingSource: 'douban' });
// 豆瓣有条目但没有评分，评分由 TMDB 兜底（mergeTmdbInfo 的输出）
const tmdbRated = createMediaInfo({ doubanId: '1', title: '片名', rating: 7.25, votes: 999, ratingSource: 'tmdb', tmdbUrl: TMDB });

describe('getDetailRating', () => {
  it('豆瓣有分用豆瓣', () => {
    expect(getDetailRating(doubanRated, DOUBAN)).toEqual({
      source: 'douban', label: '豆瓣', score: '8.5', votes: 12345, link: DOUBAN,
    });
  });

  it('豆瓣没分时标成 TMDB，链接指向 TMDB', () => {
    expect(getDetailRating(tmdbRated, DOUBAN)).toEqual({
      source: 'tmdb', label: 'TMDB', score: '7.3', votes: 999, link: TMDB,
    });
  });

  it('关掉 TMDB 兜底、或都没有评分时返回 null', () => {
    expect(getDetailRating(tmdbRated, DOUBAN, { tmdbFallback: false })).toBeNull();
    expect(getDetailRating(createMediaInfo({ rating: 0 }), DOUBAN)).toBeNull();
    expect(getDetailRating(createMediaInfo({ rating: 7, ratingSource: 'tmdb' }), DOUBAN)).toBeNull();
    expect(getDetailRating(null, DOUBAN)).toBeNull();
  });
});

describe('formatThousands', () => {
  it.each([[12345, '12,345'], ['2000000', '2,000,000'], ['1,234', '1,234'], [0, '0'], ['', ''], [undefined, '']])(
    '%s → %s', (input, expected) => expect(formatThousands(input)).toBe(expected),
  );
});

describe('PTP 详情页', () => {
  const render = (data, links) => {
    document.body.innerHTML = `<h2 class="page__title">Title (2020)</h2>
      <div class="main-column"><div><table id="movie-ratings-table"><tr><td>IMDb</td></tr></table></div>
      <div id="movieinfo"></div></div>`;
    renderPtpDetail(data, links);
  };

  it('豆瓣评分带豆瓣图标与链接', () => {
    render(doubanRated, { link: DOUBAN });
    const icon = document.querySelector('#movie-ratings-table a.rating');
    expect(icon.getAttribute('href')).toBe(DOUBAN);
    expect(icon.querySelector('img').getAttribute('title')).toBe('Douban');
    expect(document.querySelector('#movie-ratings-table span.rating').textContent).toBe('8.5');
  });

  it('TMDB 兜底的评分标成 TMDB', () => {
    render(tmdbRated, { link: DOUBAN });
    const icon = document.querySelector('#movie-ratings-table a.rating');
    expect(icon.getAttribute('href')).toBe(TMDB);
    expect(icon.querySelector('img').getAttribute('title')).toBe('TMDB');
    expect(document.querySelector('#movie-ratings-table span.rating').textContent).toBe('7.3');
  });

  it('片名链接到片名数据的来源', () => {
    render({ ...doubanRated, titleSource: 'tmdb' }, { link: DOUBAN, titleLink: TMDB });
    expect(document.querySelector('.page__title a').getAttribute('href')).toBe(TMDB);
  });

  it('上传者填写的组名按文本插入', () => {
    document.body.innerHTML = `<table id="torrent-table"><tr>
      <td><a class="torrent-info-link">1080p / x264</a></td></tr></table>`;
    document.querySelector('#torrent-table tr').setAttribute('data-releasegroup', '<img src=x onerror=1>');
    addPtpGroupNames();
    expect(document.querySelectorAll('img[src="x"]')).toHaveLength(0);
    expect(document.querySelector('.torrent-info-link span').textContent).toBe('<img src=x onerror=1>');
  });
});

describe('ANT 详情页', () => {
  const render = (data) => {
    document.body.innerHTML = `<div class="header"><h2>Title</h2></div><div class="main_column">
      <div class="box box_details"></div>
      <div class="box torrent_ratings"><div class="body"><table><tr><td>TMDb</td></tr></table></div></div></div>`;
    renderAntDetail(data, { link: DOUBAN });
  };

  it('豆瓣评分', () => {
    render(doubanRated);
    expect(document.querySelector('#doubanrating').textContent).toBe('8.5');
    expect(document.querySelector('#doubanratingvotecount').textContent).toBe('12,345');
  });

  it('站点自带 TMDb 评分，豆瓣没分时不再用 TMDB 冒充豆瓣', () => {
    render(tmdbRated);
    expect(document.querySelector('#doubanrating')).toBeNull();
  });
});

describe('TL 详情页', () => {
  const render = (data) => {
    document.body.innerHTML = `<div class="torrent-info-details"><h3>Title</h3></div>
      <div class="imdb-info"><a href="https://www.imdb.com/title/tt1/"><img></a><span id="tenBaseRating">6.0</span></div>`;
    renderTlDetail(data, { link: DOUBAN });
  };

  it('豆瓣评分', () => {
    render(doubanRated);
    const link = document.querySelector('.imdb-info a[title^="豆瓣评分"]');
    expect(link.getAttribute('href')).toBe(DOUBAN);
    expect(link.getAttribute('title')).toBe('豆瓣评分 12,345人评价');
  });

  it('TMDB 兜底的评分标成 TMDB', () => {
    render(tmdbRated);
    expect(document.querySelector('.imdb-info a[title^="豆瓣"]')).toBeNull();
    const link = document.querySelector('.imdb-info a[title^="TMDB评分"]');
    expect(link.getAttribute('href')).toBe(TMDB);
    expect(link.querySelector('img').getAttribute('alt')).toBe('TMDB');
  });
});
