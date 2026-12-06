import { PT_SITE } from 'virtual:site-config';
import type { SiteConfig } from './types/site-config';

// 当前站点的配置，按 location.host 查表；www. 前缀可省略（如 www.iptorrents.com 用 iptorrents.com 的配置）。
// 不支持的站点为 null。入口（index.ts）判过空才往下走，其余模块只在支持的站点上运行，
// 读字段时用 CURRENT_SITE_INFO! 表示这一前提
const host = location.host;
const CURRENT_SITE_INFO: SiteConfig | null = PT_SITE[host] || PT_SITE[host.replace(/^www\./, '')] || null;
// 豆瓣 v2 API（需要 apikey），按 IMDb 编号、条目编号取详情，按片名检索
const DOUBAN_API_URL = 'https://api.douban.com/v2/movie';
// 豆瓣电影的搜索联想接口（JSON），按 IMDb 编号或片名查条目
const DOUBAN_SUGGEST_URL = 'https://movie.douban.com/j/subject_suggest';
// 豆瓣网页版的影视搜索（HTML），联想接口查不到时的备用
const DOUBAN_WEB_SEARCH_URL = 'https://www.douban.com/search?cat=1002';
const getDoubanSubjectUrl = (doubanId: string) => `https://movie.douban.com/subject/${doubanId}`;
export {
  CURRENT_SITE_INFO,
  DOUBAN_API_URL,
  DOUBAN_SUGGEST_URL,
  DOUBAN_WEB_SEARCH_URL,
  getDoubanSubjectUrl,
};
