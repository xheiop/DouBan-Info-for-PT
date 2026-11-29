import { numberToChinese, stripSeasonSuffix, normalizeTitle } from '../core/text';
import type { MediaInfo } from '../media/model';
import type { ReleaseInfo } from '../release-name';

// 匹配只看这几个字段
type Candidate = Pick<MediaInfo, 'title' | 'originalTitle' | 'year' | 'subtype'>;

// 特典、OVA、饭制短片这类条目不是正片季，不参与剧集匹配
const isSpecialSubject = (item: Pick<MediaInfo, 'title'>) => /特典|OVA|特別篇|特别篇|短片|饭制|花絮/.test(item.title || '');
// 从检索结果里挑条目：剧集按「第N季」定位，电影按英文片名与年份匹配，
// 尽量不把不相关的条目挂到种子上。fuzzy 表示结果已由豆瓣补全匹配过（兜底路径），
// 此时第一个结果就是目标作品
// 没有合适条目时返回 null 或 undefined（两种都表示没挑到）
const pickListSubject = <T extends Candidate>(subjects: T[], release: ReleaseInfo, fuzzy = false): T | null | undefined => {
  if (!subjects.length) {
    return null;
  }
  if (fuzzy) {
    return subjects.find(item => release.year && String(item.year) === String(release.year)) ||
      subjects[0];
  }
  const name = normalizeTitle(release.name);
  // AKA 别名：整串片名拆出的各段（「Enhver AKA Everyman」→ Enhver / Everyman）。
  // 精确匹配时别名与整串片名一视同仁：别名搜回的条目（original_title=Enhver）直接算命中，
  // 不再退到「年份 + 包含」兜底，年份对不上也能配上（原名带 AKA 的外语片常漏就是这原因）
  const aliasNames = (release.queries || [])
    .map(query => normalizeTitle(query))
    .filter(normalized => normalized.length > 2 && normalized !== name);
  const yearHit = (item: T) => release.year && String(item.year) === String(release.year);
  // 原始片名是韩语、日语等非拉丁文字时没法与英文片名比对，只能靠年份和检索排名判断
  const nonLatinHit = (item: T) => /[^\x20-\x7e]/.test(item.originalTitle || '');
  // 英文片名归一化后相等才算命中：包含关系太松，
  // 「Attack on Titan」会命中「Kane Pixels' Attack on Titan Shorts」这类条目；
  // 原始片名含中日韩文字时（如「BLEACH 千年血戦篇」）归一化会把非英文部分抹掉，
  // 造成「bleach」等于「bleach」的误判，这类条目不参与英文片名匹配
  const nameHit = (item: T) => {
    const original = item.originalTitle || '';
    if (/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(original)) {
      return false;
    }
    const normalized = normalizeTitle(original);
    // 整串片名精确匹配放宽到 2 字符：归一化后相等本就安全，短片名（It/Up/Us/Pi）也能配；
    // 别名只在 3 字符以上参与（aliasNames 已过滤），2 字符常见词别名（It/Her）不拿来精确配，
    // 免得误配到别部的同年片
    return (normalized.length >= 2 && normalized === name) || aliasNames.includes(normalized);
  };
  const seasonMarkers = release.season
    ? [`第${release.season}季`, `第${numberToChinese(release.season)}季`]
    : [];
  const seasonHit = (item: T) => seasonMarkers.some(marker => (item.title || '').includes(marker));
  // 剧集只在剧集条目里挑，电影相反
  const kindHit = (item: T) => (release.season ? item.subtype !== 'movie' : item.subtype !== 'tv');
  // 剧集条目的原始片名是拉丁文字时，要求与资源片名对得上（互相包含）：
  // 是中日韩等非拉丁文字时没法比对，只能认。两条兜底 clause 都靠它挡掉
  // 豆瓣检索混回来的别家剧集
  const nameRelated = (item: T) => {
    const original = item.originalTitle || '';
    if (/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(original)) {
      return true;
    }
    const normalized = normalizeTitle(original);
    return normalized.length > 2 && (
      name.includes(normalized) || normalized.includes(name) ||
      aliasNames.some(alias => alias.includes(normalized) || normalized.includes(alias))
    );
  };
  // 结果里有英文片名相等的条目，说明搜到了正确的作品
  const nameMatched = subjects.some(nameHit);
  if (release.season) {
    // 剧集只在正片剧集条目里挑：同名电影通常是另一部作品（如 Paranoia Agent 2011 电影版），
    // 特典、OVA、饭制短片也不是正片季
    const seasonCandidates = subjects.filter(item => kindHit(item) && !isSpecialSubject(item));
    // 带「第N季」标记的条目只有一条时就是目标季：番剧的豆瓣原始片名是日文，
    // 没法比对英文片名（如 Gintama S04 → 银魂 第四季 烙阳决战篇）
    const seasonOnly = seasonCandidates.filter(seasonHit);
    return subjects.find(item => seasonHit(item) && nameHit(item)) ||
      subjects.find(item => seasonHit(item) && yearHit(item)) ||
      (seasonOnly.length === 1 && nameRelated(seasonOnly[0]) ? seasonOnly[0] : null) ||
      subjects.find(item => nameHit(item) && kindHit(item)) ||
      subjects.find(item => yearHit(item) && kindHit(item)) ||
      // 豆瓣把原始片名写成中文/日文时（如 妄想代理人），英文片名相等的条目只是同名电影，
      // 这时若剧集条目只有一条，它就是目标作品；有多条时区分不出是哪一季，保持原样。
      // 原始片名是拉丁文字却与资源片名无关的同样是别家剧集
      // （如 Road Wars 会搜回 1989 年的《战争之路》），不能要
      (nameMatched && seasonCandidates.length === 1 && nameRelated(seasonCandidates[0])
        ? seasonCandidates[0]
        : null);
  }
  // 原始片名是韩语、日语等非拉丁文字时没法与英文片名比对，只能认；
  // 是英文时要求资源片名包含整个原始片名，兼容「片名 AKA 原始片名」的命名
  const titleHit = (item: T) => {
    if (nonLatinHit(item)) {
      return true;
    }
    const original = normalizeTitle(item.originalTitle);
    return original.length > 2 && name.includes(original);
  };
  return subjects.find(item => nameHit(item) && kindHit(item) && yearHit(item)) ||
    subjects.find(item => nameHit(item) && kindHit(item)) ||
    subjects.find(item => nameHit(item)) ||
    // 年份兜底：同年份、同类型，且原始片名对得上资源片名
    // （如 Parasite 2019 → 寄生虫、Dark Water 2002 → 鬼水怪谈）；
    // 原始片名是英文却与资源片名互不包含，说明是另一部片子，不能凭年份兜底
    // （如 What If Christmas 2026 不能错配成同年份的 What We Did at Christmas）
    subjects.find(item => yearHit(item) && kindHit(item) && titleHit(item));
};
// 两个条目是否同一部作品：中文片名（去掉季数后缀）直接比字符串——归一化会把
// 中日韩文字抹成空串，比不出来；原始片名多是拉丁文字，归一化后比。
// 季数精查时用它挡掉豆瓣检索混回来的别家剧集
type SubjectNames = Partial<Pick<MediaInfo, 'title' | 'originalTitle'>> | null | undefined;
const isSameListSubject = (a: SubjectNames, b: SubjectNames) => {
  const titleA = stripSeasonSuffix(a?.title || '');
  const titleB = stripSeasonSuffix(b?.title || '');
  const sameTitle = !!titleA && titleA === titleB;
  const sameOriginal = !!a?.originalTitle && !!b?.originalTitle &&
    normalizeTitle(a.originalTitle) === normalizeTitle(b.originalTitle);
  return sameTitle || sameOriginal;
};
export {
  isSpecialSubject,
  pickListSubject,
  isSameListSubject,
};
