import { DOUBAN_SUGGEST_API_URL } from '../const';
import { numberToChinese } from '../core/text';
import { gmFetch } from '../core/http';
import { fetchDoubanApi } from '../douban/api';
import { getTorrentTitle } from './page';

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
    const seasonNumber = torrentTitle.match(/S(?!eason)\s*?0?(\d+)\.?(EP?\d+)?/i)?.[1] ?? 1;
    if (parseInt(seasonNumber) === 1) {
      return data;
    } else {
      const query = `${chineseTitle} 第${seasonNumber}季`;
      let subjects = [];
      try {
        const searchData = await fetchDoubanApi(`/search?q=${query}`);
        if (searchData.count > 0) {
          subjects = searchData.subjects;
        }
      } catch (error) {
        console.log(error);
      }
      let subject = matchSeasonSubject(subjects, chineseTitle, seasonNumber);
      if (!subject) {
        try {
          const suggestData = await gmFetch(`${DOUBAN_SUGGEST_API_URL}?q=${encodeURIComponent(query)}`, {
            responseType: 'json',
          });
          if (Array.isArray(suggestData) && suggestData.length > 0) {
            subject = matchSeasonSubject(suggestData, chineseTitle, seasonNumber);
          }
        } catch (error) {
          console.log(error);
        }
      }
      if (!subject) {
        subject = matchSeasonSubject(subjects, chineseTitle, seasonNumber, false);
      }
      if (subject) {
        return { id: subject.id };
      }
      if (subjects.length > 0) {
        return { id: subjects[0].id };
      }
    }
  }
};
export {
  matchSeasonSubject,
  getTvSeasonData,
};
