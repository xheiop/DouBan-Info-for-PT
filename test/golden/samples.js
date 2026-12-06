// 快照测试共用的影片数据。重构数据模型时只改这里的构造方式，快照（输出的 DOM）不应变化
import { normalizeMediaInfo } from '../../src/media/model';

export const SAMPLE_LINKS = {
  link: 'https://movie.douban.com/subject/1292722',
  titleLink: 'https://movie.douban.com/subject/1292722',
};

// 豆瓣有条目、有评分
export const SAMPLE_INFO = normalizeMediaInfo({
  id: '1292722',
  chineseTitle: '泰坦尼克号',
  summary: '1912年4月10日，号称“世界工业史上的奇迹”的豪华客轮泰坦尼克号开始了自己的处女航。',
  director: '詹姆斯·卡梅隆',
  genre: '剧情 / 爱情 / 灾难',
  region: '美国 / 墨西哥',
  language: '英语 / 意大利语',
  runtime: '194分钟',
  aka: '铁达尼号 / Titanic',
  average: '9.5',
  votes: 2000000,
  poster: 'https://img9.doubanio.com/view/photo/l_ratio_poster/public/p457760035.jpg',
  episodes: '',
});

// 豆瓣没有条目，整份数据由 TMDB 兜底（mergeTmdbInfo(null, imdbId) 的输出）
export const TMDB_ONLY_INFO = normalizeMediaInfo({
  chineseTitle: '泰坦尼克号',
  summary: '一艘豪华客轮的处女航。',
  poster: 'https://image.tmdb.org/t/p/w500/p.jpg',
  rating: 7.9,
  votes: 25000,
  ratingSource: 'tmdb',
  tmdbUrl: 'https://www.themoviedb.org/movie/597',
  titleSource: 'tmdb',
  tmdbId: '597',
  mediaType: 'movie',
});
