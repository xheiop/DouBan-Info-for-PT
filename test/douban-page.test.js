import { describe, expect, it } from 'vitest';
import {
  parseDoubanSubjectPage, fetchDoubanInfoFromPage, fetchDoubanInfoByImdb, fromDoubanSubject, doubanDetailCache,
} from '../src/douban/api';

// 豆瓣条目页面的最小结构：ld+json 与 #info 栏
const subjectPage = ({ title = '泰坦尼克号 (豆瓣)', episodes = '' } = {}) => `<html><head><title>${title}</title>
<script type="application/ld+json">{"name":"泰坦尼克号","url":"/subject/1292722/","image":"https://img3.doubanio.com/view/photo/s_ratio_poster/public/p1.jpg",
"director":[{"name":"詹姆斯·卡梅隆"}],"actor":[{"name":"莱昂纳多·迪卡普里奥"},{"name":"凯特·温丝莱特"}],"datePublished":"1997-11-01","aggregateRating":{"ratingValue":"9.5","ratingCount":"2000000"}}</script></head>
<body><div id="info">
<span class="pl">制片国家/地区:</span> 美国<br>
<span class="pl">语言:</span> 英语<br>
${episodes ? `<span class="pl">集数:</span> ${episodes}<br>` : ''}
<span class="pl">又名:</span> 铁达尼号 / Titanic<br>
<span property="v:genre">剧情</span><span property="v:genre">爱情</span>
<span property="v:runtime">194分钟</span>
</div><div id="link-report"><span property="v:summary">  第一行
  第二行  </span></div></body></html>`;

const respondWith = (html) => {
  GM_xmlhttpRequest.mockImplementation((options) => options.onload({ status: 200, response: html }));
};

describe('parseDoubanSubjectPage', () => {
  it('解析电影条目', async () => {
    expect(parseDoubanSubjectPage(subjectPage())).toMatchObject({
      doubanId: '1292722',
      title: '泰坦尼克号',
      subtype: 'movie',
      directors: ['詹姆斯·卡梅隆'],
      casts: ['莱昂纳多·迪卡普里奥', '凯特·温丝莱特'],
      year: '1997',
      genres: ['剧情', '爱情'],
      countries: ['美国'],
      languages: ['英语'],
      runtime: '194分钟',
      aka: ['Titanic', '铁达尼号'],
      summary: '第一行\n第二行',
      rating: 9.5,
      votes: 2000000,
      ratingSource: 'douban',
      episodesCount: 0,
    });
  });

  it('剧集带集数', async () => {
    expect(parseDoubanSubjectPage(subjectPage({ episodes: '10' }))).toMatchObject({ episodesCount: 10, subtype: 'tv' });
  });
});

describe('fetchDoubanInfoFromPage 的缓存', () => {
  it('给了 imdbId 的电影按它缓存', async () => {
    respondWith(subjectPage());
    await fetchDoubanInfoFromPage('1292722', 'tt0120338');
    expect(doubanDetailCache.get('tt0120338')).toMatchObject({ doubanId: '1292722', title: '泰坦尼克号' });
  });

  it('剧集不缓存：每次都要按种子标题重新定位季', async () => {
    respondWith(subjectPage({ episodes: '10' }));
    const info = await fetchDoubanInfoFromPage('1', 'tt1');
    expect(info.episodesCount).toBe(10);
    expect(doubanDetailCache.get('tt1')).toBeUndefined();
  });

  it('没给 imdbId（剧集其他季）不写缓存', async () => {
    respondWith(subjectPage());
    await fetchDoubanInfoFromPage('2');
    expect(GM_listValues().filter(key => key.startsWith('ids_v2/'))).toEqual([]);
  });
});

describe('主演', () => {
  it('条目接口（列表页检索、按编号取详情）取 casts 的名字', () => {
    expect(fromDoubanSubject({ id: '1', title: '某片', casts: [{ name: '甲' }, {}, { name: '乙' }] }).casts)
      .toEqual(['甲', '乙']);
  });

  it('按 IMDb 编号取详情取 attrs.cast', async () => {
    respondWith({
      title: '泰坦尼克号',
      mobile_link: 'https://m.douban.com/movie/subject/1292722/',
      attrs: { cast: ['莱昂纳多·迪卡普里奥', '凯特·温丝莱特'], year: ['1997'] },
    });
    expect(await fetchDoubanInfoByImdb('tt0120338')).toMatchObject({
      casts: ['莱昂纳多·迪卡普里奥', '凯特·温丝莱特'],
      year: '1997',
    });
  });
});
