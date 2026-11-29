import { describe, expect, it } from 'vitest';
import { normalizeTitle } from '../src/core/text';
import { pickListSubject, isSameListSubject } from '../src/list/match';
import { matchSeasonSubject } from '../src/detail/season';

const subject = (fields) => ({ subtype: 'movie', year: '', originalTitle: '', ...fields });

describe('normalizeTitle', () => {
  it('小写、去变音符号、去非字母数字', () => {
    expect(normalizeTitle('Léon: The Professional!')).toBe('leontheprofessional');
    expect(normalizeTitle('寄生虫')).toBe('');
    expect(normalizeTitle(null)).toBe('');
  });
});

describe('pickListSubject：电影', () => {
  it('空结果返回 null', () => {
    expect(pickListSubject([], { name: 'X' })).toBeNull();
  });

  it('英文片名 + 年份都对上优先', () => {
    const subjects = [
      subject({ id: '1', title: '寄生虫 (旧)', originalTitle: 'Parasite', year: '1982' }),
      subject({ id: '2', title: '寄生虫', originalTitle: 'Parasite', year: '2019' }),
    ];
    expect(pickListSubject(subjects, { name: 'Parasite', year: '2019' }).id).toBe('2');
  });

  it('包含关系不算命中：Attack on Titan 不配 Shorts', () => {
    const subjects = [
      subject({ id: '1', title: '短片', originalTitle: "Kane Pixels' Attack on Titan Shorts", year: '2023' }),
    ];
    expect(pickListSubject(subjects, { name: 'Attack on Titan', year: '2024' })).toBeUndefined();
  });

  it('原始片名非拉丁文字时靠年份兜底', () => {
    const subjects = [subject({ id: '7', title: '寄生虫', originalTitle: '기생충', year: '2019' })];
    expect(pickListSubject(subjects, { name: 'Parasite', year: '2019' }).id).toBe('7');
  });

  it('同年份但英文原名互不包含时不兜底', () => {
    const subjects = [subject({ id: '9', title: '圣诞节我们做了什么', originalTitle: 'What We Did at Christmas', year: '2026' })];
    expect(pickListSubject(subjects, { name: 'What If Christmas', year: '2026' })).toBeUndefined();
  });

  it('AKA 别名精确命中，年份对不上也认', () => {
    const subjects = [subject({ id: '3', title: '每个人', originalTitle: 'Enhver', year: '2023' })];
    const release = { name: 'Enhver AKA Everyman', queries: ['Enhver', 'Everyman'], year: '2024' };
    expect(pickListSubject(subjects, release).id).toBe('3');
  });

  it('电影不挑剧集条目（有更合适的电影时）', () => {
    const subjects = [
      subject({ id: 'tv', subtype: 'tv', title: '沙丘', originalTitle: 'Dune', year: '2000' }),
      subject({ id: 'mv', title: '沙丘', originalTitle: 'Dune', year: '2021' }),
    ];
    expect(pickListSubject(subjects, { name: 'Dune', year: '2021' }).id).toBe('mv');
  });

  it('短片名精确匹配：Up', () => {
    const subjects = [subject({ id: 'up', title: '飞屋环游记', originalTitle: 'Up', year: '2009' })];
    expect(pickListSubject(subjects, { name: 'Up', year: '2009' }).id).toBe('up');
  });

  it('fuzzy 模式：优先同年份，否则取第一个', () => {
    const subjects = [subject({ id: 'a', year: '2001' }), subject({ id: 'b', year: '2002' })];
    expect(pickListSubject(subjects, { name: 'x', year: '2002' }, true).id).toBe('b');
    expect(pickListSubject(subjects, { name: 'x', year: '1999' }, true).id).toBe('a');
  });
});

describe('pickListSubject：剧集', () => {
  const tv = (fields) => subject({ subtype: 'tv', ...fields });

  it('按「第N季」+ 英文片名定位', () => {
    const subjects = [
      tv({ id: 's1', title: '瑞克和莫蒂 第一季', originalTitle: 'Rick and Morty', year: '2013' }),
      tv({ id: 's3', title: '瑞克和莫蒂 第三季', originalTitle: 'Rick and Morty', year: '2017' }),
    ];
    expect(pickListSubject(subjects, { name: 'Rick and Morty', season: 3 }).id).toBe('s3');
  });

  it('数字季标记同样认', () => {
    const subjects = [tv({ id: 's2', title: '中央情报局 第2季', originalTitle: 'CIA' })];
    expect(pickListSubject(subjects, { name: 'CIA', season: 2 }).id).toBe('s2');
  });

  it('番剧原名是日文，带季标记的条目只有一条时认它', () => {
    const subjects = [
      tv({ id: 'g4', title: '银魂 第四季 烙阳决战篇', originalTitle: '銀魂' }),
      tv({ id: 'ova', title: '银魂 OVA', originalTitle: '銀魂' }),
    ];
    expect(pickListSubject(subjects, { name: 'Gintama', season: 4 }).id).toBe('g4');
  });

  it('同名电影不当剧集用；唯一的剧集条目原名是中文时认它', () => {
    const subjects = [
      subject({ id: 'movie', title: '妄想代理人', originalTitle: 'Paranoia Agent', year: '2011' }),
      tv({ id: 'show', title: '妄想代理人', originalTitle: '妄想代理人', year: '2004' }),
    ];
    expect(pickListSubject(subjects, { name: 'Paranoia Agent', season: 1 }).id).toBe('show');
  });

  it('原名是拉丁文字却无关的剧集不要：Road Wars', () => {
    const subjects = [tv({ id: 'x', title: '战争之路', originalTitle: 'War Road', year: '1989' })];
    expect(pickListSubject(subjects, { name: 'Road Wars', season: 1 })).toBeNull();
  });
});

describe('matchSeasonSubject', () => {
  const subjects = [
    { id: '1', title: '瑞克和莫蒂 第一季' },
    { id: '2', title: '瑞克和莫蒂 第二季' },
    { id: '9', title: '别的剧 第二季' },
  ];

  it('片名与季数都对上', () => {
    expect(matchSeasonSubject(subjects, '瑞克和莫蒂', 2).id).toBe('2');
  });

  it('严格模式下季数对不上返回 undefined，宽松模式退回片名命中', () => {
    expect(matchSeasonSubject(subjects, '瑞克和莫蒂', 5)).toBeUndefined();
    expect(matchSeasonSubject(subjects, '瑞克和莫蒂', 5, false).id).toBe('1');
  });

  it('认 season N 英文标记', () => {
    expect(matchSeasonSubject([{ id: 'e', title: 'Rick and Morty Season 4', original_title: '' }], 'Rick and Morty', 4).id)
      .toBe('e');
  });
});

describe('isSameListSubject', () => {
  it('中文片名去掉季数后相同', () => {
    expect(isSameListSubject({ title: '大战消费者 第八季' }, { title: '大战消费者 第9季' })).toBe(true);
  });

  it('原始片名归一化后相同', () => {
    expect(isSameListSubject({ title: 'A', originalTitle: 'Rick & Morty' }, { title: 'B', originalTitle: 'rick morty' }))
      .toBe(true);
  });

  it('别家剧集不算：乐高忍者', () => {
    expect(isSameListSubject(
      { title: '乐高忍者 第九季', originalTitle: 'Ninjago' },
      { title: '大战消费者 第八季', originalTitle: 'Dragons Den' },
    )).toBe(false);
  });

  it('空条目不算', () => {
    expect(isSameListSubject({}, {})).toBe(false);
  });
});
