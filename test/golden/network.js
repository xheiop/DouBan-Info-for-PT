// 快照测试的网络层：按 URL 路由 GM_xmlhttpRequest，豆瓣 API、豆瓣页面、TMDB 都走真实代码
import { DOUBAN_API } from './douban-api.js';

const POSTER = 'https://img3.doubanio.com/view/photo/s_ratio_poster/public/p457760035.jpg';
// 豆瓣条目页面（备用路径解析用）
const subjectPage = ({ title, episodes = '', summary = '', rating = '' }) => `<html><head><title>${title} (豆瓣)</title>
<script type="application/ld+json">{"name":"${title}","url":"/subject/x/","image":"${POSTER}",
"director":[{"name":"导演甲"}],"aggregateRating":{"ratingValue":"${rating}","ratingCount":"1234"}}</script></head>
<body><div id="info"><span class="pl">制片国家/地区:</span> 美国<br><span class="pl">语言:</span> 英语<br>
${episodes ? `<span class="pl">集数:</span> ${episodes}<br>` : ''}<span class="pl">又名:</span> 别名甲 / Alias<br>
<span property="v:genre">剧情</span><span property="v:runtime">100分钟</span></div>
${summary ? `<div id="link-report"><span property="v:summary">${summary}</span></div>` : ''}</body></html>`;

const SUGGEST = {
  // 只能靠搜索找到的片子（v2 /imdb 没有）
  tt9000002: [{ id: '9000002', title: '搜索才找得到', episode: '' }],
};
const SUBJECT_PAGES = {
  9000002: subjectPage({ title: '搜索才找得到', summary: '解析页面拿到的简介。', rating: '7.0' }),
};
const CARD = `<html><head><style>html,body,.wrapper{color:red}</style></head><body><div class="wrapper">
<div class="grid-col4">卡片正文</div><div class="picture-wrapper" style="background-image:url(x.jpg)"></div></div></body></html>`;
const TMDB = {
  '/find/tt0000597?external_source=imdb_id&language=zh-CN': { movie_results: [{ id: 597 }] },
  '/movie/597?language=zh-CN&append_to_response=translations,external_ids': {
    id: 597,
    title: '泰坦尼克号',
    overview: '一艘豪华客轮的处女航。',
    release_date: '1997-11-18',
    poster_path: '/p.jpg',
    vote_average: 7.9,
    vote_count: 25000,
    translations: { translations: [] },
  },
  '/find/tt9000001?external_source=imdb_id&language=zh-CN': { movie_results: [{ id: 9001 }] },
  '/movie/9001?language=zh-CN&append_to_response=translations,external_ids': {
    id: 9001,
    title: '新片',
    overview: '',
    release_date: '2026-01-01',
    poster_path: '',
    vote_average: 6.84,
    vote_count: 321,
    translations: { translations: [] },
  },
};

const route = (url) => {
  const douban = url.match(/^https:\/\/api\.douban\.com\/v2\/movie(\/.*)$/);
  if (douban) {
    const response = DOUBAN_API[decodeURIComponent(douban[1])];
    return response ? { status: 200, response: JSON.parse(JSON.stringify(response)) } : { status: 404 };
  }
  const suggest = url.match(/^https:\/\/movie\.douban\.com\/j\/subject_suggest\?q=(.*)$/);
  if (suggest) {
    return { status: 200, response: SUGGEST[decodeURIComponent(suggest[1])] || [] };
  }
  if (url.startsWith('https://www.douban.com/search')) {
    return { status: 200, response: '<html><body><div class="result-list"></div></body></html>' };
  }
  const card = url.match(/^https:\/\/movie\.douban\.com\/subject\/(\d+)\/output_card$/);
  if (card) {
    return { status: 200, response: CARD };
  }
  const page = url.match(/^https:\/\/movie\.douban\.com\/subject\/(\d+)$/);
  if (page) {
    return SUBJECT_PAGES[page[1]] ? { status: 200, response: SUBJECT_PAGES[page[1]] } : { status: 404 };
  }
  const tmdb = url.match(/^https:\/\/api\.themoviedb\.org\/3(\/[^?]*\?.*?)(?:&api_key=[^&]*)?$/);
  if (tmdb) {
    const response = TMDB[tmdb[1]];
    return response ? { status: 200, response } : { status: 404 };
  }
  return { status: 404 };
};

export const installNetwork = () => {
  GM_xmlhttpRequest.mockImplementation((options) => {
    setTimeout(() => {
      const { status, response } = route(options.url);
      options.onload({ status, statusText: String(status), response });
    }, 0);
  });
};
