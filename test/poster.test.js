import { beforeEach, describe, expect, it, vi } from 'vitest';

const LARGE = 'https://img9.doubanio.com/l.jpg';
const RAW = 'https://img3.doubanio.com/s.jpg';
const NATIVE = 'https://site/native.jpg';
const TMDB = 'https://image.tmdb.org/t/p/w500/p.jpg';

// 每个用例重新加载模块：海报缓存是模块级的
let loadListPoster;
beforeEach(async () => {
  vi.resetModules();
  ({ loadListPoster } = await import('../src/list/poster'));
  document.body.innerHTML = '<div class="douban-list-poster-cell"><img></div>';
});
const flush = () => new Promise(resolve => setTimeout(resolve, 0));
const setup = () => {
  const img = document.querySelector('img');
  const fail = async () => {
    img.dispatchEvent(new Event('error'));
    await flush();
  };
  const hidden = () => document.querySelector('.douban-list-poster-cell').style.display === 'none';
  return { img, fail, hidden };
};
// 脚本拉豆瓣图：成功时返回一段图片数据，失败时 403
const scriptFetch = (ok) => {
  GM_xmlhttpRequest.mockImplementation((options) => setTimeout(() => {
    if (ok) {
      options.onload({ status: 200, response: new Blob(['x'], { type: 'image/jpeg' }) });
    } else {
      options.onload({ status: 403 });
    }
  }, 0));
};

describe('loadListPoster', () => {
  it('直连大图能加载就不打任何额外请求', async () => {
    const { img } = setup();
    const tmdb = vi.fn();
    loadListPoster(img, [LARGE, RAW, NATIVE], tmdb);
    await flush();
    expect(img.getAttribute('src')).toBe(LARGE);
    expect(tmdb).not.toHaveBeenCalled();
    expect(GM_xmlhttpRequest).not.toHaveBeenCalled();
  });

  it('大图失败换原图', async () => {
    const { img, fail } = setup();
    loadListPoster(img, [LARGE, RAW, NATIVE], vi.fn());
    await fail();
    expect(img.getAttribute('src')).toBe(RAW);
  });

  it('直连都失败：原站海报先顶上，脚本拉到豆瓣图后换上，之后到的 TMDB 不再替换', async () => {
    scriptFetch(true);
    const { img, fail } = setup();
    let resolveTmdb;
    loadListPoster(img, [LARGE, RAW, NATIVE], () => new Promise((resolve) => { resolveTmdb = resolve; }));
    await fail();
    await fail();
    expect(img.getAttribute('src')).toBe(NATIVE);
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(img.getAttribute('src')).toMatch(/^data:/);
    resolveTmdb(TMDB);
    await flush();
    expect(img.getAttribute('src')).toMatch(/^data:/);
  });

  it('脚本也拉不到时用 TMDB，换掉原站海报', async () => {
    scriptFetch(false);
    const { img, fail } = setup();
    loadListPoster(img, [LARGE, RAW, NATIVE], async () => TMDB);
    await fail();
    await fail();
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(img.getAttribute('src')).toBe(TMDB);
  });

  it('TMDB 海报加载失败时退回原站海报（原先会整个收起）', async () => {
    scriptFetch(false);
    const { img, fail, hidden } = setup();
    loadListPoster(img, [LARGE, RAW, NATIVE], async () => TMDB);
    await fail();
    await fail();
    await new Promise(resolve => setTimeout(resolve, 20));
    await fail();
    expect(img.getAttribute('src')).toBe(NATIVE);
    expect(hidden()).toBe(false);
  });

  it('原站海报出错时 TMDB 还在请求，不提前收起（原先会收起）', async () => {
    scriptFetch(false);
    const { img, fail, hidden } = setup();
    let resolveTmdb;
    loadListPoster(img, [LARGE, RAW, NATIVE], () => new Promise((resolve) => { resolveTmdb = resolve; }));
    await fail();
    await fail();
    await new Promise(resolve => setTimeout(resolve, 20));
    await fail();
    expect(hidden()).toBe(false);
    resolveTmdb(TMDB);
    await flush();
    expect(img.getAttribute('src')).toBe(TMDB);
  });

  it('所有来源都失败才收起海报格', async () => {
    scriptFetch(false);
    const { img, fail, hidden } = setup();
    loadListPoster(img, [LARGE, RAW, NATIVE], async () => '');
    await fail();
    await fail();
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(hidden()).toBe(false);
    await fail();
    expect(hidden()).toBe(true);
  });

  it('同一条目再次悬浮时直接用本页缓存的豆瓣图', async () => {
    scriptFetch(true);
    const first = setup();
    loadListPoster(first.img, [LARGE, RAW, ''], null);
    await first.fail();
    await first.fail();
    await new Promise(resolve => setTimeout(resolve, 20));
    const fetched = first.img.getAttribute('src');
    expect(fetched).toMatch(/^data:/);
    document.body.innerHTML = '<div class="douban-list-poster-cell"><img></div>';
    const second = setup();
    loadListPoster(second.img, [LARGE, RAW, ''], null);
    await flush();
    expect(second.img.getAttribute('src')).toBe(fetched);
    expect(GM_xmlhttpRequest).toHaveBeenCalledTimes(1);
  });

  it('只有原站海报', async () => {
    const { img } = setup();
    loadListPoster(img, ['', '', NATIVE], null);
    await flush();
    expect(img.getAttribute('src')).toBe(NATIVE);
  });
});
