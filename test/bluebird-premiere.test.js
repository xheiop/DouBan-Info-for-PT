// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMediaInfo } from '../src/media/model';
import { bbNorm, bbReleaseText, bbRetitle, bbRetitleNode, bbTranslateText, bbTranslateTree } from '../src/sites/bluebird/text';
import { renderBluebirdPremiereDetail } from '../src/sites/bluebird/premiere-detail';

// 只替换 v2 接口这一层，检索、匹配、缓存、合并都走真实代码
vi.mock('../src/douban/api', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    fetchDoubanApi: async (path) => {
      if (path === '/subject/1441802') {
        return {
          id: '1441802',
          title: '致命魔术',
          original_title: 'The Prestige',
          year: '2006',
          subtype: 'movie',
          rating: { average: 8.9 },
          ratings_count: 300000,
        };
      }
      if (path === '/search?q=The%20Prestige') {
        return {
          subjects: [{
            id: '1441802',
            title: '致命魔术',
            original_title: 'The Prestige',
            year: '2006',
            subtype: 'movie',
          }],
        };
      }
      if (path === '/search?q=Inside%20Man') {
        return {
          subjects: [{
            id: '1441801',
            title: '局内人',
            original_title: 'Inside Man',
            year: '2006',
            subtype: 'movie',
            rating: { average: 7.7 },
          }],
        };
      }
      throw Object.assign(new Error(`404 ${path}`), { status: 404 });
    },
  };
});
let forceTmdbFallbackRating = false;
vi.mock('../src/tmdb', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    mergeTmdbInfo: async (data, imdbId, release) => {
      if (forceTmdbFallbackRating && !(data?.rating > 0)) {
        return createMediaInfo({
          ...(data || {}),
          rating: 7.4,
          ratingSource: 'tmdb',
          tmdbUrl: 'https://www.themoviedb.org/movie/388',
        });
      }
      return original.mergeTmdbInfo(data, imdbId, release);
    },
  };
});
const { addDoubanTitlesToBluebirdHome } = await import('../src/sites/bluebird/home');
const { addDoubanTitlesToBluebirdPremiereList } = await import('../src/sites/bluebird/premiere-list');

const LINKS = {
  imdbId: 'tt0454848',
  link: 'https://movie.douban.com/subject/1441801',
  titleLink: 'https://movie.douban.com/subject/1441801',
};
// 新主题详情页的最小结构：.hero 预览区 + #ds-card 卡片 + .sidec 侧栏
const premiereDetailPage = () => `
  <div id="pr-trf"></div>
  <div id="pr-main"><div class="hero">
    <h1 id="ttl">Не пойман – не вор</h1>
    <div class="facts"><dl>
      <dt>Жанр</dt><dd>триллер, детектив</dd>
      <dt>Страна</dt><dd>США</dd>
      <dt>Режиссёр</dt><dd>Спайк Ли</dd>
    </dl></div>
    <p class="hplot">原站点简介</p>
    <ul class="rings">
      <li class="im"><a class="rg"><b>7.6</b></a></li>
      <li class="kp"><a class="rg" href="https://www.kinopoisk.ru/film/1/"><b>7.1</b><circle class="ar"></circle>
        <span class="rn">Кинопоиск</span><span class="rv">1 000</span></a></li>
    </ul>
  </div></div>
  <div id="ds-card">
    <div class="fullname">Не пойман – не вор / Inside Man</div>
    <dl>
      <dt>Название</dt><dd>Не пойман – не вор</dd>
      <dt>Перевод</dt><dd>профессиональный многоголосый, одноголосый</dd>
    </dl>
    <p class="plot">原简介</p>
    <p class="dtag">原标语</p>
    <ul class="cast"><li><a><span>Дензел Вашингтон</span></a></li><li><a><span>Клайв Оуэн</span></a></li></ul>
  </div>
  <div class="sidec"><dl><dt>Размер</dt><dd>96,5 ГБ</dd></dl></div>`;
const INFO = createMediaInfo({
  doubanId: '1441801',
  title: '局内人',
  year: '2006',
  genres: ['惊悚', '犯罪'],
  countries: ['美国'],
  directors: ['斯派克·李'],
  casts: ['丹泽尔·华盛顿', '克里夫·欧文'],
  summary: '第一句。第二句。第三句。',
  rating: 7.7,
  votes: 200000,
  ratingSource: 'douban',
  tagline: '这是标语',
});

beforeEach(() => {
  vi.spyOn(window, 'fetch').mockRejectedValue(new Error('offline'));
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('BlueBird 新主题文本工具', () => {
  it('发行名取原片名段，片名替换保留斜杠后的原文', () => {
    const title = 'Не пойман – не вор / Inside Man (2006) Blu-ray UHD Remux -BLUEBIRD';
    expect(bbReleaseText(title)).toBe('Inside Man (2006) Blu-ray UHD Remux -BLUEBIRD');
    expect(bbRetitle(title, '局内人')).toBe('局内人 / Inside Man (2006) Blu-ray UHD Remux -BLUEBIRD');
    // 没有俄文前缀时保留年份及之后的技术参数
    expect(bbRetitle('Вечера на хуторе (1961) BDRip 1080p', '夜地')).toBe('夜地 (1961) BDRip 1080p');
    // 既没有斜杠也没有年份时保持原文
    expect(bbRetitle('Без года', '无年份')).toBe('Без года');
    // 写回文本节点时保留原有的首尾空白
    const span = document.createElement('span');
    span.textContent = '  Не пойман – не вор / Inside Man (2006)  ';
    bbRetitleNode(span.firstChild, '局内人');
    expect(span.textContent).toBe('  局内人 / Inside Man (2006)  ');
  });

  it('数量、大小、时间与评分人数的翻译', () => {
    expect(bbTranslateText('96,5 ГБ')).toBe('96.5\u00a0GB');
    expect(bbTranslateText('4 сида')).toBe('4 个做种');
    expect(bbTranslateText('1 файл')).toBe('1 个文件');
    expect(bbTranslateText('добавлена вчера в 10:56')).toBe('添加于昨天 10:56');
    expect(bbTranslateText('5,0 из 5, 3 голоса')).toBe('5.0 / 5，3 人评分');
    expect(bbTranslateText('новинка')).toBe('新片');
    // 逗号串逐段翻译，认不出的段保持原样
    expect(bbTranslateText('UHD Remux, 2160p, 96,5 ГБ, 1 сид')).toBe('UHD Remux, 2160p, 96.5\u00a0GB, 1 个做种');
    expect(bbNorm(' 96,5\u00a0ГБ ')).toBe('96,5 ГБ');
  });

  it('文本树翻译只改文本节点，跳过 .bb-keep', () => {
    document.body.innerHTML = '<div id="root"><span>4 сида</span><b class="bb-keep">4 сида</b></div>';
    bbTranslateTree(document.querySelector('#root'));
    expect(document.querySelector('span').textContent).toBe('4 个做种');
    expect(document.querySelector('.bb-keep').textContent).toBe('4 сида');
  });
});

describe('BlueBird 新主题详情页', () => {
  it('片名、类型、国家、导演、简介、标语、演员与评分环换成中文或豆瓣数据', async () => {
    document.body.innerHTML = premiereDetailPage();
    await renderBluebirdPremiereDetail(INFO, LINKS);
    expect(document.querySelector('#ttl').textContent).toBe('局内人');
    expect(document.querySelector('#ttl').getAttribute('title')).toBe('Не пойман – не вор');
    expect(document.querySelector('#pr-trf').getAttribute('data-title')).toBe('局内人');
    expect(document.querySelector('.fullname').textContent).toBe('局内人 / Inside Man');
    expect(document.querySelector('.facts dd').textContent).toBe('惊悚 / 犯罪');
    const facts = Array.from(document.querySelectorAll('.facts dd')).map(node => node.textContent);
    expect(facts).toEqual(['惊悚 / 犯罪', '美国', '斯派克·李']);
    // 标签按俄文原词定位后再统一翻译
    expect(Array.from(document.querySelectorAll('.facts dt')).map(node => node.textContent))
      .toEqual(['类型', '国家/地区', '导演']);
    // 简介：预览区只放前两句，详情卡片放全文
    expect(document.querySelector('.hplot').textContent).toBe('第一句。第二句。');
    expect(document.querySelector('.hplot .s2').textContent).toBe('第二句。');
    expect(document.querySelector('p.plot').textContent).toBe('第一句。第二句。第三句。');
    expect(document.querySelector('p.dtag').textContent).toBe('“这是标语”');
    expect(Array.from(document.querySelectorAll('ul.cast span')).map(node => node.textContent))
      .toEqual(['丹泽尔·华盛顿', '克里夫·欧文']);
    expect(document.querySelector('#ds-card dd').textContent).toBe('局内人');
    // 配音逐段翻译
    expect(document.querySelectorAll('#ds-card dd')[1].textContent).toBe('专业多人配音、单人配音');
    // 评分环：Кинопоиск 槽位换成豆瓣评分，另一个评分环不动
    const kp = document.querySelector('.rings li.kp');
    expect(kp.querySelector('.rn').textContent).toBe('豆瓣');
    expect(kp.querySelector('b').textContent).toBe('7.7');
    expect(kp.querySelector('a.rg').getAttribute('href')).toBe('https://movie.douban.com/subject/1441801');
    expect(kp.querySelector('.rv').textContent).toBe('200,000 人评价');
    expect(kp.querySelector('circle.ar').getAttribute('stroke-dasharray')).toBe('77 100');
    expect(document.querySelector('.rings li.im b').textContent).toBe('7.6');
    // 侧栏固定文字翻译
    expect(document.querySelector('.sidec dd').textContent).toBe('96.5\u00a0GB');
  });

  it('没有影片条目时只翻译标签与固定文字，不动站点原内容', async () => {
    document.body.innerHTML = premiereDetailPage();
    await renderBluebirdPremiereDetail(createMediaInfo(), { imdbId: '', link: '', titleLink: '' });
    expect(document.querySelector('#ttl').textContent).toBe('Не пойман – не вор');
    expect(document.querySelector('.hplot').textContent).toBe('原站点简介');
    expect(document.querySelector('.facts dd').textContent).toBe('惊悚 / 悬疑');
    expect(document.querySelector('.rings li.kp .rn').textContent).toBe('Кинопоиск');
  });
});

describe('BlueBird 新主题首页', () => {
  it('轮播标题按片长类名（bn-l/bn-m/无修饰类）全部命中并替换成中文', async () => {
    document.body.innerHTML = `
      <div class="bn"><div id="pr-bn"><div class="bn-clip">
        <div class="sl"><div class="bn-in"><div class="txt">
          <p class="bn-new"><b>Новинка</b><span>добавлена вчера в 10:56</span></p>
          <h2 class="serif" style="font-size:56px">Не пойман – не вор</h2>
          <p class="bn-sub">Inside Man, 2006</p>
          <p class="bn-tech">UHD Remux, 2160p, 96,5 ГБ, 1 сид</p>
          <div class="bn-act"><a href="details.php?id=19111" class="btn pri lg">Страница раздачи</a></div>
        </div></div></div>
      </div></div></div>
      <div id="pr-bn-up"><button data-go="0"><b>Не пойман – не вор</b></button></div>
      <div class="bn-dots"><button data-go="0" aria-label="1 из 1"></button></div>`;
    vi.spyOn(window, 'fetch').mockResolvedValue({
      ok: true,
      arrayBuffer: async () => new TextEncoder().encode(
        '<html><head><title>BlueBird :: Раздача</title></head><body>' +
        '<span class="fullname">Не пойман – не вор / Inside Man 2006 2160p UHD Blu-ray</span>' +
        '<a href="https://www.imdb.com/title/tt0454848/">IMDb</a></body></html>',
      ).buffer,
    });
    await addDoubanTitlesToBluebirdHome();
    // 没有 bn-l 的无修饰类 h2 也要命中
    expect(document.querySelector('.bn-in h2').textContent).toBe('局内人');
    expect(document.querySelector('#pr-bn-up b').textContent).toBe('局内人');
    expect(document.querySelector('.bn-dots button').getAttribute('aria-label')).toBe('显示：局内人');
    expect(document.querySelector('.bn-new span').textContent).toBe('添加于昨天 10:56');
    expect(document.querySelector('.bn-tech').textContent).toBe('UHD Remux, 2160p, 96.5\u00a0GB, 1 个做种');
  }, 15000);
});

describe('BlueBird 新主题列表页', () => {
  it('按片名检索命中时，即使 TMDB 提前兜底了评分，仍优先显示豆瓣评分', async () => {
    forceTmdbFallbackRating = true;
    document.body.innerHTML = `
      <div class="tt-r">
        <a href="details.php?id=19112&hit=1" class="ttl">Престиж / The Prestige (2006) Blu-ray UHD Remux -BLUEBIRD</a>
        <div class="rsub">
          <a href="https://www.imdb.com/title/tt0482571/" class="imdb">IMDb <b>8,5</b></a>
        </div>
        <div class="num sz"><span>96,5 ГБ</span><span class="sub">16 файлов</span></div>
      </div>`;
    await addDoubanTitlesToBluebirdPremiereList();
    forceTmdbFallbackRating = false;
    expect(document.querySelector('a.ttl').textContent).toBe('致命魔术 / The Prestige (2006) Blu-ray UHD Remux -BLUEBIRD');
    expect(document.querySelector('.bluebird-list-rating')?.textContent.trim()).toBe('豆瓣 8.9');
  }, 15000);
});
