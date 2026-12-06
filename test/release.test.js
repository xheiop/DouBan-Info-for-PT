import { describe, expect, it } from 'vitest';
import { numberToChinese, stripSeasonSuffix } from '../src/core/text';
import { parseReleaseTitle, parseSeasonNumber, formatListTitle } from '../src/release-name';
import { isSpecialSubject } from '../src/list/match';

describe('numberToChinese', () => {
  it.each([
    [1, '一'], [9, '九'], [10, '十'], [11, '十一'], [19, '十九'],
    [20, '二十'], [21, '二十一'], [99, '九十九'], [100, '100'], [101, '101'],
    ['3', '三'],
  ])('%s → %s', (input, expected) => {
    expect(numberToChinese(input)).toBe(expected);
  });

  it.each([0, -1, '', 'abc', undefined])('无效输入 %s 返回空串', (input) => {
    expect(numberToChinese(input)).toBe('');
  });
});

describe('stripSeasonSuffix', () => {
  it.each([
    ['瑞克和莫蒂 第一季', '瑞克和莫蒂'],
    ['银魂 第四季 烙阳决战篇', '银魂'],
    ['中央情报局 第2季', '中央情报局'],
    ['寄生虫', '寄生虫'],
    ['', ''],
    [undefined, ''],
  ])('%s → %s', (input, expected) => {
    expect(stripSeasonSuffix(input)).toBe(expected);
  });
});

describe('isSpecialSubject', () => {
  it('特典、OVA 等不是正片季', () => {
    expect(isSpecialSubject({ title: '进击的巨人 OVA' })).toBe(true);
    expect(isSpecialSubject({ title: '某剧 特别篇' })).toBe(true);
    expect(isSpecialSubject({ title: '进击的巨人 第二季' })).toBe(false);
    expect(isSpecialSubject({})).toBe(false);
  });
});

describe('parseReleaseTitle', () => {
  it('电影：片名到年份为止', () => {
    expect(parseReleaseTitle('Masters of the Universe 2026 BluRay 1080p DTS-HD MA 5.1 x264-GRP')).toEqual({
      name: 'Masters of the Universe', queries: ['Masters of the Universe'], year: '2026', season: 0, episode: 0,
    });
  });

  it('点号分隔的发行名', () => {
    expect(parseReleaseTitle('The.Matrix.1999.2160p.UHD.BluRay.REMUX.HDR.HEVC-FGT')).toMatchObject({
      name: 'The Matrix', year: '1999', season: 0,
    });
  });

  it('单集：片名截止到季集标记', () => {
    expect(parseReleaseTitle('CIA 2026 S02E04 Black Tie Optional 1080p AMZN WEB-DL')).toMatchObject({
      name: 'CIA', year: '2026', season: 2, episode: 4,
    });
  });

  it('整季', () => {
    expect(parseReleaseTitle('Paranoia Agent S01 1080i BluRay REMUX AVC')).toMatchObject({
      name: 'Paranoia Agent', year: '', season: 1, episode: 0,
    });
  });

  it('Season N 写法', () => {
    expect(parseReleaseTitle('Rick and Morty Season 3 1080p WEB-DL')).toMatchObject({
      name: 'Rick and Morty', season: 3,
    });
  });

  it('片名里的数字不当年份：Blade Runner 2049', () => {
    expect(parseReleaseTitle('Blade Runner 2049 2017 1080p BluRay x264')).toMatchObject({
      name: 'Blade Runner 2049', year: '2017',
    });
  });

  it('纯数字片名不当年份：1923', () => {
    expect(parseReleaseTitle('1923 S01 1080p WEB-DL')).toMatchObject({ name: '1923', year: '', season: 1 });
  });

  it('括号里的年份', () => {
    expect(parseReleaseTitle('Titanic (1997) 1080p BluRay')).toMatchObject({ name: 'Titanic', year: '1997' });
  });

  it('H.264 这类带点的编码名不拆开', () => {
    expect(parseReleaseTitle('Dune.Part.Two.2024.1080p.WEB-DL.H.264-GRP')).toMatchObject({
      name: 'Dune Part Two', year: '2024',
    });
  });

  it('AKA 别名分段检索', () => {
    expect(parseReleaseTitle('A Cat in the Brain AKA Un gatto nel cervello 1990 1080p BluRay')).toMatchObject({
      name: 'A Cat in the Brain AKA Un gatto nel cervello',
      queries: ['A Cat in the Brain', 'Un gatto nel cervello'],
      year: '1990',
    });
  });

  it('「英文 / 中文」拆开检索，两边都是拉丁文字时不拆', () => {
    expect(parseReleaseTitle('Hero / 英雄 2002 1080p BluRay').queries).toEqual(['Hero', '英雄']);
    expect(parseReleaseTitle('Léon / The Professional 1994 1080p BluRay').queries)
      .toEqual(['Léon / The Professional']);
  });

  it('剥掉不可见的方向控制符', () => {
    expect(parseReleaseTitle('‎Titanic 1997 1080p BluRay')).toMatchObject({ name: 'Titanic', year: '1997' });
  });

  it.each(['', null, undefined, '   ', '1080p BluRay'])('解析不出片名时返回 null：%s', (input) => {
    expect(parseReleaseTitle(input)).toBeNull();
  });
});

describe('formatListTitle', () => {
  const movie = { title: '宇宙巨人：希曼崛起', year: '2026' };
  const show = { title: '妄想代理人 第一季', year: '2004' };

  it('电影带年份', () => {
    expect(formatListTitle(movie, { year: '2026' })).toBe('宇宙巨人：希曼崛起 (2026)');
  });

  it('资源没有年份时用条目年份；ANT 用方括号', () => {
    expect(formatListTitle(movie, {})).toBe('宇宙巨人：希曼崛起 (2026)');
    expect(formatListTitle(movie, { year: '2026' }, 0, true)).toBe('宇宙巨人：希曼崛起 [2026]');
  });

  it('单集', () => {
    expect(formatListTitle({ title: '中央情报局 第二季' }, { season: 2, episode: 4, year: '2026' }))
      .toBe('中央情报局 第二季 第4集 (2026)');
  });

  it('整季带总集数', () => {
    expect(formatListTitle(show, { season: 1 }, 13)).toBe('妄想代理人 第一季 全13集 (2004)');
  });

  it('整季不知道集数', () => {
    expect(formatListTitle(show, { season: 1 })).toBe('妄想代理人 第一季 (2004)');
  });

  it('没有年份', () => {
    expect(formatListTitle({ title: '寄生虫' }, {})).toBe('寄生虫');
  });
});

describe('parseSeasonNumber', () => {
  it.each([
    ['Ghosts 2021 S03E01 1080p WEB-DL', 3],
    ['The Boys 2019 S04 2160p AMZN WEB-DL', 4],
    ['Fargo Season 5 1080p', 5],
    ['Rick.and.Morty.S07E01.1080p', 7],
    ['Lost S02 1080p BluRay DTS 5.1', 2],
    ['S01', 1],
    ['Titanic 1997 1080p BluRay', 0],
    ['', 0],
  ])('%s → %s', (title, season) => {
    expect(parseSeasonNumber(title)).toBe(season);
  });
});
