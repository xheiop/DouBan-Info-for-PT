// 快照测试用的豆瓣 v2 接口响应，按请求路径（解码后）查表；查不到的路径按 404 处理
const POSTER = 'https://img3.doubanio.com/view/photo/s_ratio_poster/public/p457760035.jpg';
const BOYS_POSTER = 'https://img1.doubanio.com/view/photo/s_ratio_poster/public/p2900000000.jpg';

const titanicSearchItem = {
  id: '1292722',
  title: '泰坦尼克号',
  original_title: 'Titanic',
  year: '1997',
  subtype: 'movie',
  images: { small: POSTER, medium: POSTER, large: POSTER },
};
const titanicSubject = {
  id: '1292722',
  title: '泰坦尼克号',
  original_title: 'Titanic',
  year: '1997',
  subtype: 'movie',
  images: { large: POSTER },
  summary: '1912年4月10日，号称“世界工业史上的奇迹”的豪华客轮泰坦尼克号开始了自己的处女航。',
  genres: ['剧情', '爱情', '灾难'],
  countries: ['美国', '墨西哥'],
  rating: { average: 9.5 },
  ratings_count: 2000000,
  episodes_count: '',
};
const boysSeason = (number, chinese, id) => ({
  id,
  title: `黑袍纠察队 第${chinese}季`,
  original_title: 'The Boys',
  year: String(2018 + number),
  subtype: 'tv',
  images: { large: BOYS_POSTER },
});

export const DOUBAN_API = {
  '/search?q=Titanic': { count: 1, subjects: [titanicSearchItem] },
  '/subject/1292722': titanicSubject,
  // 真实的 /imdb 接口同时带 id（列表页用）与 mobile_link、attrs（详情页用）
  '/imdb/tt0120338': {
    id: 'https://api.douban.com/movie/1292722',
    title: 'Titanic',
    alt_title: '泰坦尼克号 / 铁达尼号',
    image: POSTER,
    summary: '1912年4月10日，号称“世界工业史上的奇迹”的豪华客轮泰坦尼克号开始了自己的处女航。',
    mobile_link: 'https://m.douban.com/movie/subject/1292722/',
    rating: { average: '9.5', numRaters: 2000000 },
    attrs: {
      director: ['詹姆斯·卡梅隆 James Cameron'],
      movie_duration: ['194分钟'],
      language: ['英语', '意大利语'],
      movie_type: ['剧情', '爱情', '灾难'],
      country: ['美国', '墨西哥'],
    },
  },
  '/imdb/tt1190634': {
    id: 'https://api.douban.com/movie/30163509',
    title: 'The Boys',
    alt_title: '黑袍纠察队 第一季 / 黑袍纠察队',
    image: BOYS_POSTER,
    summary: '超级英雄被大公司包装成明星。',
    mobile_link: 'https://m.douban.com/movie/subject/30163509/',
    rating: { average: '8.9', numRaters: 300000 },
    attrs: {
      director: ['Dan Trachtenberg'],
      movie_duration: ['60分钟'],
      language: ['英语'],
      movie_type: ['剧情', '动作'],
      country: ['美国'],
      episodes: ['8'],
    },
  },
  // 豆瓣有条目、还没开分
  '/imdb/tt9000001': {
    id: 'https://api.douban.com/movie/9000001',
    title: '新片',
    alt_title: '',
    image: '',
    summary: '一部还没开分的新片。',
    mobile_link: 'https://m.douban.com/movie/subject/9000001/',
    rating: { average: '0.0', numRaters: 0 },
    attrs: { movie_type: ['剧情'], country: ['中国大陆'] },
  },
  // 现有代码拿未去季数后缀的中文名拼检索词，实际发出的是这个
  '/search?q=黑袍纠察队 第一季 第4季': {
    count: 2,
    subjects: [boysSeason(1, '一', '30163509'), boysSeason(4, '四', '35643765')],
  },
  '/search?q=黑袍纠察队 第4季': {
    count: 2,
    subjects: [boysSeason(1, '一', '30163509'), boysSeason(4, '四', '35643765')],
  },
  '/search?q=The Boys': {
    count: 2,
    subjects: [boysSeason(1, '一', '30163509'), boysSeason(4, '四', '35643765')],
  },
  '/subject/35643765': {
    id: '35643765',
    title: '黑袍纠察队 第四季',
    original_title: 'The Boys',
    year: '2024',
    subtype: 'tv',
    summary: '超级英雄与纠察队的对决进入第四季。',
    genres: ['剧情', '动作'],
    countries: ['美国'],
    rating: { average: 8.1 },
    ratings_count: 50000,
    episodes_count: '8',
  },
  '/search?q=Totally Unknown Film': { count: 0, subjects: [] },
};
