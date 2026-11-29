// PTP 用到的评分图标，内联 SVG 数据地址，不请求外网
// PTP 的评分表格把各站图标并排放在同一行，统一是 64×64 的位图（IMDb 票根、
// Metacritic 圆标、烂番茄、爆米花），外面套 <a class="rating"> 再套 <center>。
// 豆瓣按同一套规范做：绿色票根叠一张浅色的、刻出票根缺口，中间放「豆瓣」字样。
// 用内联 SVG 数据地址，不请求外网，随脚本一起分发
const PTP_DOUBAN_RATING_ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' +
  '<g transform="translate(32 32) scale(0.74) translate(-32 -32)">' +
  '<g transform="translate(5 -5) rotate(13 32 32)">' +
  '<rect x="10" y="17" width="44" height="30" rx="4" fill="#009845"/></g>' +
  '<path fill="#007722" d="M12 20h40a4 4 0 0 1 4 4v6a3.6 3.6 0 0 0 0 7.2v6a4 4 0 0 1-4 4H12' +
  'a4 4 0 0 1-4-4v-6a3.6 3.6 0 0 0 0-7.2v-6a4 4 0 0 1 4-4z"/>' +
  '<text x="32" y="41.2" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,' +
  'Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="18" font-weight="700" ' +
  'fill="#ffffff" letter-spacing="1">豆瓣</text>' +
  '</g></svg>',
)}`;
// PTP 的影片列表页有两处，结构完全相同：Top 10 Movies（top10.php，Top 10 /
// Top 100 / Top 250）与影片浏览页（torrents.php，带分页）。
// 两种页面都有 Cover、Huge、List、Compact list 四种视图，每个资源是一部影片而不是发行名。
// 四种视图统一做三件事：原标题下方补豆瓣中文片名（点击跳站点详情页，与原片名一致）、
// 评分栏补豆瓣（或 TMDB）评分、悬浮窗的片名与简介换成中文。
// 两个实现要点：
// 1. 视图由站点脚本在切换时整块重绘（innerHTML 换掉），插进去的内容会掉，
//    因此扫到新出现的资源要由 DOM 监听补上，数据走文档级缓存不再发请求
// 2. 悬浮窗是 qTip 在弹窗 show 时用站点脚本渲染的，脚本跑在沙箱里拿不到页面的
//    jQuery 与全局数据，改成渲染好的 DOM 最稳： MutationObserver 盯着 body，
//    出现 .qtip 就改里面的片名、简介与评分，其余内容原样不动
// 32×32 的评分行图标另做一份：详情页那个 64×64 票根缩到 32 字会认不出
const PTP_TOP10_DOUBAN_ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">' +
  '<g transform="translate(2.5 -2.5) rotate(13 16 16)">' +
  '<rect x="5" y="8.5" width="22" height="15" rx="2" fill="#009845"/></g>' +
  '<path fill="#007722" d="M6 10h20a2 2 0 0 1 2 2v3a1.8 1.8 0 0 0 0 3.6v3a2 2 0 0 1-2 2H6' +
  'a2 2 0 0 1-2-2v-3a1.8 1.8 0 0 0 0-3.6v-3a2 2 0 0 1 2-2z"/>' +
  '<text x="16" y="20.4" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,' +
  'Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="9" font-weight="700" ' +
  'fill="#ffffff">豆瓣</text>' +
  '</svg>',
)}`;
// TMDB 图标：Top10 评分行用 32×32，详情页评分表按 64×64 显示（SVG 按 viewBox 缩放）
const PTP_TMDB_ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">' +
  // 底色比文字宽出约 2px：TMDB 四个字母按 8.5px 算有 26px 宽，原来的 24px 底色
  // 左右各溢出 1px。文字收到 7.6px、去掉字距，底色放到 26px，两边都留得住
  '<rect x="3" y="6" width="26" height="20" rx="4" fill="#01b4e4"/>' +
  '<text x="16" y="18.2" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,' +
  'Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="7.6" font-weight="700" ' +
  'fill="#ffffff">TMDB</text>' +
  '</svg>',
)}`;

export {
  PTP_DOUBAN_RATING_ICON,
  PTP_TOP10_DOUBAN_ICON,
  PTP_TMDB_ICON,
};
