import { getListPageConfig } from './config';

// 用脚本自己的请求拉豆瓣海报，返回 data 地址；失败返回空串。
// 站点 CSP、防盗链或浏览器安全设置都可能拦住外链图片，
// 脚本的请求与豆瓣接口是同一条通道，不受页面限制，能兜住大部分情况
const POSTER_FETCH_TIMEOUT = 15000;
// 响应体转成 data 地址。GM_xmlhttpRequest 多数环境给的是 Blob，个别实现
// （如某些版本的 Edge）会退回成字符串或 ArrayBuffer，统一包成 Blob 再读。
// Blob 还有可能是别的 realm 构造出来的（脚本沙箱与扩展进程各一份构造函数），
// instanceof 判断不可靠，那种情况走它自己的 arrayBuffer() 再包一层
const readPosterAsDataUrl = async (body) => {
  let blob = body;
  try {
    if (typeof body === 'string' || body instanceof ArrayBuffer || ArrayBuffer.isView(body)) {
      blob = new Blob([body], { type: 'image/jpeg' });
    } else if (typeof Blob !== 'undefined' && !(blob instanceof Blob) && typeof blob?.arrayBuffer === 'function') {
      blob = new Blob([await blob.arrayBuffer()], { type: 'image/jpeg' });
    }
    if (typeof Blob === 'undefined' || !(blob instanceof Blob)) {
      return '';
    }
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    return '';
  }
};
const fetchDoubanPoster = (url) => new Promise((resolve) => {
  if (!url) {
    resolve('');
    return;
  }
  // 无论成功失败都保证 promise 落地，调用方不会一直等下去
  let settled = false;
  const finish = (value) => {
    if (!settled) {
      settled = true;
      resolve(value);
    }
  };
  // 个别环境的 GM_xmlhttpRequest 既不回调也不抛错，超时兜底让海报格不会一直空着
  const timer = setTimeout(() => finish(''), POSTER_FETCH_TIMEOUT);
  const done = (value) => {
    clearTimeout(timer);
    finish(value);
  };
  // blob 拿不到时再试一次 arraybuffer：个别实现（旧版 Edge 等）不返回 Blob，
  // 但 ArrayBuffer 都能给，统一包成 Blob 再读
  const attempt = (responseType, allowRetry = true) => {
    try {
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        responseType,
        timeout: POSTER_FETCH_TIMEOUT,
        headers: { Referer: 'https://movie.douban.com/' },
        onload: (res) => {
          if (res.status !== 200 || !res.response) {
            if (allowRetry) {
              attempt('arraybuffer', false);
              return;
            }
            done('');
            return;
          }
          readPosterAsDataUrl(res.response).then(done);
        },
        onerror: () => {
          if (allowRetry) {
            attempt('arraybuffer', false);
            return;
          }
          done('');
        },
        ontimeout: () => done(''),
      });
    } catch (error) {
      if (allowRetry) {
        attempt('arraybuffer', false);
        return;
      }
      done('');
    }
  };
  attempt('blob');
});
// 原站页面里同一条资源的海报：BHD 在悬浮面板 #librarydiv{id} 里，Blutopia 海报视图的
// 行里有站点自己的海报图，HDS、HDT 把海报挂在原标题的 onmouseover 悬浮里。都拿不到时返回空串
// overlib 悬浮里的海报，如 <img src=./imdbphp/images/0045875.jpg width=180 border=0>
const parseHoverPoster = (link) => {
  const hoverAttr = `${link.getAttribute('onmouseover') || ''} ${link.getAttribute('title') || ''}`;
  // 站点把属性值里的引号写成转义形式（HDT 的 overlib 参数），\? 兼容这种写法
  const hoverPoster = hoverAttr.match(/\bsrc=\\?["']?([^"'\s>]+\.(?:jpe?g|png|webp))/i)?.[1];
  if (!hoverPoster) {
    return '';
  }
  // 站点写的是相对地址，按当前页面补成绝对地址
  try {
    return new URL(hoverPoster, location.href).href;
  } catch (error) {
    return hoverPoster;
  }
};
const getNativeListPoster = (link, row) => {
  // 站点把海报放在行内的固定元素里（如 ANT 的 Top10 海报、浏览页缩略图），
  // 配置给出选择器，先从那里取：与页面同源，浏览器不会拦
  const posterImg = getListPageConfig().posterImg;
  if (posterImg) {
    const pagePoster = (row || link.closest('tr'))?.querySelector(posterImg)?.getAttribute('src');
    if (pagePoster) {
      return pagePoster;
    }
  }
  const libraryId = link.closest('tr')?.getAttribute('library') || link.getAttribute('library') || '';
  const panelPoster = libraryId
    ? document.querySelector(`#librarydiv${libraryId} img`)?.getAttribute('src')
    : '';
  if (panelPoster) {
    return panelPoster;
  }
  const rowPoster = (row || link.closest('tr'))?.querySelector('.torrent-search--list__poster-img')?.getAttribute('src');
  if (rowPoster) {
    return rowPoster;
  }
  // HDBits 在名称格放 IMDb 海报，HDF 在组头放封面图，外链图片全被拦时靠它们兜底
  const cellPoster = (row || link.closest('tr'))?.querySelector('.browse_imdb_poster img, .group_image img')?.getAttribute('src');
  if (cellPoster) {
    return cellPoster;
  }
  // HDS、HDT 的海报只挂在 onmouseover 里，而绑定豆瓣面板时这个属性已被摘掉，
  // 所以摘之前先把地址存到链接上，外链图片全被拦时靠它兜底
  const stashed = link.dataset.doubanListPoster ||
    link.closest('[data-douban-list-poster]')?.dataset.doubanListPoster ||
    (row || link.closest('tr'))?.querySelector('[data-douban-list-poster]')?.dataset.doubanListPoster ||
    '';
  return stashed || parseHoverPoster(link);
};
// 脚本拉到的豆瓣海报（data 地址）按地址缓存，重复悬浮不再请求豆瓣
const listPosterCache = new Map();
// 同一个海报只拉一次：多条资源对应同一条豆瓣条目时共用一次请求
const listPosterFetching = new Map();
// 海报加载链。站点普遍不发 Referer（BHD 是 no-referrer、BTN 是 same-origin），
// 豆瓣图床对无 Referer 的请求一律返回 418，页面里直连必失败；TMDB 图床不校验
// Referer，是直连失败后的主力兜底。
// 顺序：豆瓣大图 → 豆瓣原图 → TMDB → 原站海报；同时由脚本带上 Referer 拉豆瓣图，
// 拉到就换成豆瓣的（数据源优先级 豆瓣 > TMDB > 原站）。全部来源都失败才收起海报格
const loadListPoster = (img, urls, getTmdbPoster) => {
  const hide = () => {
    img.closest('.douban-list-poster-cell')?.style.setProperty('display', 'none');
  };
  const [doubanLarge, doubanRaw, nativePoster] = urls;
  let shown = '';
  let kind = '';
  let loaded = false;
  let pending = false;
  // 兜底来源的状态：脚本拉图进行中 / 拉到的 data 地址、TMDB 海报是否已取到
  let scriptPending = false;
  let scriptData = '';
  let tmdbPending = false;
  let fallbackStarted = false;
  const show = (url, from) => {
    if (!url || url === shown) {
      return false;
    }
    kind = from;
    shown = url;
    loaded = false;
    pending = true;
    img.src = url;
    return true;
  };
  img.addEventListener('load', () => {
    loaded = true;
    pending = false;
  });
  img.addEventListener('error', () => {
    loaded = false;
    pending = false;
    advance();
  });
  // 直连链：豆瓣大图 → 豆瓣原图，两个都失败才启动兜底。
  // Referer 正常发出的站点一次兜底请求都不会多打
  const direct = [doubanLarge, doubanRaw].filter(Boolean);
  let index = 0;
  const advance = () => {
    if (!fallbackStarted) {
      // 同一个地址重复赋值不会触发新的 load/error，直接跳过找下一个来源
      while (index < direct.length) {
        const url = direct[index];
        index += 1;
        if (show(url, 'douban')) {
          return;
        }
      }
      fallbackStarted = true;
      runFallback();
      return;
    }
    // 兜底阶段出错（TMDB 或原站海报挂了）：脚本也拉不到图就没有海报了
    if (!scriptPending && !scriptData) {
      hide();
    }
  };
  // 兜底：原站海报先顶上，保证立刻有图；随后脚本拉到的豆瓣图、TMDB 海报
  // 并行取，谁先出来按优先级换掉它（豆瓣 > TMDB > 原站）
  const runFallback = () => {
    const settle = () => {
      if (scriptPending || tmdbPending || pending || loaded || scriptData) {
        return;
      }
      hide();
    };
    if (nativePoster) {
      show(nativePoster, 'native');
    }
    if (doubanLarge) {
      const cached = listPosterCache.get(doubanLarge);
      if (cached) {
        scriptData = cached;
        show(cached, 'script');
      } else {
        scriptPending = true;
        let fetching = listPosterFetching.get(doubanLarge);
        if (!fetching) {
          fetching = fetchDoubanPoster(doubanLarge);
          listPosterFetching.set(doubanLarge, fetching);
        }
        fetching.then((dataUrl) => {
          listPosterFetching.delete(doubanLarge);
          // 拉到的图存进本页缓存，再次悬浮同一条目时直接用，不再请求
          if (dataUrl) {
            listPosterCache.set(doubanLarge, dataUrl);
          }
          scriptPending = false;
          scriptData = dataUrl || '';
          // 豆瓣优先：直连失败后，无论当前显示的是 TMDB 还是原站海报，都换成豆瓣的
          if (scriptData && (kind !== 'douban' || !loaded)) {
            show(scriptData, 'script');
          }
          settle();
        });
      }
    }
    if (typeof getTmdbPoster === 'function') {
      tmdbPending = true;
      Promise.resolve()
        .then(() => getTmdbPoster())
        .then((url) => {
          tmdbPending = false;
          // 脚本还没拉到时先用 TMDB 顶着，保证尽快出图；脚本拉到后会换成豆瓣海报
          if (url && !scriptData && show(url, 'tmdb')) {
            return;
          }
          settle();
        })
        .catch(() => {
          tmdbPending = false;
          settle();
        });
    }
    settle();
  };
  const cached = doubanLarge ? listPosterCache.get(doubanLarge) : '';
  if (cached) {
    scriptData = cached;
    show(cached, 'script');
  } else {
    advance();
  }
};
export {
  parseHoverPoster,
  getNativeListPoster,
  loadListPoster,
};
