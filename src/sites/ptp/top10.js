import { isChinese, hasChineseText } from '../../core/text';
import { parseReleaseTitle, formatListTitle } from '../../release';
import { LIST_SEARCH_CONCURRENCY, getSubjectDetail, resolveListEntry, getListRating } from '../../list/data';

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
const PTP_TOP10_TMDB_ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">' +
  // 底色比文字宽出约 2px：TMDB 四个字母按 8.5px 算有 26px 宽，原来的 24px 底色
  // 左右各溢出 1px。文字收到 7.6px、去掉字距，底色放到 26px，两边都留得住
  '<rect x="3" y="6" width="26" height="20" rx="4" fill="#01b4e4"/>' +
  '<text x="16" y="18.2" text-anchor="middle" font-family="PingFang SC,Hiragino Sans GB,' +
  'Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="7.6" font-weight="700" ' +
  'fill="#ffffff">TMDB</text>' +
  '</svg>',
)}`;
// 每部影片的中文信息按组编号存放：四种视图与悬浮窗都按 torrents.php?id= 对应同一部片
const ptpTop10Infos = new Map();
// 标题链接与悬浮窗片名链接都是 torrents.php?id={GroupId}
const getTop10GroupId = (link) => (link?.getAttribute('href')?.match(/torrents\.php\?id=(\d+)/) || [])[1] || '';
const getTop10ImdbId = (scope) => {
  const href = scope.querySelector('a[href*="imdb.com/title/"]')?.getAttribute('href') || '';
  return (href.match(/imdb\.com\/title\/(tt\d+)/) || [])[1] || '';
};
// 年份在单独的元素里：Cover 与 List 是 [2026]，Huge 是 (2026)
const getTop10Year = (text) => (String(text || '').match(/((?:19|20)\d{2})/) || [])[1] || '';
// 中文片名挂在原标题下方：块级、左对齐，字体样式逐个拷贝原标题的计算样式，
// 与列表页的片名同一套做法；链接指向站点详情页，与原片名跳同一处
const insertTop10Title = (titleLink, text, parent, ref) => {
  parent.querySelectorAll(':scope > .douban-top10-title').forEach(node => node.remove());
  const anchor = document.createElement('a');
  anchor.href = titleLink.getAttribute('href') || '#';
  anchor.target = '_blank';
  anchor.rel = 'noreferrer';
  anchor.title = text;
  anchor.textContent = text;
  const titleStyle = getComputedStyle(titleLink);
  ['fontSize', 'color', 'fontWeight', 'fontFamily', 'fontStyle', 'lineHeight', 'letterSpacing', 'textTransform', 'textDecoration'].forEach(property => {
    anchor.style[property] = titleStyle[property];
  });
  const wrapper = document.createElement('div');
  wrapper.className = 'douban-top10-title';
  wrapper.style.setProperty('display', 'block', 'important');
  // 对齐方式跟着站点走，不自己指定：Cover 视图的标题行是居中的（原标题与海报
  // 都按卡片中线排），Huge 与两个列表视图是左对齐。继承容器原生的对齐，
  // 中文片名才与原标题、海报的中线对得上
  // 原标题行常禁止换行，长片名一行放不下会溢出，中文片名允许折行
  wrapper.style.setProperty('white-space', 'normal', 'important');
  wrapper.appendChild(anchor);
  parent.insertBefore(wrapper, ref || null);
};
// Cover 视图的评分是一个个裸链接（IMDb 那条也只有数字），豆瓣评分照样做成链接跟在右边；
// 原站的 IMDb 评分没有来源名，按站点外的惯例补上 IMDB 前缀
const addTop10CoverRating = (movie, rating) => {
  const host = movie.node.querySelector('.cover-movie-list__movie__rating-and-tags');
  if (!host) {
    return;
  }
  const imdbLink = host.querySelector('a.cover-movie-list__movie__rating');
  if (imdbLink && !imdbLink.dataset.doubanTop10ImdbLabel) {
    imdbLink.dataset.doubanTop10ImdbLabel = '1';
    imdbLink.textContent = `IMDB${imdbLink.textContent}`;
  }
  if (!rating) {
    return;
  }
  // 同一部影片可能被处理多遍（批次重入、站点重绘后补扫），
  // 先摘掉上一轮的豆瓣评分再插，避免评分链接重复出现
  host.querySelectorAll('a.douban-top10-rating').forEach(node => node.remove());
  const anchor = document.createElement('a');
  anchor.target = '_blank';
  anchor.rel = 'noreferrer';
  anchor.className = 'cover-movie-list__movie__rating douban-top10-rating';
  anchor.href = rating.link;
  anchor.textContent = `${rating.label}${rating.value}`;
  if (imdbLink) {
    imdbLink.after(anchor);
  } else {
    host.prepend(anchor);
  }
};
// List 与 Compact 视图的评分是一排「IMDb: 6.0」容器，豆瓣评分照样做一个容器跟在 IMDb 右边
const addTop10ListRating = (movie, rating) => {
  const host = movie.node.querySelector('.basic-movie-list__movie__ratings-and-tags');
  if (!host || !rating) {
    return;
  }
  host.querySelectorAll('.douban-top10-rating').forEach(node => node.remove());
  const box = document.createElement('div');
  box.className = 'basic-movie-list__movie__rating-container douban-top10-rating';
  const title = document.createElement('span');
  title.className = 'basic-movie-list__movie__rating__title';
  const link = document.createElement('a');
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.href = rating.link;
  link.textContent = rating.label;
  title.appendChild(link);
  title.appendChild(document.createTextNode(': '));
  const value = document.createElement('span');
  value.className = 'basic-movie-list__movie__rating__rating';
  value.textContent = String(rating.value);
  box.appendChild(title);
  box.appendChild(value);
  const boxes = Array.from(host.querySelectorAll('.basic-movie-list__movie__rating-container'));
  const imdbBox = boxes.find(item => item.querySelector('a[href*="imdb.com/title/"]'));
  if (imdbBox) {
    imdbBox.after(box);
  } else {
    host.prepend(box);
  }
};
// Huge 视图的评分是图标 + 数值 + 票数的一列，整行克隆 IMDb 行再换内容，
// 结构、类名、尺寸与站点原生的 IMDb、MC 行完全一致
const addTop10HugeRating = (movie, rating, votes) => {
  const table = movie.node.querySelector('.huge-movie-list__movie__ratings');
  if (!table || !rating) {
    return;
  }
  table.querySelectorAll('tr.douban-top10-rating').forEach(node => node.remove());
  const imdbRow = Array.from(table.querySelectorAll('tr'))
    .find(row => row.querySelector('a[href*="imdb.com/title/"]'));
  let row;
  if (imdbRow) {
    row = imdbRow.cloneNode(true);
    row.classList.add('douban-top10-rating');
  } else {
    row = document.createElement('tr');
    // 标记类与克隆分支一致：重复渲染时先按这个类摘掉旧行，
    // 漏打会在一部影片下叠加出多条评分行
    row.classList.add('douban-top10-rating');
    row.innerHTML = '<td colspan="1" class="nobr huge-movie-list__movie__ratings__icon-column" width="1%">' +
      '<center><a class="rating"><img style="height: 32px; width: 32px;"></a></center></td>' +
      '<td class="nobr huge-movie-list__movie__ratings__votes-column" width="99%">' +
      '<span class="rating"></span> <span class="mid">/</span> <span class="outof"> 10</span></td>';
  }
  const link = row.querySelector('a');
  if (!link) {
    return;
  }
  link.href = rating.link;
  link.target = '_blank';
  link.rel = 'noreferrer';
  const img = row.querySelector('img');
  if (img) {
    img.src = rating.label === 'TMDB' ? PTP_TOP10_TMDB_ICON : PTP_TOP10_DOUBAN_ICON;
    img.title = rating.label === 'TMDB' ? 'TMDB' : 'Douban';
    img.style.height = '32px';
    img.style.width = '32px';
  }
  const votesCell = row.querySelector('td.huge-movie-list__movie__ratings__votes-column');
  const valueNode = votesCell?.querySelector('span.rating');
  if (valueNode) {
    valueNode.textContent = String(rating.value);
  }
  // 票数在 <br> 后的文本节点里；没有票数时整行票数去掉，与站点 MC 行一致
  const br = votesCell?.querySelector('br');
  if (br) {
    if (votes) {
      br.nextSibling.textContent = `(${votes.toLocaleString('en-US')} votes)`;
    } else {
      br.nextSibling.textContent = '';
      br.remove();
    }
  }
  if (imdbRow) {
    imdbRow.after(row);
  } else {
    table.prepend(row);
  }
};
// 悬浮窗改的是站点渲染好的 DOM：片名与简介换成中文，IMDb 评分旁补豆瓣/TMDB 评分，
// 其余内容（导演、标签、预告片、清晰度、收藏与评分操作）原样不动
const applyTop10Tooltip = (titleLink) => {
  if (titleLink.classList.contains('douban-top10-tooltip-title')) {
    return;
  }
  const info = ptpTop10Infos.get(getTop10GroupId(titleLink));
  if (!info) {
    return;
  }
  titleLink.classList.add('douban-top10-tooltip-title');
  if (isChinese(info.title)) {
    titleLink.textContent = info.title;
  }
  const tooltip = titleLink.closest('.qtip');
  const synopsis = tooltip?.querySelector('.movie-tooltip__synopsis');
  if (synopsis && info.summary) {
    synopsis.textContent = info.summary;
  }
  if (!info.rating) {
    return;
  }
  const ratings = tooltip?.querySelector('.movie-tooltip__ratings');
  if (!ratings) {
    return;
  }
  const box = document.createElement('div');
  box.className = 'movie-tooltip__rating-container douban-top10-rating';
  const title = document.createElement('span');
  title.className = 'movie-tooltip__rating__title';
  const link = document.createElement('a');
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.href = info.rating.link;
  link.textContent = info.rating.label;
  title.appendChild(link);
  title.appendChild(document.createTextNode(': '));
  const value = document.createElement('span');
  value.className = 'movie-tooltip__rating__rating';
  value.textContent = String(info.rating.value);
  box.appendChild(title);
  box.appendChild(value);
  const imdbBox = ratings.querySelector('.movie-tooltip__rating-container');
  if (imdbBox) {
    imdbBox.after(box);
  } else {
    ratings.prepend(box);
  }
};
// 数据是异步到齐的，悬浮窗可能已经开着：到齐后把已渲染出来的悬浮窗再刷一次
const refreshTop10Tooltips = () => {
  document.querySelectorAll('.qtip .movie-tooltip__title').forEach(applyTop10Tooltip);
};
const observeTop10Tooltips = () => {
  new MutationObserver(refreshTop10Tooltips).observe(document.body, { childList: true, subtree: true });
};
// 四种视图各扫一遍。站点整块重绘后新节点没有标记，会被再扫一次，数据走缓存不再请求
const collectTop10Movies = () => {
  const movies = [];
  document.querySelectorAll('.cover-movie-list__movie').forEach(node => {
    const titleLink = node.querySelector('.cover-movie-list__movie__title');
    const groupId = getTop10GroupId(titleLink);
    if (node.dataset.doubanTop10 || !titleLink || !groupId) {
      return;
    }
    movies.push({
      node,
      view: 'cover',
      titleLink,
      groupId,
      title: (titleLink.textContent || '').trim(),
      year: getTop10Year(node.querySelector('.cover-movie-list__movie__year')?.textContent),
      imdbId: getTop10ImdbId(node),
      titleParent: titleLink.parentNode,
      titleRef: null,
    });
  });
  document.querySelectorAll('.huge-movie-list__movie').forEach(node => {
    const titleLink = node.querySelector('.huge-movie-list__movie__title');
    const groupId = getTop10GroupId(titleLink);
    if (node.dataset.doubanTop10 || !titleLink || !groupId) {
      return;
    }
    movies.push({
      node,
      view: 'huge',
      titleLink,
      groupId,
      title: (titleLink.textContent || '').trim(),
      year: getTop10Year(node.querySelector('.huge-movie-list__movie__year')?.textContent),
      imdbId: getTop10ImdbId(node),
      titleParent: node.querySelector('.huge-movie-list__movie__details'),
      titleRef: node.querySelector('.huge-movie-list__movie__tag-list'),
    });
  });
  // 两个列表页的行类名不一样：top10.php 是 basic-movie-list__details-row 再加一个
  // js- 前缀的类，torrents.php 只有前者。用前者能同时覆盖两个页面
  document.querySelectorAll('.basic-movie-list__details-row').forEach(node => {
    const titleLink = node.querySelector('.basic-movie-list__movie__title');
    const groupId = getTop10GroupId(titleLink);
    if (node.dataset.doubanTop10 || !titleLink || !groupId) {
      return;
    }
    movies.push({
      node,
      view: 'list',
      titleLink,
      groupId,
      title: (titleLink.textContent || '').trim(),
      year: getTop10Year(node.querySelector('.basic-movie-list__movie__year')?.textContent),
      imdbId: getTop10ImdbId(node),
      titleParent: titleLink.closest('td'),
      titleRef: node.querySelector('.basic-movie-list__movie__ratings-and-tags'),
    });
  });
  return movies;
};
// 同一份数据在各个视图、各个榜单分类里的渲染：片名、评分、简介各自插入，
// 插入都是幂等的（先摘掉上一轮的再插），站点重绘后补扫直接复用
const renderTop10Movie = (movie, data) => {
  insertTop10Title(movie.titleLink, data.titleText, movie.titleParent, movie.titleRef);
  if (movie.view === 'cover') {
    addTop10CoverRating(movie, data.rating);
  } else if (movie.view === 'huge') {
    addTop10HugeRating(movie, data.rating, data.votes);
    // 简介就地替换为中文，字号颜色沿用站点自己的样式
    const synopsis = movie.node.querySelector('.huge-movie-list__movie__synopsis');
    if (synopsis && data.summary) {
      synopsis.textContent = data.summary;
    }
  } else {
    addTop10ListRating(movie, data.rating);
  }
  refreshTop10Tooltips();
};
// 同一部影片在一页里会出现多次（多个榜单分类），站点重绘后也会再扫到。
// 按组编号存正在处理的任务：并发的工作协程同时拿到同一部影片时挂在同一个
// Promise 上等，条目详情与 TMDB 兜底都只走一次，不会重复打接口
const ptpTop10Pending = new Map();
const addToPtpTop10Movie = async (movie) => {
  movie.node.dataset.doubanTop10 = '1';
  if (ptpTop10Infos.has(movie.groupId)) {
    const cached = ptpTop10Infos.get(movie.groupId);
    if (cached) {
      renderTop10Movie(movie, cached);
    }
    return;
  }
  let pending = ptpTop10Pending.get(movie.groupId);
  if (!pending) {
    pending = (async () => {
      try {
        const parsed = parseReleaseTitle(movie.title) || {};
        // 年份取站点显示的，解析发行名时可能把片名里的数字（2049）当年份，站点有就不用它
        const release = { ...parsed, year: movie.year || parsed.year || '' };
        // 与列表页同一套匹配：片名（含 AKA）检索 + IMDb 反查 + TMDB 兜底，
        // 匹配不到豆瓣条目、或没有中文片名时整个资源保持原样
        const entry = await resolveListEntry(release, movie.imdbId);
        if (!entry) {
          return null;
        }
        const { merged } = entry;
        // 评分与简介在条目详情里，检索结果没有：走详情闸门，不被整页检索排队堵住。
        // 豆瓣没有条目时 merged 整份是 TMDB 数据，直接用它
        const detail = merged.id ? await getSubjectDetail(merged.id, movie.imdbId, true, release) : null;
        const info = detail || merged;
        const data = {
          title: merged.title,
          summary: hasChineseText(info.summary) ? info.summary : '',
          rating: getListRating(info, merged.id),
          votes: parseInt(info.votes, 10) || 0,
          titleText: formatListTitle(merged, release, 0),
        };
        ptpTop10Infos.set(movie.groupId, data);
        return data;
      } catch (error) {
        // 一部影片的意外不能把整批 Worker 带崩：其余影片继续处理
        console.log(error);
        return null;
      }
    })();
    ptpTop10Pending.set(movie.groupId, pending);
  }
  const data = await pending;
  if (data) {
    renderTop10Movie(movie, data);
  }
};
// 与列表页一致的控制并发：一页最多 250 部影片，逐个排队请求，避开豆瓣限流。
// 批次不重入：首屏批次要一部部过闸门，我们自己的插入又会触发 observer 补扫，
// 重入会让同一部影片并行处理多遍——评分行插两遍、条目详情多打几次接口。
// 补扫在批次结束后自动再跑一轮，批次期间新出现的资源（切换视图整块重绘）不会漏
let top10BatchRunning = false;
const processTop10Movies = async () => {
  if (top10BatchRunning) {
    return;
  }
  top10BatchRunning = true;
  try {
    let movies = collectTop10Movies();
    while (movies.length) {
      const workers = Array.from({ length: Math.min(LIST_SEARCH_CONCURRENCY, movies.length) }, async () => {
        while (movies.length) {
          await addToPtpTop10Movie(movies.shift());
        }
      });
      await Promise.all(workers);
      movies = collectTop10Movies();
    }
  } finally {
    top10BatchRunning = false;
  }
};
const observeTop10Movies = () => {
  let timer = null;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(processTop10Movies, 300);
  }).observe(document.body, { childList: true, subtree: true });
};
const addDoubanTitlesToPtpTop10 = async () => {
  observeTop10Movies();
  observeTop10Tooltips();
  await processTop10Movies();
};
// ============================================================================
// ANT（anthelion.me）的列表页：影片浏览页与 Top 10 / Top 100 / Top 250
// 两个页面都是站点专属布局，与通用列表页、PTP 的 Top10 都不是一套结构，
// 各自走一份实现，共用的匹配（resolveListEntry）、片名格式（formatListTitle）、
// 评分（getListRating）与悬浮面板（listPopup）都复用上面那几份
// ============================================================================
export {
  getTop10ImdbId,
  addDoubanTitlesToPtpTop10,
};
