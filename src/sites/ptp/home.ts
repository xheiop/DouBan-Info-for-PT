// PTP 首页的最新资源（#last5t 面板里的三组海报 + 片名）：原标题下补中文片名，
// 片名、悬浮窗、缓存与限流全部复用 Top 10（见 top10.ts），一部影片在首页和榜单之间只查一次。
// 面板延迟加载，首屏扫一遍后继续监听 DOM 变化补扫
import { BATCH_CONCURRENCY } from '@/list/data';
import { createBatchRunner, observeDomChanges } from '@/core/batch';
import { addToPtpTop10Movie, getTop10GroupId, getTop10Year, observeTop10Tooltips } from './top10';
import type { PtpTop10Movie } from './top10';

// 站点内联脚本 coverViewJsonData[n] = {...} 里每部影片的元数据（只列用到的字段）
interface CoverViewMovie {
  GroupId?: string | number;
  Title?: string;
  Year?: string | number;
  ImdbId?: string;
}

// 面板的海报按 data-coverviewjsonindex 对应元数据。只解析 JSON，不执行站点脚本；
// 结构变了解析不出来时退回用页面上的标题
const coverViewCache = new Map<string, CoverViewMovie[]>();
const readCoverViewMovies = (index: string): CoverViewMovie[] => {
  if (!/^\d+$/.test(index)) {
    return [];
  }
  const cached = coverViewCache.get(index);
  if (cached) {
    return cached;
  }
  const pattern = new RegExp(`coverViewJsonData\\s*\\[\\s*${index}\\s*\\]\\s*=\\s*(\\{[^\\n]*\\})\\s*;`);
  let movies: CoverViewMovie[] = [];
  for (const script of document.querySelectorAll('script:not([src])')) {
    const matched = (script.textContent || '').match(pattern);
    if (matched) {
      try {
        const parsed = JSON.parse(matched[1]);
        movies = Array.isArray(parsed?.Movies) ? parsed.Movies : [];
      } catch (error) {
        movies = [];
      }
      break;
    }
  }
  // 解析不出来（面板还没加载完）不记，下次补扫再试
  if (movies.length) {
    coverViewCache.set(index, movies);
  }
  return movies;
};
// IMDb 编号补成 tt + 至少 7 位，豆瓣接口只认补零后的形式
const toImdbId = (value: unknown) => {
  const digits = String(value || '').match(/^(?:tt)?(\d+)$/i)?.[1];
  return digits ? `tt${digits.padStart(7, '0')}` : '';
};

const collectPtpHomeMovies = (): PtpTop10Movie[] => {
  const panel = document.querySelector('#last5t[data-coverviewindex]');
  if (!panel) {
    return [];
  }
  const metadata = readCoverViewMovies(panel.getAttribute('data-coverviewindex') || '');
  const movies: PtpTop10Movie[] = [];
  panel.querySelectorAll('table.last5-movies__table').forEach((table) => {
    const rows = table.querySelectorAll('tr');
    const posters = rows[0]?.querySelectorAll('a.last5-movies__link') || [];
    const titles = rows[1]?.querySelectorAll<HTMLAnchorElement>('a.l_movie[href*="torrents.php?id="]') || [];
    titles.forEach((titleLink, i) => {
      const node = titleLink.closest('td');
      const groupId = getTop10GroupId(titleLink);
      if (!node || node.dataset.doubanTop10 || !groupId) {
        return;
      }
      const poster = posters[i];
      // 元数据按海报的序号取，组编号对得上才用（面板与脚本数据错位时宁可不用）
      const entry = metadata[Number(poster?.getAttribute('data-coverviewjsonindex'))];
      const valid = entry && String(entry.GroupId) === groupId ? entry : null;
      const lineBreak = titleLink.nextElementSibling;
      movies.push({
        node,
        view: 'home',
        titleLink,
        groupId,
        title: valid?.Title || (titleLink.textContent || '').trim(),
        year: String(valid?.Year || '') || getTop10Year(poster?.getAttribute('title')),
        imdbId: toImdbId(valid?.ImdbId),
        // 片名插在原标题那一行的 <br> 之后
        titleParent: node,
        titleRef: lineBreak?.tagName === 'BR' ? lineBreak.nextSibling : titleLink.nextSibling,
      });
    });
  });
  return movies;
};

const processPtpHomeMovies = createBatchRunner({
  collect: collectPtpHomeMovies,
  handle: addToPtpTop10Movie,
  concurrency: BATCH_CONCURRENCY,
});
const addDoubanTitlesToPtpHome = async () => {
  observeTop10Tooltips();
  observeDomChanges(processPtpHomeMovies);
  await processPtpHomeMovies();
};

export {
  collectPtpHomeMovies,
  addDoubanTitlesToPtpHome,
};
