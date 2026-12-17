import { CURRENT_SITE_INFO } from './const';
import { getImdbId } from './detail/page';
import { renderDetailPage } from './detail/page-flow';
import { addDoubanTitlesToPtpTop10 } from './sites/ptp/top10';
import { addDoubanTitlesToPtpHome } from './sites/ptp/home';
import { addDoubanTitlesToAntTop10 } from './sites/ant/top10';
import { getSiteAdapter } from './sites';
import { detectPage } from './page-type';
import { registerTmdbMenu } from './tmdb';
import { registerOmdbMenu } from './omdb';
import { prepareImdbRating, supplementImdbRating } from './detail/imdb-rating';
import './style.css';

// 部分站点的 IMDB 信息由页面脚本异步注入（如 HDS 的 #imdb 链接由 imdb.js 延迟填充），
// 取不到 IMDB 链接时轮询等待其出现，超时后放弃
const waitForImdbId = async (timeout = 15000) => {
  const deadline = Date.now() + timeout;
  let imdbId = getImdbId();
  while (!imdbId && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 300));
    imdbId = getImdbId();
  }
  return imdbId;
};

(async () => {
  if (!CURRENT_SITE_INFO) {
    return;
  }
  // TMDB API Key 设置入口。没配 key 时兜底整体关闭，脚本行为与之前一致
  registerTmdbMenu();
  // OMDb API Key 设置入口：给详情页补站点缺的 IMDb 评分与人数，没配 key 时不发请求
  registerOmdbMenu();
  const { type } = detectPage(CURRENT_SITE_INFO, location);
  if (type === 'antTop10') {
    addDoubanTitlesToAntTop10();
    return;
  }
  if (type === 'ptpTop10') {
    addDoubanTitlesToPtpTop10();
    return;
  }
  if (type === 'ptpHome') {
    addDoubanTitlesToPtpHome();
    return;
  }
  // 站点专属逻辑由配置里的 adapter 字段选择，没有配置的站点走通用实现
  const adapter = getSiteAdapter(CURRENT_SITE_INFO);
  if (type === 'home') {
    await adapter.renderHome();
    return;
  }
  if (type === 'list') {
    adapter.renderList();
    return;
  }
  const imdbId = await waitForImdbId();
  if (!imdbId) {
    // 没有 IMDb 链接时也触发站点缺失兜底（如 BlueBird 新主题翻译固定标签与单位）
    adapter.onDetailMissing();
    return;
  }
  // 站点 IMDb 评分区的标签改名不依赖豆瓣，先做；补分放在豆瓣信息插完之后
  prepareImdbRating();
  await renderDetailPage(imdbId, adapter);
  await supplementImdbRating(imdbId);
})();
