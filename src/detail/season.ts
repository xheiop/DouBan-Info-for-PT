// 剧集详情页按种子标题定位对应季的条目。IMDb 编号只对应整部剧（豆瓣上是第一季），
// 其他季没有对应的 IMDb 条目，只能按「中文片名 第N季」检索。
// 匹配规则与列表页共用（list/data.ts 的 findSeasonSubject）
import { parseReleaseTitle, parseSeasonNumber } from '../release-name';
import { fetchDoubanInfoById, fetchDoubanInfoFromPage } from '../douban/api';
import { findSeasonSubject } from '../list/data';
import { isSeries } from '../media/model';
import { getTorrentTitle } from './page';
import type { MediaInfo } from '../media/model';
import type { ReleaseInfo } from '../release-name';

export interface SeasonResolution {
  doubanId: string;
  doubanData: MediaInfo;
  // 换到了其他季：调用方要把豆瓣链接换成那一季的条目页
  switched: boolean;
}

// 换到其他季时，详情先走 API，失败时退回解析该季的豆瓣页面，都取不到时沿用第一季的数据。
// switched 表示换到了其他季，调用方要把豆瓣链接换成那一季的条目页
const resolveSeason = async (info: MediaInfo): Promise<SeasonResolution> => {
  const unchanged = { doubanId: info.doubanId, doubanData: info, switched: false };
  if (!isSeries(info)) {
    return unchanged;
  }
  const torrentTitle = getTorrentTitle();
  // 片名用于核对检索结果是不是同一部剧：发行名解析不出来时用豆瓣条目的原名
  const parsed: ReleaseInfo = parseReleaseTitle(torrentTitle) || {};
  const release: ReleaseInfo = {
    ...parsed,
    name: parsed.name || info.originalTitle || '',
    season: parseSeasonNumber(torrentTitle) || 1,
  };
  const subject = await findSeasonSubject(info, release, { searchUnmarked: true });
  if (!subject?.doubanId || subject.doubanId === info.doubanId) {
    return unchanged;
  }
  const seasonData = await fetchDoubanInfoById(subject.doubanId) || await fetchDoubanInfoFromPage(subject.doubanId);
  return seasonData
    ? { doubanId: subject.doubanId, doubanData: seasonData, switched: true }
    : unchanged;
};

export {
  resolveSeason,
};
