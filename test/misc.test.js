import { describe, expect, it } from 'vitest';
import { containsChinese, hasChineseText } from '../src/core/text';
import { getLargePoster, formatAverage } from '../src/douban/api';
import { parseTitleForCompare, isSameTitle, dedupeTitleHtml } from '../src/detail/title';
import { getTrailerVideoId } from '../src/sites/ptp/trailer';
import {
  pickChineseTranslation, pickTmdbSearchHit, normalizeTmdbMovie, normalizeTmdbTv, isRetryableTmdbError,
} from '../src/tmdb';

describe('hasChineseText', () => {
  it('只有含汉字的文本算中文简介，旧缓存里的占位串不算', () => {
    expect(hasChineseText('一部电影')).toBe(true);
    expect(hasChineseText('An English overview')).toBe(false);
    expect(hasChineseText('暂无相关剧情介绍')).toBe(false);
    expect(hasChineseText('')).toBe(false);
    expect(hasChineseText(undefined)).toBe(false);
  });
});

describe('containsChinese', () => {
  it('含汉字即为中文', () => {
    expect(containsChinese('寄生虫')).toBe(true);
    expect(containsChinese('Parasite 寄生虫')).toBe(true);
    expect(containsChinese('Parasite')).toBe(false);
    expect(containsChinese('')).toBe(false);
  });
});

describe('getLargePoster / formatAverage', () => {
  it('豆瓣海报换大图并统一到 img9', () => {
    expect(getLargePoster('https://img3.doubanio.com/view/photo/s_ratio_poster/public/p1.jpg'))
      .toBe('https://img9.doubanio.com/view/photo/l_ratio_poster/public/p1.jpg');
    expect(getLargePoster('https://img1.doubanio.com/view/photo/spic/public/p2.jpg'))
      .toBe('https://img9.doubanio.com/view/photo/lpic/public/p2.jpg');
    expect(getLargePoster()).toBe('');
  });

  it('未开分的条目评分置空', () => {
    expect(formatAverage('0.0')).toBe('');
    expect(formatAverage(0)).toBe('');
    expect(formatAverage('8.5')).toBe('8.5');
  });
});

describe('片名比较', () => {
  it('parseTitleForCompare 拆出比较键与年份', () => {
    expect(parseTitleForCompare('Titanic (1997)')).toEqual({ key: 'titanic', year: '1997' });
    expect(parseTitleForCompare('The Matrix')).toEqual({ key: 'thematrix', year: '' });
  });

  it('isSameTitle：一边带年份算同一个，两边年份不同不算', () => {
    expect(isSameTitle('Titanic (1997)', 'titanic')).toBe(true);
    expect(isSameTitle('Titanic (1997)', 'Titanic (1953)')).toBe(false);
    expect(isSameTitle('Titanic', 'The Titanic')).toBe(false);
    expect(isSameTitle('', '')).toBe(false);
  });

  it('dedupeTitleHtml：重复时把站点年份补到豆瓣片名上', () => {
    const html = '<a class="douban-title-link" href="#">Titanic</a>';
    const result = dedupeTitleHtml(html, 'Titanic (1997)');
    expect(result.duplicated).toBe(true);
    expect(result.html).toBe('<a class="douban-title-link" href="#">Titanic (1997)</a>');
  });

  it('dedupeTitleHtml：不重复时原样返回', () => {
    const html = '<a class="douban-title-link" href="#">泰坦尼克号</a>';
    expect(dedupeTitleHtml(html, 'Titanic (1997)')).toEqual({ html, duplicated: false });
  });
});

describe('getTrailerVideoId', () => {
  it.each([
    ['https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0', 'dQw4w9WgXcQ'],
    ['https://www.youtube-nocookie.com/embed/abc_DEF-123', 'abc_DEF-123'],
    ['https://youtu.be/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['./trailer_files/dQw4w9WgXcQ.html', 'dQw4w9WgXcQ'],
    ['', ''],
    [null, ''],
    ['https://example.com/a', ''],
  ])('%s → %s', (src, expected) => {
    expect(getTrailerVideoId(src)).toBe(expected);
  });
});

describe('TMDB 纯函数', () => {
  it('中文翻译按 CN → HK → TW 回退', () => {
    const translations = [
      { iso_639_1: 'zh', iso_3166_1: 'TW', data: { title: '台' } },
      { iso_639_1: 'zh', iso_3166_1: 'HK', data: { title: '港' } },
      { iso_639_1: 'en', iso_3166_1: 'US', data: { title: 'en' } },
    ];
    expect(pickChineseTranslation(translations)).toEqual({ title: '港' });
    expect(pickChineseTranslation([])).toBeNull();
    expect(pickChineseTranslation(undefined)).toBeNull();
  });

  it('检索结果：拉丁片名要求完全相等，年份必须一致', () => {
    const results = [
      { id: 1, title: 'Dune Part Two', release_date: '2024-03-01' },
      { id: 2, title: 'Dune', release_date: '2021-10-22' },
    ];
    expect(pickTmdbSearchHit(results, 'Dune', '2021', true, 'movie').id).toBe(2);
    expect(pickTmdbSearchHit(results, 'Dune', '2024', true, 'movie')).toBeNull();
    // 非拉丁片名只看年份
    expect(pickTmdbSearchHit(results, '沙丘', '2024', false, 'movie').id).toBe(1);
    expect(pickTmdbSearchHit(null, 'Dune', '', true, 'movie')).toBeNull();
  });

  it('剧集比较 name / original_name', () => {
    const results = [{ id: 5, name: 'Rick and Morty', first_air_date: '2013-12-02' }];
    expect(pickTmdbSearchHit(results, 'Rick and Morty', '', true, 'tv').id).toBe(5);
  });

  it('电影详情归一化：没有中文时片名留空', () => {
    expect(normalizeTmdbMovie({
      id: 27205,
      title: 'Inception',
      overview: 'A thief...',
      release_date: '2010-07-15',
      poster_path: '/p.jpg',
      vote_average: 8.4,
      vote_count: '100',
      translations: { translations: [{ iso_639_1: 'zh', iso_3166_1: 'CN', data: { title: '盗梦空间', overview: '' } }] },
    })).toEqual({
      mediaType: 'movie',
      tmdbId: '27205',
      title: '盗梦空间',
      year: '2010',
      summary: '',
      poster: 'https://image.tmdb.org/t/p/w500/p.jpg',
      rating: 8.4,
      votes: 100,
      webUrl: 'https://www.themoviedb.org/movie/27205',
    });
  });

  it('剧集详情归一化：language=zh-CN 的顶层中文兜底', () => {
    expect(normalizeTmdbTv({ id: 1, name: '瑞克和莫蒂', first_air_date: '2013-12-02' })).toMatchObject({
      mediaType: 'tv', title: '瑞克和莫蒂', year: '2013', poster: '', rating: 0, votes: 0,
    });
  });
});

describe('isRetryableTmdbError', () => {
  it.each([
    [{ tmdbStatusCode: 7 }, false],
    [{ tmdbStatusCode: 34 }, false],
    [{ tmdbStatusCode: 25 }, true],
    [{ status: 401 }, false],
    [{ status: 404 }, false],
    [{ status: 429 }, true],
    [{ status: 503 }, true],
    [new Error('timeout'), true],
  ])('%o → %s', (error, expected) => {
    expect(isRetryableTmdbError(error)).toBe(expected);
  });
});

describe('findImdbIdIn', () => {
  it('取范围内第一个 IMDb 编号', async () => {
    const { findImdbIdIn } = await import('../src/list/dom');
    document.body.innerHTML = '<div id="a"><a href="/x">x</a><a href="https://www.imdb.com/title/tt0120338/">i</a></div>';
    expect(findImdbIdIn(document.querySelector('#a'))).toBe('tt0120338');
    expect(findImdbIdIn(null)).toBe('');
  });
});

describe('titleKey', () => {
  it('保留中日韩文字，去掉标点空格', async () => {
    const { titleKey } = await import('../src/core/text');
    expect(titleKey('泰坦尼克号: 3D')).toBe('泰坦尼克号3d');
    expect(titleKey('君の名は。')).toBe('君の名は');
    expect(titleKey('기생충')).toBe('기생충');
    expect(titleKey('The Matrix!')).toBe('thematrix');
  });

  it('日文片名重复时也能识别', () => {
    expect(isSameTitle('君の名は。 (2016)', '君の名は')).toBe(true);
  });
});
