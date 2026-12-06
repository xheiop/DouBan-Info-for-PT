import { numberToChinese, stripSeasonSuffix } from './core/text';
import type { MediaInfo } from './media/model';

// 发行名解析结果，见 parseReleaseTitle
export interface ParsedRelease {
  // 片名（到年份、季集标记或技术关键词为止）
  name: string;
  // 拿去检索的片名：主片名与 AKA 别名、「英文 / 中文」拆开的各段
  queries: string[];
  // 没有时为空串
  year: string;
  // 没有季集标记时为 0
  season: number;
  episode: number;
}
// 匹配豆瓣、TMDB 时用的发行信息：发行名解析不出来时调用方只有一部分字段
// （如只有站点显示的年份，或只有剧集的季数）
export type ReleaseInfo = Partial<ParsedRelease>;

// 发行名里的技术关键词，片名到它为止，如「Masters of the Universe 2026 BluRay 1080p」
const RELEASE_TECH_PATTERN = new RegExp(`\\b(?:${[
  'Blu-?Ray', 'BRRip', 'BDRip', 'DVDRip', 'DVD', 'HDTV', 'PDTV', 'WEB-?DL', 'WEB-?Rip',
  'REMUX', 'UHD', 'HDRip', 'HDRIp', 'PROPER', 'REPACK', 'COMPLETE',
  'AMZN', 'NF', 'HULU', 'DSNP', 'ATVP', 'HMAX', 'CRAV', 'PCOK', 'iTunes',
  'HEVC', 'AVC', 'x26[45]', 'H26[45]', 'VC-?1',
  'TrueHD', 'DTS(?:-HD)?(?: ?MA)?', 'DDP\\d?', 'DD\\+?', 'Atmos', 'FLAC', 'AAC', 'EAC3', 'LPCM', 'OPUS',
  'HDR\\d*\\+?', 'Do?Vi(?:sion)?\\d*', 'DV\\d*', 'SDR', '10bit', '8bit',
  // 分辨率只列真实出现过的档位（不按任意四位数匹配，避免吃掉片名里的 2049 这类数字），
  // 后缀 p/i 可选：HDS 写的是不带后缀的 2160
  '(?:480|576|720|1080|2160|4320)[pi]?', '\\d+x\\d+',
  // 混合版（HDT 的固定标签）；EXTENDED 这类版本词不列，片名本身可能带这些词
  'HYBRID', '[48]K',
  'S\\d{1,3}(?:E\\d{1,3})?(?:-E?\\d{1,3})?', 'E\\d{1,3}',
].join('|')})`, 'i');
// 季集标记：S02E04、S02-E04、S02 E04、S02E04E05、S01E1015、Season 2 Episode 4。
// 集数放宽到 4 位以兼容动画的绝对集数，附加集必须以 E 或连接号开头，避免吃掉集数本身
const RELEASE_SEASON_PATTERN = /S(\d{1,3})(?:[-\s]?E(\d{1,4})(?:[-\s]?E\d{1,3})*)?(?![a-z0-9])|Season\s+(\d{1,3})(?:\s+Episode\s+(\d{1,3}))?/i;
// 解析发行名里的片名、年份、季集：
// 「Masters of the Universe 2026 BluRay 1080p ...」→ { name: 'Masters of the Universe', year: '2026' }
// 「CIA 2026 S02E04 Black Tie Optional 1080p ...」→ { name: 'CIA', year: '2026', season: 2, episode: 4 }
// 「Paranoia Agent S01 1080i BluRay ...」→ { name: 'Paranoia Agent', season: 1 }
// 发行名预处理：剥掉不可见字符，点号、下划线分隔统一成空格
const normalizeReleaseText = (rawTitle: string | null | undefined) => String(rawTitle || '')
  // LRM、RLM 与各种嵌入/隔断符不可见但占位，年份、片名匹配都会受影响，先剥掉
  .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
  // H.264、x.265 这类加点分隔的编码名先拼回整体，否则会被当成普通分隔符拆开
  .replace(/\b([hx])[._]?(26[45])\b/gi, '$1$2')
  .replace(/[._]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();
// 季集标记：返回季数、集数与标记在文本里的位置，没有标记时季数为 0
const matchSeasonEpisode = (text: string) => {
  const matched = text.match(RELEASE_SEASON_PATTERN);
  if (!matched) {
    return { season: 0, episode: 0, index: -1 };
  }
  return {
    season: parseInt(matched[1] || matched[3], 10),
    episode: parseInt(matched[2] || matched[4] || '0', 10),
    index: matched.index ?? -1,
  };
};
// 只取季数（详情页按种子标题定位剧集的季），没有季集标记时返回 0
const parseSeasonNumber = (rawTitle: string | null | undefined) => matchSeasonEpisode(normalizeReleaseText(rawTitle)).season;
const parseReleaseTitle = (rawTitle: string | null | undefined): ParsedRelease | null => {
  const text = normalizeReleaseText(rawTitle);
  if (!text) {
    return null;
  }
  const tokens = text.split(' ');
  // 标记在句中的字符位置换算成词元下标，两个截止位置才能互相比较
  const toTokenIndex = (charIndex: number) => text.slice(0, charIndex).split(' ').length - 1;
  const { season, episode, index: seasonCharIndex } = matchSeasonEpisode(text);
  const seasonIndex = seasonCharIndex >= 0 ? toTokenIndex(seasonCharIndex) : -1;
  const techMatched = text.match(RELEASE_TECH_PATTERN);
  const techIndex = techMatched ? toTokenIndex(techMatched.index ?? 0) : tokens.length;
  // 剧集片名截止到季集标记，电影片名截止到第一个技术关键词
  let nameTokens = tokens.slice(0, seasonIndex >= 0 ? Math.min(seasonIndex, techIndex) : techIndex);
  // 年份取片名区段里最后一个四位数，且前面还有片名文字：从后往前找，
  // 兼容区段尾部带杂词的情况（如 ... 2026 H 264-NTb）；
  // 同时避免把片名里的数字（如 Blade Runner 2049）或纯数字片名（如 1923）当年份
  let year = '';
  for (let index = nameTokens.length - 1; index > 0; index--) {
    // 全局替换才会同时去掉两端的括号，如「(2021)」→「2021」
    const bareToken = nameTokens[index].replace(/^[[({<]+|[)\]}>:,;]+$/g, '');
    if (/^(?:19|20)\d{2}$/.test(bareToken)) {
      year = bareToken;
      // 片名到年份为止：后面的词元是技术参数或站点附加内容（如 HDF 组头里
      // 跟在年份后的类型标记、标签、投票数），截掉才是干净的可检索片名
      nameTokens = nameTokens.slice(0, index);
      break;
    }
  }
  const name = nameTokens.join(' ').replace(/[\s\-–—:;,]+$/, '').trim();
  if (!name) {
    return null;
  }
  // 片名里的 AKA 别名分段检索：「A Cat in the Brain AKA Un gatto nel cervello」→
  // 主片名与各别名都拿去搜豆瓣，整串直接搜经常一条都搜不到
  const akaParts = name.split(/\s+AKA\s+/i).map(part => part.trim()).filter(Boolean);
  // 「英文片名 / 中文片名」也拆开检索（ACM 的发行名惯例）：两段都是可检索的
  // 片名，整串带斜杠搜豆瓣一条都搜不到。只在有中文段时拆，避免误伤
  // 「Léon / The Professional」这类两边都能整串搜的写法
  const queries = akaParts.flatMap((part) => {
    const slashParts = part.split(/\s*\/\s*/).map(item => item.trim()).filter(Boolean);
    return slashParts.length > 1 && slashParts.some(item => /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(item))
      ? slashParts
      : [part];
  });
  return { name, queries, year, season, episode };
};
// 列表页中文片名：
// 电影「宇宙巨人：希曼崛起 (2026)」
// 单集「中央情报局 第二季 第4集 (2026)」
// 整季「妄想代理人 第一季 全13集 (2004)」，集数取豆瓣该季的总集数
// bracketYear 给年份换成方括号（ANT 的原片名写的就是「片名 [2026]」，中文片名跟着来）
const formatListTitle = (
  subject: Pick<MediaInfo, 'title' | 'year'>,
  release: ReleaseInfo,
  episodeCount = 0,
  bracketYear = false,
) => {
  const baseTitle = stripSeasonSuffix(subject.title);
  const year = release.year || subject.year || '';
  const yearText = year ? (bracketYear ? ` [${year}]` : ` (${year})`) : '';
  if (!release.season) {
    return `${baseTitle}${yearText}`;
  }
  const seasonText = `第${numberToChinese(release.season)}季`;
  if (release.episode) {
    return `${baseTitle} ${seasonText} 第${release.episode}集${yearText}`;
  }
  if (episodeCount > 0) {
    return `${baseTitle} ${seasonText} 全${episodeCount}集${yearText}`;
  }
  return `${baseTitle} ${seasonText}${yearText}`;
};
export {
  parseSeasonNumber,
  parseReleaseTitle,
  formatListTitle,
};
