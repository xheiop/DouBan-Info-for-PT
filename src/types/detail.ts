import type { MediaInfo } from '@/media/model';

// 详情页的两个跳转地址
export interface DetailLinks {
  // 豆瓣条目页：豆瓣入口按钮、豆瓣评分、豆瓣卡片都跳这里。
  // 豆瓣没有条目时是 TMDB 条目页，两个都没有时为空串
  link: string;
  // 片名跳转的地址：片名取自 TMDB 时是 TMDB 条目页，否则同 link。省略时同 link
  titleLink?: string;
}

export interface DetailContext extends DetailLinks {
  imdbId: string;
}

// 站点适配器：站点配置的 adapter 字段选择站点专属实现，没配的走通用实现（见 sites/index.ts）
export interface SiteAdapter {
  // 首页（站点配置了 homePath 时）
  renderHome: () => void | Promise<void>;
  // 列表页
  renderList: () => void | Promise<void>;
  // 详情页：info 是已经合并过 TMDB 的影片信息
  renderDetail: (info: MediaInfo, context: DetailContext) => void | Promise<void>;
  // 详情页豆瓣、TMDB 都没有这部影片时，只做不依赖影片数据的那部分
  onDetailMissing: () => void;
}
