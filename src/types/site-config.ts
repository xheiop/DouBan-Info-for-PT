// 站点配置（src/config/*.yaml）的结构。构建时 scripts/site-config.ts 按同一份字段表校验，
// 字段表与这里的类型对不上时类型检查直接报错，两边不会各改各的。
// 选择器字段都是 jQuery 选择器（支持 :contains、:first），模板字段里的 {name} 是占位符

// IMDb 链接的选择器：一个选择器，或按页面类型给多个，取第一个在页面上找得到的
export interface ImdbSelectors {
  movie?: string;
  tv?: string;
  torrent?: string;
  request?: string;
  tvRequest?: string;
}

// 列表页（如 BHD 的 /torrents）
export interface ListPageConfig {
  // 列表页路径的正则；与详情页共路径时再用 query / excludeQuery 区分
  path?: string;
  query?: string;
  excludeQuery?: string;
  // 种子标题链接、种子行的选择器
  titleLink?: string;
  row?: string;
  // 从标题链接 href 里取种子编号的正则（第 1 个捕获组），多条时按顺序试
  idPattern?: string | string[];
  // 从行内标签链接里取 IMDb 编号的正则（如 AlphaRatio 的 taglist=tt0763840）
  imdbTagPattern?: string;
  // 完整发行名所在：行内元素（releaseName）、标题链接的属性（titleAttr）
  releaseName?: string;
  titleAttr?: string;
  // 取标题文本前要剔掉的子元素（如 IPT 链接里的悬浮卡片占位）
  titleTextStrip?: string;
  // bracket：中文片名的年份写成「片名 [2026]」（默认「片名 (2026)」）
  titleYear?: 'bracket';
  // card：悬浮面板用自包含的暗色卡片（默认复刻 BHD 的悬浮面板）
  popupTheme?: 'card';
}

// Top 10 榜单页
export interface Top10Config {
  path?: string;
  // PTP 的影片浏览页（torrents.php 不带 id）与 Top 10 同一套结构
  browsePath?: string;
  // 走哪一份实现，见 page-type.ts
  layout?: 'ptp' | 'ant';
  row?: string;
  titleLink?: string;
  idPattern?: string;
  titleYear?: 'bracket';
  posterLink?: string;
  posterImg?: string;
  // 悬浮面板一律用页面里的海报
  preferNativePoster?: boolean;
  popupTheme?: 'card';
  popupWidth?: number;
}

// 运行时拿到的站点配置（不含 @match）
export interface SiteConfig {
  url?: string;
  host: string;
  siteName: string;
  siteType?: string;
  // 站点专属实现，见 sites/index.ts；不配走通用实现
  adapter?: 'ptp' | 'ant' | 'tl';
  imdb: string | ImdbSelectors;
  // 详情页的种子标题（剧集按它定位季）：标题元素的选择器，
  // 或从 document.title 里去掉站点名那段的正则
  titleDom?: string;
  documentTitleStrip?: string;
  // 站点海报（豆瓣卡片没有海报时用）
  poster?: string;
  // 豆瓣卡片：插在 insertDomSelector 之前的容器 HTML
  insertDomSelector?: string;
  doubanContainerDom?: string;
  // 就地融合：中文片名（{link} {title} {year}）
  addTitleAfter?: string;
  addTitleBefore?: string;
  addTitleInside?: string;
  addTitleHtml?: string;
  addTitleYearFrom?: string;
  // 横幅下方单独一行中文片名（{link} {title} {nativeTitle}）
  addTitleLineAfter?: string;
  addTitleLineHtml?: string;
  // 简介做成站点原生的 tab
  addSummaryTab?: string;
  addSummaryTabIcon?: string;
  // 简介：整个元素替换 / 替换标签后的文本节点
  replaceOverview?: string;
  replaceOverviewLabel?: string;
  // 评分（{link} {score} {scorePercent} {scoreWidth} {votes} {votesComma} {stars}）
  replaceRating?: string;
  replaceRatingHtml?: string;
  replaceRatingPosition?: 'before' | 'after';
  renameRatingLabel?: string;
  ratingSourceLabel?: string;
  // 站点评分重写（{siteScore} {siteVotes} {siteVotesComma}）
  ratingRewriteHtml?: string;
  removeRatingVotes?: string;
  starFullHtml?: string;
  starEmptyHtml?: string;
  groupRating?: boolean;
  // 外链按钮（{link}）；没有豆瓣条目时的暗色按钮
  addLinkButtonAfter?: string;
  addLinkButtonHtml?: string;
  addDarkLinkButtonAfter?: string;
  addDarkLinkButtonHtml?: string;
  listPage?: ListPageConfig;
  top10?: Top10Config;
}

// YAML 文件里的完整配置：多了 userscript 头部的 @match
export interface SiteConfigFile extends SiteConfig {
  matches: string[];
}
