import { DOUBAN_API_URL, DOUBAN_SEARCH_API, DOUBAN_SUGGEST_API, DOUBAN_SUBJECT_URL } from '../const';
import { isChinese } from '../core/text';
import { gmFetch } from '../core/http';
import { createStore } from '../core/storage';
import $ from 'jquery';

// 详情页的豆瓣数据按 IMDb 编号缓存 30 天（读取与过期判断在 index.js 的 getCachedInfo）
const DOUBAN_DETAIL_CACHE_EXPIRE_TIME = 30 * 24 * 60 * 60 * 1000;
const doubanDetailCache = createStore('ids_v2', DOUBAN_DETAIL_CACHE_EXPIRE_TIME);
const getDoubanId = async (imdbId) => {
  try {
    const url = DOUBAN_SEARCH_API.replace('{query}', imdbId);
    const res = await gmFetch(url, {
      responseType: 'json',
    });
    if (res && res.length > 0 && res[0].id) {
      const { id, title, episode } = res[0];
      return {
        id,
        season: episode,
        title,
      };
    }
  } catch (error) {
    console.log(error);
  }
};
const getDoubanIdByIMDB = async (imdbId) => {
  try {
    const url = DOUBAN_SUGGEST_API.replace('{query}', imdbId);
    const options = {
      cookie: '',
      anonymous: false,
      responseType: undefined,
    };
    const data = await gmFetch(url, options);
    const doc = new DOMParser().parseFromString(data, 'text/html');
    const linkDom = doc.querySelector('.result-list .result h3 a');
    if (!linkDom) {
      throw new Error('豆瓣ID获取失败');
    } else {
      const { href, textContent } = linkDom;
      const season = textContent?.match(/第(.+?)季/)?.[1] ?? '';
      const doubanId = decodeURIComponent(href).match(/subject\/(\d+)/)?.[1] ?? '';
      return ({
        id: doubanId,
        season,
        title: textContent || '',
      });
    }
  } catch (error) {
    throw new Error(error.message);
  }
};
// const getTvSeasonData = (data) => {
//   const torrentTitle = getTorrentTitle();
//   return new Promise((resolve, reject) => {
//     const { season = '', title } = data;
//     if (season) {
//       const seasonNumber = torrentTitle.match(/S(?!eason)\s*?0?(\d+)\.?(EP?\d+)?/i)?.[1] ?? 1;
//       if (parseInt(seasonNumber) === 1) {
//         resolve(data);
//       } else {
//         const query = title.replace(/第.+?季/, `第${seasonNumber}季`);
//         getDoubanId(query).then(data => {
//           resolve(data);
//         });
//       }
//     }
//   });
// };
// 豆瓣 v2 API 统一用 POST 携带 apikey
const fetchDoubanApi = (path) => {
  return gmFetch(`${DOUBAN_API_URL}${path}`, {
    data: encodeURI('apikey=0ab215a8b1977939201640fa14c66bab'),
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
};
// 海报换成大图
const getLargePoster = (url = '') => {
  return url.replace(/s(_ratio_poster|pic)/g, 'l$1').replace(/img\d/, 'img9');
};
// 未开分的条目返回 0 或 0.0，置空避免显示 0 分
const formatAverage = (average) => {
  return parseFloat(average) ? average : '';
};
// 解析豆瓣条目页面。给了 imdbId 才按它缓存：剧集其他季的条目没有对应的 IMDb 编号，
// 按第一季的编号缓存会让之后打开这部剧的任何一季都显示成这一季。
// 剧集同样不缓存（与 API 路径一致），每次都要按种子标题重新定位季
const getDoubanInfo = async (doubanId, imdbId = '') => {
  try {
    const url = DOUBAN_SUBJECT_URL.replace('{doubanId}', doubanId);
    const data = await gmFetch(url, {
      responseType: 'text',
    });
    if (data) {
      const doubanInfo = await formatDoubanInfo(data);
      if (imdbId && !doubanInfo.episodes) {
        doubanDetailCache.set(imdbId, {
          doubanId,
          updateTime: Date.now(),
          ...doubanInfo,
        });
      }
      return doubanInfo;
    } else {
      console.log('豆瓣数据获取失败');
    }
  } catch (error) {
    console.log(error);
  }
};
// 从条目接口取中文名，去掉季数后缀（如「瑞克和莫蒂 第一季」），
// getTvSeasonData 会在中文名后拼接季数搜索其他季
const getSubjectTitle = async (doubanId) => {
  try {
    const { title = '' } = await fetchDoubanApi(`/subject/${doubanId}`);
    return isChinese(title) ? title.replace(/\s*第.+?季$/, '') : '';
  } catch (error) {
    console.log(error);
    return '';
  }
};
const getDoubanInfoByIMDB = async (imdbId) => {
  try {
    const doubanData = await fetchDoubanApi(`/imdb/${imdbId}`);
    const { title = '', attrs = {}, image = '', summary = '', rating = {}, alt_title: altTitle, mobile_link: mobileLink } = doubanData;
    if (!mobileLink) {
      throw new Error('豆瓣API未返回条目');
    }
    const subjectLink = mobileLink.replace('m.douban.com/movie', 'movie.douban.com').replace(/\/$/, '');
    const doubanId = subjectLink.match(/subject\/(\d+)/)?.[1] ?? '';
    let chineseTitle = title;
    if (!isChinese(title) && !title.match(/^\d+$/)) {
      // 部分条目（如 Rick and Morty）alt_title 为空，再从条目接口取中文名
      chineseTitle = altTitle
        ? altTitle.split('/')[0].trim()
        : await getSubjectTitle(doubanId) || title;
    }
    const doubanInfo = {
      director: attrs.director?.join(' / '),
      runtime: attrs.movie_duration?.join(' / '),
      language: attrs.language?.join(' / '),
      genre: attrs.movie_type?.join(' / ') ?? '',
      aka: altTitle || '',
      region: attrs.country?.join(' / '),
      link: subjectLink,
      poster: getLargePoster(image),
      summary,
      chineseTitle,
      votes: rating.numRaters ?? 0,
      average: formatAverage(rating.average),
      id: doubanId,
      episodes: attrs.episodes?.join(' / ') ?? '',
    };
    // no need to save series info
    if (!attrs.episodes) {
      doubanDetailCache.set(imdbId, {
        doubanId,
        updateTime: Date.now(),
        ...doubanInfo,
      });
    }
    return doubanInfo;
  } catch (error) {
    console.log(error);
  }
};
// 按豆瓣 ID 通过 API 获取详情，用于剧集的其他季（没有对应的 IMDB 条目）。
// 该接口不返回语言和片长，只有 PTP、ANT 用到这两项，它们只有电影不会走到这里
const getDoubanInfoBySubject = async (doubanId) => {
  try {
    const doubanData = await fetchDoubanApi(`/subject/${doubanId}`);
    if (!doubanData?.id) {
      throw new Error('豆瓣API未返回条目');
    }
    const {
      title = '', aka = [], images = {}, summary = '', rating = {}, ratings_count: votes,
      genres = [], countries = [], directors = [],
    } = doubanData;
    return {
      director: directors.map(item => item.name).join(' / '),
      runtime: '',
      language: '',
      genre: genres.join(' / '),
      aka: aka.join(' / '),
      region: countries.join(' / '),
      link: `https://movie.douban.com/subject/${doubanData.id}`,
      poster: getLargePoster(images.large),
      summary,
      chineseTitle: title,
      votes: votes ?? 0,
      average: formatAverage(rating.average),
      id: doubanData.id,
    };
  } catch (error) {
    console.log(error);
  }
};
// 豆瓣API未命中时的备用方案：先通过豆瓣搜索拿到ID，再解析条目页面获取详情
const getDoubanInfoFallback = async (imdbId) => {
  let subject = await getDoubanId(imdbId);
  if (!subject?.id) {
    subject = await getDoubanIdByIMDB(imdbId).catch(error => console.log(error));
  }
  if (!subject?.id) {
    return;
  }
  const doubanInfo = await getDoubanInfo(subject.id, imdbId);
  return doubanInfo && { ...doubanInfo, id: subject.id };
};
/* const getAwardInfo = async (doubanLink) => {
  const awardsPage = await gmFetch(`${doubanLink}/awards/`, {
    responseType: 'text',
  });
  const awardsDoc = new DOMParser().parseFromString(awardsPage, 'text/html');
  const awards = $('#content > div > div.article', awardsDoc).html()
    ?.replace(/[ \n]/g, '')
    ?.replace(/<\/li><li>/g, '</li> <li>')
    ?.replace(/<\/a><span/g, '</a> <span')
    ?.replace(/<(div|ul)[^>]*>/g, '\n')
    ?.replace(/<[^>]+>/g, '')
    ?.replace(/&nbsp;/g, ' ')
    ?.replace(/ +\n/g, '\n')
    ?.trim();
  return awards?.replace(/\n/g, '<br>') ?? '';
}; */
const formatDoubanInfo = async (domString) => {
  const dom = new DOMParser().parseFromString(domString, 'text/html');
  const chineseTitle = $('title', dom).text().replace('(豆瓣)', '').trim();
  const ldJson = $('head > script[type="application/ld+json"]', dom).html();
  // 豆瓣风控时会跳到 sec.douban.com 的「载入中」验证页，页面里没有条目数据
  if (!ldJson) {
    throw new Error('豆瓣条目页面解析失败，可能触发了豆瓣安全验证');
  }
  const jsonData = JSON.parse(ldJson.replace(/(\r\n|\n|\r|\t)/gm, ''));
  // #info 栏是「<span class="pl">语言:</span> 英语<br>」这种标签加裸文本的结构，
  // 取文本里含 label 的标签之后紧跟的那段文本
  const textAfterLabel = (label) => {
    const labelNode = Array.from(dom.querySelectorAll('#info span.pl'))
      .find(node => node.textContent.includes(label));
    return labelNode?.nextSibling?.nodeValue?.trim() ?? '';
  };
  const rating = jsonData.aggregateRating ? jsonData.aggregateRating.ratingValue : 0;
  const votes = jsonData.aggregateRating ? jsonData.aggregateRating.ratingCount : 0;
  const director = jsonData.director ? jsonData.director : [];
  const poster = getLargePoster(jsonData.image);
  const link = `https://movie.douban.com${jsonData.url}`;
  const introductionDom = $('#link-report > span.all.hidden,#link-report-intra > [property="v:summary"], #link-report > [property="v:summary"]', dom);
  const summary = (
    introductionDom.length > 0 ? introductionDom.text() : '暂无相关剧情介绍'
  ).split('\n').map(a => a.trim()).filter(a => a.length > 0).join('\n'); // 处理简介缩进
  const genre = $('#info span[property="v:genre"]', dom).map(function () { // 类别
    return $(this).text().trim();
  }).toArray(); // 类别
  const language = textAfterLabel('语言');
  const region = textAfterLabel('制片国家/地区');
  // 剧集取单集片长，电影取片长
  const runtime = textAfterLabel('单集片长') || $('#info span[property="v:runtime"]', dom).text().trim();
  // 剧集才有「集数」一栏，与 API 路径的 episodes 字段含义一致，用来判断要不要按种子标题换季
  const episodes = textAfterLabel('集数');
  // 又名按首字（母）排序
  const aka = textAfterLabel('又名').split(' / ').map(item => item.trim()).filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
  return {
    director: director.map(item => item.name),
    runtime,
    language,
    genre: genre.join(' / '),
    aka: aka.join(' / '),
    region,
    link,
    poster,
    summary,
    chineseTitle,
    votes,
    average: rating,
    episodes,
  };
};
export {
  doubanDetailCache,
  DOUBAN_DETAIL_CACHE_EXPIRE_TIME,
  fetchDoubanApi,
  getLargePoster,
  formatAverage,
  formatDoubanInfo,
  getDoubanInfo,
  getDoubanInfoByIMDB,
  getDoubanInfoBySubject,
  getDoubanInfoFallback,
};
