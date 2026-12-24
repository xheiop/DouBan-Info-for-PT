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
  // site：中文片名跳站内详情页（与原标题同一处），悬浮面板仍是豆瓣的；默认跳片名来源（豆瓣或 TMDB）
  titleLinkTo?: 'site';
  // 原标题里实际带字体样式的子元素（BlueBird 的标题样式在链接里的 span 上），中文片名照它拷样式
  titleStyleFrom?: string;
  // 行内元素选择器：评分插在它后面，字体样式照它（HDB、BlueBird 的 IMDb 链接）
  ratingAfter?: string;
  // 只放豆瓣评分，豆瓣没有评分时不拿 TMDB 的顶上（HDB）
  ratingDoubanOnly?: boolean;
  // 行内元素选择器：豆瓣按钮插在它后面，图标取自 addLinkButtonHtml 里的 img，尺寸照它（HDF 的 IMDb 按钮）
  linkButtonAfter?: string;
}

// Top 10 榜单页
export interface Top10Config {
  path?: string;
  // PTP 的影片浏览页（torrents.php 不带 id）与 Top 10 同一套结构
  browsePath?: string;
  // 走哪一份实现，见 page-type.ts
  layout?: 'ptp' | 'ant';
  // PTP 首页（最新资源）的路径，与 Top 10 共用片名、悬浮窗与缓存
  homePath?: string;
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

// 详情页站点自己的 IMDb 评分区。各站评分写的位置不同，标签改名与 OMDb 补分按这里的布局找落点
// （见 detail/imdb-rating.ts）；不配时按 IMDb 链接附近的结构推测
export interface ImdbRatingConfig {
  // none：不补（评分区只有外链按钮，或由站点适配器自己处理）
  // badge：target 是分数所在元素，没有分数时在末尾追加（BHD）
  // strongAfterLink：target 是 IMDb 链接，分数在它之后、下一个链接之前的第一个 <strong> 里（HDF）
  // thTable：target 是评分表的行，标签在 th、值在 td，缺分数或人数时补在 td 末尾（HDB）
  // labelTable：target 是评分表的行，标签在第一格、值在第二格，统一写成「7.5/10（12345 votes）」（iTS、HDS）
  layout: 'none' | 'badge' | 'strongAfterLink' | 'thTable' | 'labelTable';
  target?: string;
  // labelTable：人数单独占一行（Votes:）时并进评分行，隐藏原行（HDS）
  mergeVotesRow?: boolean;
}

// 运行时拿到的站点配置（不含 @match）
export interface SiteConfig {
  url?: string;
  host: string;
  siteName: string;
  siteType?: string;
  // 站点专属实现，见 sites/index.ts；不配走通用实现
  adapter?: 'ptp' | 'ant' | 'tl' | 'bluebird' | 'hdt';
  // 站点首页的路径（正则在 src/page-type.ts 里判断），走站点适配器的 renderHome。
  // 目前只有采用新主题的 BlueBird 用得到：首页轮播与排行榜要单独取详情页数据
  homePath?: string;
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
  // 评分（{link} {score} {scorePercent} {scoreWidth} {votes} {votesComma} {votesText} {stars}）
  replaceRating?: string;
  replaceRatingHtml?: string;
  replaceRatingPosition?: 'before' | 'after';
  renameRatingLabel?: string;
  ratingSourceLabel?: string;
  // 站点评分重写（{siteScore} {siteVotes} {siteVotesComma}）
  ratingRewriteHtml?: string;
  removeRatingVotes?: string;
  imdbRating?: ImdbRatingConfig;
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
