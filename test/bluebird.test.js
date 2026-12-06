// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMediaInfo } from '../src/media/model';
import { renderBluebirdDetail } from '../src/sites/bluebird/detail';
import { getSiteImdbScore, watchListImdbScores } from '../src/sites/bluebird/imdb';

const IMDB = 'https://www.imdb.com/title/tt0120338/';
const LINKS = { link: 'https://movie.douban.com/subject/1292722', titleLink: 'https://movie.douban.com/subject/1292722' };
// 详情页描述格：「<b>标签</b>: 值<br>」一行一项
const detailPage = () => `<table><tr><td>
  <b>Название:</b> Титаник<br>
  <b>Оригинальное название:</b> Titanic<br>
  <b>Год выпуска</b>: 1997<br>
  <b>Жанр:</b> драма, мелодрама<br>
  <b>Режиссер:</b> Джеймс Кэмерон<br>
  <b>Страна:</b> США, Мексика<br>
  <b>В ролях:</b><div><img></div><br>Леонардо ДиКаприо, Кейт Уинслет<br>
  <b>О фильме:</b> Описание<br>
  <b>Видео:</b> 1920x1080<br>
  <a href="${IMDB}"><img src="imdb.gif"></a> <a href="https://www.kinopoisk.ru/level/1/film/2213/"><img></a>
</td></tr></table>`;
const INFO = createMediaInfo({
  doubanId: '1292722',
  title: '泰坦尼克号',
  year: '1997',
  genres: ['剧情', '爱情'],
  directors: ['詹姆斯·卡梅隆'],
  casts: ['莱昂纳多·迪卡普里奥', '凯特·温丝莱特'],
  summary: '一艘豪华客轮的处女航。',
  rating: 9.5,
  votes: 2000000,
  ratingSource: 'douban',
});
const text = () => document.querySelector('td').textContent.replace(/\s+/g, ' ');

beforeEach(() => {
  vi.spyOn(window, 'fetch').mockRejectedValue(new Error('offline'));
});

describe('BlueBird 详情页', () => {
  it('按行换成中文，豆瓣没有的项（国家）就地翻译，音视频等只改标签', async () => {
    document.body.innerHTML = detailPage();
    renderBluebirdDetail(INFO, LINKS);
    const content = text();
    expect(content).toContain('俄文标题: Титаник');
    expect(content).toContain('原始标题: Titanic');
    expect(document.querySelector('.bluebird-chinese-title').textContent).toBe('中文标题: 泰坦尼克号');
    // 冒号写在 <b> 外面的行也一样
    expect(content).toContain('年份: 1997');
    expect(content).not.toContain('::');
    expect(content).toContain('类型: 剧情, 爱情');
    expect(content).toContain('导演: 詹姆斯·卡梅隆');
    expect(content).toContain('制片国家/地区: 美国, Мексика');
    expect(content).toContain('主演: 莱昂纳多·迪卡普里奥 / 凯特·温丝莱特');
    expect(content).toContain('简介: 一艘豪华客轮的处女航。');
    expect(content).toContain('视频: 1920x1080');
    expect(document.querySelector('td div img')).toBeNull();
  });

  it('评分栏：IMDb 与豆瓣并排，有豆瓣评分时去掉 Kinopoisk', async () => {
    document.body.innerHTML = detailPage();
    renderBluebirdDetail(INFO, LINKS);
    const bar = document.querySelector('.bluebird-ratings');
    const [imdb, douban] = bar.querySelectorAll(':scope > a');
    expect(imdb.href).toBe(IMDB);
    expect(imdb.textContent).toBe('暂无评分');
    expect(douban.href).toBe(LINKS.link);
    expect(douban.textContent).toBe('9.5 / 10(2,000,000 votes)');
    expect(document.querySelector('a[href*="kinopoisk"]')).toBeNull();
  });

  it('豆瓣没有中文时保留站点原文', () => {
    document.body.innerHTML = detailPage();
    renderBluebirdDetail(createMediaInfo({ title: 'Titanic', year: '1997' }), LINKS);
    const content = text();
    expect(content).not.toContain('中文标题');
    expect(content).toContain('类型: драма, мелодрама');
    // 豆瓣没有中文主演：标签改名，站点的演员图片与名单原样留着
    expect(content).toContain('主演:');
    expect(content).toContain('Леонардо ДиКаприо');
    expect(document.querySelector('td div img')).not.toBeNull();
    expect(document.querySelector('.bluebird-ratings a:last-child').textContent).toBe('暂无评分');
    expect(document.querySelector('a[href*="kinopoisk"]')).not.toBeNull();
  });
});

describe('BlueBird 的 IMDb 分数', () => {
  it('列表页按编号记下分数，详情页直接取，不搜站内', async () => {
    document.body.innerHTML = `<a href="${IMDB}">IMDb: 7.9</a><a href="https://www.imdb.com/title/tt1/">IMDb: -</a>`;
    watchListImdbScores();
    expect(await getSiteImdbScore('tt0120338', 'Titanic')).toBe(7.9);
    expect(window.fetch).not.toHaveBeenCalled();
  });

  it('没记过时按原始片名搜站内，只认同一个编号', async () => {
    window.fetch.mockResolvedValue({
      ok: true,
      text: async () => `<a href="https://www.imdb.com/title/tt01203380/">IMDb: 5.0</a><a href="${IMDB}">IMDb: 7.9</a>`,
    });
    expect(await getSiteImdbScore('tt0120338', 'Titanic')).toBe(7.9);
    expect(window.fetch).toHaveBeenCalledWith('/browse.php?search=Titanic', { credentials: 'same-origin' });
  });

  it('搜索失败时没有分数', async () => {
    expect(await getSiteImdbScore('tt0120338', 'Titanic')).toBe(0);
  });
});
