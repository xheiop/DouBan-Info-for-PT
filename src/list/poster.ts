import { getListPageConfig } from './config';

type PosterSource = 'douban' | 'tmdb' | 'native';
interface PosterCandidate {
  url: string;
  rank: number;
  // 加入候选的先后，同优先级时先到的优先
  order: number;
}

// 用脚本自己的请求拉豆瓣海报，返回 data 地址；失败返回空串。
// 站点 CSP、防盗链或浏览器安全设置都可能拦住外链图片，
// 脚本的请求与豆瓣接口是同一条通道，不受页面限制，能兜住大部分情况
const POSTER_FETCH_TIMEOUT = 15000;
// 响应体转成 data 地址。GM_xmlhttpRequest 多数环境给的是 Blob，个别实现
// （如某些版本的 Edge）会退回成字符串或 ArrayBuffer，统一包成 Blob 再读。
// Blob 还有可能是别的 realm 构造出来的（脚本沙箱与扩展进程各一份构造函数），
// instanceof 判断不可靠，那种情况走它自己的 arrayBuffer() 再包一层
const readPosterAsDataUrl = async (body: unknown): Promise<string> => {
  // 别的 realm 构造的 Blob 过不了 instanceof，按「有 arrayBuffer() 的对象」处理
  let blob = body as Blob | { arrayBuffer?: () => Promise<ArrayBuffer> } | null | undefined;
  try {
    if (typeof body === 'string' || body instanceof ArrayBuffer || ArrayBuffer.isView(body)) {
      blob = new Blob([body as BlobPart], { type: 'image/jpeg' });
    } else if (typeof Blob !== 'undefined' && !(blob instanceof Blob) && typeof blob?.arrayBuffer === 'function') {
      blob = new Blob([await blob.arrayBuffer()], { type: 'image/jpeg' });
    }
    if (typeof Blob === 'undefined' || !(blob instanceof Blob)) {
      return '';
    }
    const imageBlob = blob;
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve('');
      reader.readAsDataURL(imageBlob);
    });
  } catch (error) {
    return '';
  }
};
const fetchDoubanPoster = (url: string) => new Promise<string>((resolve) => {
  if (!url) {
    resolve('');
    return;
  }
  // 无论成功失败都保证 promise 落地，调用方不会一直等下去
  let settled = false;
  const finish = (value: string) => {
    if (!settled) {
      settled = true;
      resolve(value);
    }
  };
  // 个别环境的 GM_xmlhttpRequest 既不回调也不抛错，超时兜底让海报格不会一直空着
  const timer = setTimeout(() => finish(''), POSTER_FETCH_TIMEOUT);
  const done = (value: string) => {
    clearTimeout(timer);
    finish(value);
  };
  // blob 拿不到时再试一次 arraybuffer：个别实现（旧版 Edge 等）不返回 Blob，
  // 但 ArrayBuffer 都能给，统一包成 Blob 再读
  const attempt = (responseType: 'blob' | 'arraybuffer', allowRetry = true) => {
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
const parseHoverPoster = (link: Element) => {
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
const getNativeListPoster = (link: HTMLElement, row: Element | null) => {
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
    link.closest<HTMLElement>('[data-douban-list-poster]')?.dataset.doubanListPoster ||
    (row || link.closest('tr'))?.querySelector<HTMLElement>('[data-douban-list-poster]')?.dataset.doubanListPoster ||
    '';
  return stashed || parseHoverPoster(link);
};
// 脚本拉到的豆瓣海报（data 地址）按地址缓存，重复悬浮不再请求豆瓣
const listPosterCache = new Map<string, string>();
// 同一个海报只拉一次：多条资源对应同一条豆瓣条目时共用一次请求
const listPosterFetching = new Map<string, Promise<string>>();
// 海报加载。站点普遍不发 Referer（BHD 是 no-referrer、BTN 是 same-origin），
// 豆瓣图床对无 Referer 的请求一律返回 418，页面里直连常失败；TMDB 图床不校验 Referer。
// 来源与优先级：豆瓣（直连大图、直连原图、脚本带 Referer 拉到的图） > TMDB > 原站海报。
// 先只试直连，Referer 正常发出的站点一个额外请求都不打；直连都失败才启动兜底：
// 原站海报立刻顶上，脚本拉豆瓣图与取 TMDB 海报并行，谁到了按优先级换上去。
// 始终显示「还没失败的来源里优先级最高的那个」；没有可用来源、也没有在途请求时收起海报格
const POSTER_RANK: Record<PosterSource, number> = { douban: 3, tmdb: 2, native: 1 };
// urls：豆瓣大图、豆瓣原图、原站海报，没有的传空串；getTmdbPoster 懒取 TMDB 海报，取不到返回空串
const loadListPoster = (
  img: HTMLImageElement,
  urls: [doubanLarge: string, doubanRaw: string, nativePoster: string],
  getTmdbPoster?: () => Promise<string>,
) => {
  const [doubanLarge, doubanRaw, nativePoster] = urls;
  const candidates: PosterCandidate[] = [];
  const failed = new Set<string>();
  let current = '';
  let inFlight = 0;
  let fallbackStarted = false;
  const hide = () => {
    img.closest<HTMLElement>('.douban-list-poster-cell')?.style.setProperty('display', 'none');
  };
  const addCandidate = (url: string | undefined, source: PosterSource) => {
    if (url && !candidates.some(item => item.url === url)) {
      candidates.push({ url, rank: POSTER_RANK[source], order: candidates.length });
    }
  };
  const bestCandidate = () => candidates
    .filter(item => !failed.has(item.url))
    .sort((a, b) => b.rank - a.rank || a.order - b.order)[0];
  // 异步来源：在途时不收起海报格，到了就加入候选
  const track = (promise: () => Promise<string>, source: PosterSource) => {
    inFlight += 1;
    Promise.resolve()
      .then(() => promise())
      .catch(() => '')
      .then((url) => {
        inFlight -= 1;
        addCandidate(url, source);
        update();
      });
  };
  const startFallback = () => {
    fallbackStarted = true;
    addCandidate(nativePoster, 'native');
    if (doubanLarge) {
      track(() => {
        // 同一张海报只拉一次：多条资源对应同一条豆瓣条目时共用一次请求
        let fetching = listPosterFetching.get(doubanLarge);
        if (!fetching) {
          fetching = fetchDoubanPoster(doubanLarge).then((dataUrl) => {
            listPosterFetching.delete(doubanLarge);
            // 拉到的图存进本页缓存，再次悬浮同一条目时直接用，不再请求
            if (dataUrl) {
              listPosterCache.set(doubanLarge, dataUrl);
            }
            return dataUrl;
          });
          listPosterFetching.set(doubanLarge, fetching);
        }
        return fetching;
      }, 'douban');
    }
    if (typeof getTmdbPoster === 'function') {
      track(getTmdbPoster, 'tmdb');
    }
  };
  const update = () => {
    const next = bestCandidate();
    if (!next && !fallbackStarted) {
      startFallback();
      update();
      return;
    }
    if (!next) {
      if (!inFlight) {
        hide();
      }
      return;
    }
    // 同一个地址重复赋值不会触发新的 load/error，只在换来源时赋值
    if (next.url !== current) {
      current = next.url;
      img.src = next.url;
    }
  };
  img.addEventListener('error', () => {
    failed.add(current);
    update();
  });
  // 本页已经由脚本拉到过的图排在最前，其次是两个直连地址
  addCandidate(doubanLarge ? listPosterCache.get(doubanLarge) : '', 'douban');
  addCandidate(doubanLarge, 'douban');
  addCandidate(doubanRaw, 'douban');
  update();
};
export {
  parseHoverPoster,
  getNativeListPoster,
  loadListPoster,
};
