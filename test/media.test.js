import { describe, expect, it, vi } from 'vitest';
import { createMediaInfo, normalizeMediaInfo, isSeries, formatRating, joinList } from '../src/media/model';

const SEARCH = {
  '/search?q=黑袍纠察队 第4季': {
    subjects: [
      { id: '1', title: '黑袍纠察队 第一季', original_title: 'The Boys', subtype: 'tv', year: '2019' },
      { id: '4', title: '黑袍纠察队 第四季', original_title: 'The Boys', subtype: 'tv', year: '2024' },
    ],
  },
  '/search?q=大战消费者 第9季': {
    subjects: [{ id: '99', title: '乐高忍者 第九季', original_title: 'Ninjago', subtype: 'tv', year: '2018' }],
  },
};
vi.mock('../src/douban/api', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchDoubanApi: async (path) => {
    const response = SEARCH[decodeURIComponent(path)];
    if (!response) {
      throw Object.assign(new Error('404'), { status: 404 });
    }
    return response;
  },
}));
const { findSeasonSubject } = await import('../src/list/data');

describe('normalizeMediaInfo', () => {
  it('详情页旧缓存', () => {
    expect(normalizeMediaInfo({
      doubanId: '1292722',
      chineseTitle: '泰坦尼克号',
      average: '9.5',
      votes: '2000000',
      director: ['詹姆斯·卡梅隆'],
      genre: '剧情 / 爱情',
      region: '美国 / 墨西哥',
      language: '英语',
      aka: '铁达尼号 / Titanic',
      runtime: '194分钟',
      link: 'https://movie.douban.com/subject/1292722',
      episodes: '',
    })).toEqual(createMediaInfo({
      doubanId: '1292722',
      title: '泰坦尼克号',
      rating: 9.5,
      votes: 2000000,
      ratingSource: 'douban',
      directors: ['詹姆斯·卡梅隆'],
      genres: ['剧情', '爱情'],
      countries: ['美国', '墨西哥'],
      languages: ['英语'],
      aka: ['铁达尼号', 'Titanic'],
      runtime: '194分钟',
    }));
  });

  it('详情页旧缓存：API 路径的导演是拼好的文本，编号在 id，剧集集数是文本', () => {
    expect(normalizeMediaInfo({ id: '7', chineseTitle: '某剧', director: '甲 / 乙', episodes: '10', average: '' }))
      .toMatchObject({ doubanId: '7', directors: ['甲', '乙'], episodesCount: 10, subtype: 'tv', rating: 0, ratingSource: '' });
  });

  it('主演：拼好的文本或数组都整理成数组', () => {
    expect(normalizeMediaInfo({ cast: '甲 / 乙' }).casts).toEqual(['甲', '乙']);
    expect(normalizeMediaInfo({ casts: ['丙'] }).casts).toEqual(['丙']);
    expect(normalizeMediaInfo({}).casts).toEqual([]);
  });

  it('列表页旧缓存', () => {
    expect(normalizeMediaInfo({
      id: '1',
      title: '寄生虫',
      originalTitle: '기생충',
      year: '2019',
      subtype: 'movie',
      poster: 'l.jpg',
      posterRaw: 's.jpg',
      rating: 8.8,
      genres: ['剧情'],
    })).toMatchObject({ doubanId: '1', title: '寄生虫', posterFallback: 's.jpg', rating: 8.8, ratingSource: 'douban' });
  });

  it('TMDB 兜底的评分保留来源', () => {
    expect(normalizeMediaInfo({ chineseTitle: '片名', average: '', rating: 7, ratingSource: 'tmdb' }))
      .toMatchObject({ rating: 7, ratingSource: 'tmdb' });
  });

  it('统一结构原样通过', () => {
    const info = createMediaInfo({ doubanId: '1', title: 'x', genres: ['a'], rating: 8, ratingSource: 'douban' });
    expect(normalizeMediaInfo(info)).toEqual(info);
  });

  it('空值', () => {
    expect(normalizeMediaInfo(null)).toBeNull();
    expect(normalizeMediaInfo('x')).toBeNull();
  });
});

describe('展示辅助', () => {
  it('isSeries / formatRating / joinList', () => {
    expect(isSeries(createMediaInfo({ subtype: 'tv' }))).toBe(true);
    expect(isSeries(createMediaInfo({ episodesCount: 8 }))).toBe(true);
    expect(isSeries(createMediaInfo({ subtype: 'movie' }))).toBe(false);
    expect(formatRating(9)).toBe('9.0');
    expect(formatRating(0)).toBe('');
    expect(joinList(['剧情', '爱情'])).toBe('剧情 / 爱情');
  });
});

describe('findSeasonSubject', () => {
  const release = { name: 'The Boys', season: 4 };

  it('中文名带着第一季后缀时去掉后缀再查，定位到第四季', async () => {
    const subject = createMediaInfo({ doubanId: '1', title: '黑袍纠察队 第一季', originalTitle: 'The Boys', subtype: 'tv' });
    expect((await findSeasonSubject(subject, release)).doubanId).toBe('4');
  });

  it('已经是要找的季时不查', async () => {
    const subject = createMediaInfo({ doubanId: '4', title: '黑袍纠察队 第四季', originalTitle: 'The Boys' });
    expect(await findSeasonSubject(subject, release)).toBe(subject);
  });

  it('标题不带季标记：列表页不查，详情页（searchUnmarked）查', async () => {
    const subject = createMediaInfo({ doubanId: '1', title: '黑袍纠察队', originalTitle: 'The Boys', subtype: 'tv' });
    expect(await findSeasonSubject(subject, release)).toBe(subject);
    expect((await findSeasonSubject(subject, release, { searchUnmarked: true })).doubanId).toBe('4');
  });

  it('检索混回来的别家剧集不认', async () => {
    const subject = createMediaInfo({ doubanId: '8', title: '大战消费者 第八季', originalTitle: 'Dragons Den', subtype: 'tv' });
    expect(await findSeasonSubject(subject, { name: 'Dragons Den', season: 9 })).toBe(subject);
  });

  it('第一季或没有季数时原样返回', async () => {
    const subject = createMediaInfo({ doubanId: '1', title: '黑袍纠察队 第一季' });
    expect(await findSeasonSubject(subject, { name: 'The Boys', season: 1 })).toBe(subject);
    expect(await findSeasonSubject(subject, null)).toBe(subject);
  });
});
