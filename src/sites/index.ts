// 站点适配器：站点配置里的 adapter 字段选择站点专属实现，没有配置的站点走通用实现。
// 通用实现由 YAML 配置驱动（就地融合或豆瓣卡片），专属实现是整页结构都不一样的站点
import { getImdbId } from '@/detail/page';
import { resolveSeason } from '@/detail/season';
import { renderGenericDetail } from '@/detail/native';
import { getDoubanSubjectUrl } from '@/const';
import { addDoubanTitlesToList } from '@/list/generic';
import { createMediaInfo } from '@/media/model';
import { renderPtpDetail, addPtpGroupNames } from './ptp/detail';
import { replacePtpTrailer } from './ptp/trailer';
import { renderAntDetail } from './ant/detail';
import { addDoubanTitlesToAntList } from './ant/list';
import { renderTlDetail } from './tl/detail';
import { renderBluebirdDetail } from './bluebird/detail';
import { renderHdtTmdbDetail, supplementHdtRating, waitForHdtInfo } from './hdt/detail';
import { addDoubanInfoToHdtHome } from './hdt/home';
import { renderBluebirdPremiereDetail } from './bluebird/premiere-detail';
import { addDoubanTitlesToBluebirdPremiereList } from './bluebird/premiere-list';
import { addDoubanTitlesToBluebirdHome } from './bluebird/home';
import { watchListImdbScores } from './bluebird/imdb';
import type { MediaInfo } from '@/media/model';
import type { DetailLinks, SiteAdapter } from '@/types/detail';
import type { SiteConfig } from '@/types/site-config';

// 剧集换到其他季后，片名、评分、豆瓣入口都要指向那一季的豆瓣条目，
// 不能沿用入口按第一季算好的链接
const resolveSeasonDetail = async (info: MediaInfo, links: DetailLinks): Promise<{ info: MediaInfo; links: DetailLinks }> => {
  const season = await resolveSeason(info);
  if (!season.switched) {
    return { info: season.doubanData, links };
  }
  const link = getDoubanSubjectUrl(season.doubanId);
  return { info: season.doubanData, links: { link, titleLink: link } };
};

const defaultAdapter: SiteAdapter = {
  renderHome: () => {},
  renderList: addDoubanTitlesToList,
  // 剧集先按种子标题定位对应季的条目，再按配置就地融合或插入豆瓣卡片。
  // renderGenericDetail 不等待：它的异常不走「没有影片条目」的兜底
  renderDetail: async (info, { link, titleLink }) => {
    const season = await resolveSeasonDetail(info, { link, titleLink });
    renderGenericDetail(season.info, season.links);
  },
  onDetailMissing: () => {},
};

const SITE_ADAPTERS: Record<NonNullable<SiteConfig['adapter']>, Partial<SiteAdapter>> = {
  // PTP 只有电影，直接插入站点页面
  ptp: {
    renderDetail: (info, { link, titleLink }) => {
      renderPtpDetail(info, { link, titleLink });
      // 预告片处理不依赖豆瓣数据：撤掉 Synopsis 栏的播放器，菜单栏加 [Trailer] 链接
      replacePtpTrailer();
    },
    // 没有影片条目时，种子组名、预告片入口这些不依赖豆瓣数据的优化照常做
    onDetailMissing: () => {
      addPtpGroupNames();
      replacePtpTrailer();
    },
  },
  // ANT 只有电影；影片浏览页是站点专属布局：中文片名、豆瓣评分与悬浮窗数据三处就地融合
  ant: {
    renderList: addDoubanTitlesToAntList,
    renderDetail: (info, { link, titleLink }) => renderAntDetail(info, { link, titleLink }),
  },
  // TL 详情页是站点专属布局：原片名替换 + 评分栏重建，见 renderTlDetail。
  // 剧集同样先按种子标题定位对应季的条目
  tl: {
    renderDetail: async (info, { link, titleLink }) => {
      const season = await resolveSeasonDetail(info, { link, titleLink });
      renderTlDetail(season.info, season.links);
    },
  },
  // BlueBird 详情页是一格俄文描述，按行换成中文；列表页走通用实现，另外记下每行的 IMDb 分数给详情页用。
  // 剧集同样先按种子标题定位对应季的条目
  bluebird: {
    renderHome: addDoubanTitlesToBluebirdHome,
    renderList: async () => {
      watchListImdbScores();
      // 新主题（Premiere）的列表行是 .tt-r + a.ttl，结构与旧主题不同，走站点专属实现
      if (document.querySelector('.tt-r a.ttl')) {
        await addDoubanTitlesToBluebirdPremiereList();
        return;
      }
      await addDoubanTitlesToList();
    },
    renderDetail: async (info, context) => {
      const { link, titleLink } = context;
      const season = await resolveSeasonDetail(info, { link, titleLink });
      // 新主题（Premiere）详情页是 .hero 预览区 + #ds-card 卡片，结构与旧主题不同
      if (document.querySelector('#pr-main .hero')) {
        await renderBluebirdPremiereDetail(season.info, { ...context, ...season.links });
        return;
      }
      renderBluebirdDetail(season.info, season.links);
    },
    // 新主题没有影片条目时，标签与固定文字照样换成中文
    onDetailMissing: () => {
      if (document.querySelector('#pr-main .hero')) {
        renderBluebirdPremiereDetail(createMediaInfo(), { imdbId: '', link: '', titleLink: '' });
      }
    },
  },
  // HD-Torrents 新版详情页是异步加载的 #tmdbinfo 卡片；旧版 .imdbnew2 继续走通用实现
  hdt: {
    renderHome: addDoubanInfoToHdtHome,
    renderDetail: async (info, { imdbId, link, titleLink }) => {
      const season = await resolveSeasonDetail(info, { link, titleLink });
      await waitForHdtInfo();
      if (document.querySelector('#tmdbinfo table')) {
        await renderHdtTmdbDetail(season.info, { ...season.links, imdbId });
        return;
      }
      renderGenericDetail(season.info, season.links);
      await supplementHdtRating(imdbId);
    },
    // 没有影片条目时，用 OMDb 补 IMDb 评分照常做
    onDetailMissing: async () => {
      await waitForHdtInfo();
      await supplementHdtRating(getImdbId());
    },
  },
};

const getSiteAdapter = (siteInfo: SiteConfig | null): SiteAdapter => ({
  ...defaultAdapter,
  ...(siteInfo?.adapter ? SITE_ADAPTERS[siteInfo.adapter] : {}),
});

export {
  SITE_ADAPTERS,
  getSiteAdapter,
};
