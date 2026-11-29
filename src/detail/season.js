import { DOUBAN_SUGGEST_URL } from '../const';
import { numberToChinese } from '../core/text';
import { gmFetch } from '../core/http';
import { fetchDoubanApi, fetchDoubanInfoFromPage, fetchDoubanInfoById } from '../douban/api';
import { getTorrentTitle } from './page';
import { parseSeasonNumber } from '../release-name';
import { logError } from '../core/log';

const matchSeasonSubject = (subjects, chineseTitle, seasonNumber, strict = true) => {
  const cnSeason = numberToChinese(seasonNumber);
  const seasonMarkers = [
    `第${seasonNumber}季`,
    cnSeason ? `第${cnSeason}季` : '',
    `season ${seasonNumber}`,
  ].filter(Boolean);
  const nameHit = (subject) => {
    const title = subject.title || '';
    const originalTitle = subject.original_title || '';
    return title.includes(chineseTitle) || originalTitle.includes(chineseTitle);
  };
  const seasonHit = (subject) => {
    const title = (subject.title || '').toLowerCase();
    return seasonMarkers.some(marker => title.includes(marker.toLowerCase()));
  };
  const bothMatched = subjects.find(subject => nameHit(subject) && seasonHit(subject));
  if (bothMatched || strict) {
    return bothMatched;
  }
  return subjects.find(subject => nameHit(subject));
};
const getTvSeasonData = async (data) => {
  const torrentTitle = getTorrentTitle();
  const { episodes = '', chineseTitle } = data;
  if (episodes) {
    // 与列表页同一套季集解析：S03E01、Season 5 都认，片名后面跟的年份不会被当成季数
    const seasonNumber = parseSeasonNumber(torrentTitle) || 1;
    if (seasonNumber === 1) {
      return data;
    } else {
      const query = `${chineseTitle} 第${seasonNumber}季`;
      let subjects = [];
      try {
        const searchData = await fetchDoubanApi(`/search?q=${encodeURIComponent(query)}`);
        if (searchData.count > 0) {
          subjects = searchData.subjects;
        }
      } catch (error) {
        logError(error);
      }
      let subject = matchSeasonSubject(subjects, chineseTitle, seasonNumber);
      if (!subject) {
        try {
          const suggestData = await gmFetch(`${DOUBAN_SUGGEST_URL}?q=${encodeURIComponent(query)}`, {
            responseType: 'json',
          });
          if (Array.isArray(suggestData) && suggestData.length > 0) {
            subject = matchSeasonSubject(suggestData, chineseTitle, seasonNumber);
          }
        } catch (error) {
          logError(error);
        }
      }
      if (!subject) {
        subject = matchSeasonSubject(subjects, chineseTitle, seasonNumber, false);
      }
      // 匹配不到对应季时沿用第一季的数据：检索结果的第一条可能是别的剧，不能拿来凑数
      if (subject) {
        return { id: subject.id };
      }
    }
  }
};
// 剧集按种子标题匹配对应季的条目。其他季没有对应的 IMDB 条目，改用豆瓣 ID 获取详情，
// 失败时退回解析该季的豆瓣页面，都取不到时沿用第一季的数据。
// switched 表示换到了其他季，调用方要把豆瓣链接换成那一季的条目页
const resolveSeason = async (doubanData) => {
  // 缓存数据的条目 ID 存在 doubanId 字段
  const doubanId = doubanData.doubanId || doubanData.id;
  if (doubanData.episodes) {
    const seasonId = (await getTvSeasonData(doubanData))?.id;
    if (seasonId && seasonId !== doubanId) {
      const seasonData = await fetchDoubanInfoById(seasonId) || await fetchDoubanInfoFromPage(seasonId);
      if (seasonData) {
        return { doubanId: seasonId, doubanData: seasonData, switched: true };
      }
    }
  }
  return { doubanId, doubanData, switched: false };
};
export {
  matchSeasonSubject,
  getTvSeasonData,
  resolveSeason,
};
