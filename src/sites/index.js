// 站点适配器：站点配置里的 adapter 字段选择站点专属实现，没有配置的站点走通用实现。
// 通用实现由 YAML 配置驱动（就地融合或豆瓣卡片），专属实现是整页结构都不一样的站点
import { resolveSeason } from '../detail/season';
import { renderDoubanInfo } from '../detail/native';
import { addDoubanTitlesToList } from '../list/generic';
import { addToPtpPage, addPtpGroupNames } from './ptp/detail';
import { replacePtpTrailer } from './ptp/trailer';
import { addToANTPage } from './ant/detail';
import { addDoubanTitlesToAntList } from './ant/list';
import { addToTlPage } from './tl/detail';

const defaultAdapter = {
  renderList: addDoubanTitlesToList,
  // 剧集先按种子标题定位对应季的条目，再按配置就地融合或插入豆瓣卡片。
  // renderDoubanInfo 不等待：它的异常不走「没有影片条目」的兜底
  renderDetail: async (info, { imdbId, link, titleLink }) => {
    const season = await resolveSeason(info);
    renderDoubanInfo(season.doubanData, season.doubanId, imdbId, link, titleLink);
  },
  onDetailMissing: () => {},
};

const SITE_ADAPTERS = {
  // PTP 只有电影，直接插入站点页面
  ptp: {
    renderDetail: (info, { link, titleLink }) => {
      addToPtpPage(info, { link, titleLink });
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
    renderDetail: (info, { link, titleLink }) => addToANTPage(info, { link, titleLink }),
  },
  // TL 详情页是站点专属布局：原片名替换 + 评分栏重建，见 addToTlPage。
  // 剧集同样先按种子标题定位对应季的条目
  tl: {
    renderDetail: async (info, { link, titleLink }) => {
      const season = await resolveSeason(info);
      addToTlPage(season.doubanData, { link, titleLink });
    },
  },
};

const getSiteAdapter = (siteInfo) => ({
  ...defaultAdapter,
  ...(SITE_ADAPTERS[siteInfo?.adapter] || {}),
});

export {
  SITE_ADAPTERS,
  getSiteAdapter,
};
