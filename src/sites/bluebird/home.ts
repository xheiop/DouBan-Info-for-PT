// BlueBird 新主题（Premiere）首页：轮播（#pr-bn）、排行榜与最新资源区。
// 首页只有种子编号，IMDb 编号与完整发行名在详情页里，逐个取一次并缓存；
// 拿到后按与列表页相同的流程匹配豆瓣/TMDB，把片名换成中文、新片区补上剧情简介。
// 大小、做种数、时间等固定文字先按词典就地翻译
import { createStore } from '@/core/storage';
import { createRequestGate } from '@/core/http';
import { logError } from '@/core/log';
import { hasChineseText } from '@/core/text';
import { parseReleaseTitle, formatListTitle } from '@/release-name';
import { resolveListEntry, getSubjectDetail } from '@/list/data';
import { bbNorm, bbRetitleNode, bbReleaseText, bbTranslateTree } from './text';
import type { MediaInfo } from '@/media/model';

interface TorrentMeta {
  name: string;
  imdbId: string;
}
type ApplyTitle = (title: { zh: string; summary: string }) => void;

const TORRENT_META_EXPIRE_TIME = 30 * 24 * 60 * 60 * 1000;
const TORRENT_META_MISS_EXPIRE_TIME = 10 * 60 * 1000;
const torrentMetaStore = createStore<TorrentMeta & { updateTime: number; miss?: boolean }>('bluebird_torrent_meta', TORRENT_META_EXPIRE_TIME);
const waitTorrentMetaSlot = createRequestGate(250);
const HOME_CONCURRENCY = 3;

const decodeResponseHtml = async (response: Response): Promise<string> => {
  const buffer = await response.arrayBuffer();
  const contentType = response.headers?.get?.('content-type') || '';
  const charset = (contentType.match(/charset=([^\s;]+)/i) || [])[1]?.replace(/["']/g, '') || 'windows-1251';
  try {
    return new TextDecoder(charset).decode(buffer);
  } catch {
    return new TextDecoder('windows-1251').decode(buffer);
  }
};

const bbReplaceText = (el: Element | null | undefined, value: string) => {
  if (!el || !value) {
    return;
  }
  const textNode = Array.from(el.childNodes).reverse().find(node => node.nodeType === 3 && node.nodeValue?.trim());
  if (textNode) {
    textNode.nodeValue = value;
  } else {
    el.textContent = value;
  }
};
const getTorrentMeta = async (id: string): Promise<TorrentMeta | null> => {
  const cached = torrentMetaStore.get(id);
  if (cached?.miss) {
    // 失败结果短期负缓存（10 分钟），避免每次刷新都重复请求同一批详情页
    if (Date.now() - cached.updateTime < TORRENT_META_MISS_EXPIRE_TIME) {
      return null;
    }
  } else if (cached?.name) {
    return cached;
  }
  await waitTorrentMetaSlot();
  try {
    // 站内页面，带着登录态同源请求；优先按响应头编码解码，取不到回落 windows-1251
    const response = await window.fetch(`/details.php?id=${id}`, { credentials: 'same-origin' });
    if (!response.ok) {
      torrentMetaStore.set(id, { name: '', imdbId: '', miss: true, updateTime: Date.now() });
      return null;
    }
    const html = await decodeResponseHtml(response);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const full = doc.querySelector('.fullname');
    full?.querySelectorAll('.sr').forEach(node => node.remove());
    const name = bbNorm(full?.textContent || '') || bbNorm((doc.title.match(/"(.*)"/) || [])[1] || '');
    const imdbId = (doc.querySelector('a[href*="imdb.com/title/"]')?.getAttribute('href')?.match(/imdb\.com\/title\/(tt\d+)/) || [])[1] || '';
    if (!name) {
      torrentMetaStore.set(id, { name: '', imdbId: '', miss: true, updateTime: Date.now() });
      return null;
    }
    const meta = { name, imdbId, updateTime: Date.now() };
    torrentMetaStore.set(id, meta);
    return meta;
  } catch (error) {
    logError(error);
    torrentMetaStore.set(id, { name: '', imdbId: '', miss: true, updateTime: Date.now() });
    return null;
  }
};
const addDoubanTitlesToBluebirdHome = async () => {
  const getId = (el: Element | null) => (el?.getAttribute('href')?.match(/details\.php\?id=(\d+)/) || [])[1] || '';
  // 大小、下载次数、做种数、时间不依赖网络，先改
  ['.bn', '.topsec', '.rcsec'].forEach(selector => bbTranslateTree(document.querySelector(selector)));
  const jobs = new Map<string, ApplyTitle[]>();
  const add = (id: string, apply: ApplyTitle) => {
    if (id) {
      jobs.set(id, [...(jobs.get(id) || []), apply]);
    }
  };
  document.querySelectorAll('#pr-bn .bn-clip .sl').forEach((slide, index) => {
    // h2 的类名按片名长度变化：bn-l（大）、bn-m（中）、无修饰类，不能只认 bn-l
    const title = slide.querySelector('.bn-in h2');
    const upcoming = document.querySelector(`#pr-bn-up button[data-go="${index}"] b`);
    const dot = document.querySelector(`.bn-dots button[data-go="${index}"]`);
    add(getId(slide.querySelector('.bn-act a')), ({ zh }) => {
      bbReplaceText(title, zh);
      bbReplaceText(upcoming, zh);
      dot?.setAttribute('aria-label', `显示：${zh}`);
      document.querySelector(`#pr-bn-up button[data-go="${index}"]`)?.setAttribute('aria-label', `显示：${zh}`);
    });
  });
  document.querySelectorAll('.top-caps li').forEach((li) => {
    const anchor = li.querySelector('h3 a');
    const id = getId(anchor);
    add(id, ({ zh }) => {
      bbReplaceText(anchor, zh);
      li.closest('.top-p')?.querySelectorAll(`.top-row .case a[href*="details.php?id=${id}"]`).forEach(node => node.setAttribute('aria-label', zh));
    });
  });
  document.querySelectorAll('.rc-list > li').forEach((li) => {
    const anchor = li.querySelector('.rc-t a');
    add(getId(anchor), ({ zh, summary }) => {
      const textNode = Array.from(anchor?.childNodes || []).reverse().find(node => node.nodeType === 3 && node.nodeValue?.trim());
      if (textNode && textNode.nodeType === 3) {
        bbRetitleNode(textNode as Text, zh);
      }
      const about = li.querySelector('p.about');
      if (about && summary) {
        const label = about.querySelector('b');
        if (label) {
          label.textContent = '剧情简介：';
        }
        Array.from(about.childNodes).forEach((node) => {
          if (node.nodeType === 3) {
            node.remove();
          }
        });
        about.appendChild(document.createTextNode(` ${summary}`));
      }
    });
  });
  const ids = Array.from(jobs.keys());
  const workers = Array.from({ length: Math.min(HOME_CONCURRENCY, ids.length) }, async () => {
    while (ids.length) {
      const id = ids.shift() as string;
      const meta = await getTorrentMeta(id);
      const release = meta && parseReleaseTitle(bbReleaseText(meta.name));
      if (!release) {
        continue;
      }
      const entry = await resolveListEntry(release, meta.imdbId);
      if (!entry) {
        continue;
      }
      const { merged, episodeCount } = entry;
      const zh = formatListTitle({ ...merged, year: '' }, { ...release, year: '' }, episodeCount);
      let summary: string = hasChineseText(merged.summary) ? merged.summary : '';
      // 按片名检索命中的条目没带简介，新片区需要时补拉一次条目详情
      if (!summary && merged.doubanId && document.querySelector(`.rc-list a[href*="details.php?id=${id}"]`)) {
        const detail: MediaInfo | null = await getSubjectDetail(merged.doubanId, meta.imdbId, false, release);
        summary = detail && hasChineseText(detail.summary) ? detail.summary : '';
      }
      jobs.get(id)?.forEach(apply => apply({ zh, summary }));
    }
  });
  await Promise.all(workers);
};

export {
  addDoubanTitlesToBluebirdHome,
};
