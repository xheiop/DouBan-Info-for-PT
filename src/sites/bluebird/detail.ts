// BlueBird 详情页（站点专属布局）：影片信息在 IMDb 链接所在的那个单元格里，
// 是「<b>标签</b>: 值<br>」一行一项的俄文描述。按行替换成中文，保留豆瓣没有的项（音视频、字幕等）；
// IMDb 链接与豆瓣评分并排成一个评分栏
import { containsChinese, hasChineseText } from '@/core/text';
import { joinList } from '@/media/model';
import { getDetailRating, formatThousands } from '@/detail/rating';
import { getOmdbRating } from '@/omdb';
import { PTP_DOUBAN_RATING_ICON, PTP_TMDB_ICON } from '@/sites/ptp/icons';
import { getSiteImdbScore, imdbIdOf } from './imdb';
import type { MediaInfo } from '@/media/model';
import type { DetailLinks } from '@/types/detail';

const IMDB_ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4" y="16" width="56" height="32" rx="4" fill="#f5c518"/>' +
  '<text x="32" y="39" text-anchor="middle" font-family="Arial Narrow,Arial,sans-serif" font-weight="900" font-size="22" fill="#111">IMDb</text></svg>',
)}`;
const ICON_STYLE = 'width:64px;height:64px;vertical-align:middle';
const RATING_LINK_STYLE = 'display:inline-flex;align-items:center;gap:8px;color:inherit;text-decoration:none';
// 站点用的俄文国家名；豆瓣没有国家时就地翻译，不认识的保持原样
const COUNTRY_NAMES: Record<string, string> = {
  США: '美国',
  Великобритания: '英国',
  Германия: '德国',
  Канада: '加拿大',
  Франция: '法国',
  Япония: '日本',
  Китай: '中国',
  Россия: '俄罗斯',
  Италия: '意大利',
  Испания: '西班牙',
  Австралия: '澳大利亚',
  Индия: '印度',
  'Южная Корея': '韩国',
};

const isBr = (node: Node | null) => node?.nodeType === 1 && (node as Element).tagName === 'BR';
// 标签之后、行尾 <br> 之前的节点
const lineNodesAfter = (label: Element) => {
  const nodes: ChildNode[] = [];
  let node = label.nextSibling;
  while (node && !isBr(node)) {
    nodes.push(node);
    node = node.nextSibling;
  }
  return { nodes, lineEnd: node };
};
// 标签改名：冒号可能写在 <b> 里面，也可能在外面，原来带的保留
const hasColon = (label: Element) => /:\s*$/.test(label.textContent || '');
const renameLabel = (label: Element, name: string) => {
  label.textContent = hasColon(label) ? `${name}:` : name;
};
// 整行换成「中文标签: 值」
const replaceLine = (label: Element, name: string, value: string) => {
  const colon = hasColon(label) ? '' : ':';
  renameLabel(label, name);
  lineNodesAfter(label).nodes.forEach(node => node.remove());
  label.after(document.createTextNode(`${colon} ${value}`));
};
const lineText = (label: Element) => lineNodesAfter(label).nodes
  .map(node => node.textContent || '').join('').replace(/^\s*:\s*/, '').trim();
const translateCountries = (label: Element) => {
  lineNodesAfter(label).nodes.forEach((node) => {
    if (node.nodeType !== 3) {
      return;
    }
    node.nodeValue = (node.nodeValue || '').split(',').map((part) => {
      const match = part.match(/^(\s*:?\s*)(.*?)(\s*)$/);
      return match ? `${match[1]}${COUNTRY_NAMES[match[2]] || match[2]}${match[3]}` : part;
    }).join(',');
  });
};

// 按行处理的各项：value 有值时整行替换，requireChinese 的项只在豆瓣给了中文时替换，否则只改标签名
interface LineField {
  pattern: RegExp;
  name: string;
  value?: (info: MediaInfo) => string;
  requireChinese?: boolean;
}
const LINE_FIELDS: LineField[] = [
  { pattern: /^Год (?:выпуска|выхода)$/i, name: '年份', value: info => info.year },
  { pattern: /^(?:Страна|Выпущено)$/i, name: '制片国家/地区', value: info => joinList(info.countries), requireChinese: true },
  { pattern: /^Режисс[её]р$/i, name: '导演', value: info => joinList(info.directors), requireChinese: true },
  { pattern: /^Продолжительность$/i, name: '片长', value: info => info.runtime, requireChinese: true },
  { pattern: /^Жанр$/i, name: '类型', value: info => info.genres.join(', '), requireChinese: true },
  { pattern: /^О фильме$/i, name: '简介', value: info => info.summary, requireChinese: true },
  { pattern: /^Перевод$/i, name: '配音' },
  { pattern: /^Контейнер$/i, name: '封装格式' },
  { pattern: /^Видео$/i, name: '视频' },
  { pattern: /^Аудио$/i, name: '音频' },
  { pattern: /^Субтитры$/i, name: '字幕' },
  { pattern: /^Релиз от$/i, name: '发布组' },
];

// 原始片名下一行补中文片名
const insertChineseTitle = (host: Element, original: Element | undefined, title: string) => {
  if (!original || !containsChinese(title) || host.querySelector('.bluebird-chinese-title')) {
    return;
  }
  const { lineEnd } = lineNodesAfter(original);
  if (!lineEnd) {
    return;
  }
  const line = document.createElement('span');
  line.className = 'bluebird-chinese-title';
  const bold = document.createElement('b');
  bold.textContent = '中文标题';
  line.append(bold, document.createTextNode(`: ${title}`), document.createElement('br'));
  lineEnd.after(line);
};

// 主演：图片阵列后面一行演员名，确认是这个结构时连图片一起换成豆瓣的主演
const replaceCast = (label: Element | undefined, casts: string) => {
  if (!label) {
    return;
  }
  const images = label.nextElementSibling;
  const names = images?.tagName === 'DIV' && images.nextElementSibling?.tagName === 'BR'
    ? images.nextElementSibling.nextSibling
    : null;
  if (hasChineseText(casts) && names?.nodeType === 3 && names.textContent?.trim()) {
    let node = label.nextSibling;
    while (node) {
      const next: ChildNode | null = node.nextSibling;
      node.remove();
      if (node === names) {
        break;
      }
      node = next;
    }
    label.after(document.createTextNode(`${hasColon(label) ? '' : ':'} ${casts}`));
  }
  renameLabel(label, '主演');
};

// IMDb 那一格：图标 + 分数（OMDb 优先，没有时用站内列表的分数）+ 人数（只有 OMDb 给）
const renderImdbRating = (imdbLink: HTMLAnchorElement, originalTitle: string) => {
  const imdbId = imdbIdOf(imdbLink);
  if (!imdbId) {
    return;
  }
  imdbLink.target = '_blank';
  imdbLink.rel = 'noreferrer';
  imdbLink.style.cssText = RATING_LINK_STYLE;
  const icon = document.createElement('img');
  icon.alt = 'IMDb';
  icon.style.cssText = ICON_STYLE;
  icon.src = IMDB_ICON;
  const value = document.createElement('span');
  imdbLink.replaceChildren(icon, value);
  let siteScore = 0;
  let omdbScore = 0;
  let omdbVotes = 0;
  const render = () => {
    const score = omdbScore || siteScore;
    value.textContent = score ? `${score.toFixed(1)} / 10` : '暂无评分';
    if (omdbVotes) {
      value.append(document.createElement('br'), document.createTextNode(`(${formatThousands(omdbVotes)} votes)`));
    }
  };
  render();
  // 两个来源并行，谁到了都重画一次
  getOmdbRating(imdbId).then((rating) => {
    if (rating) {
      omdbScore = rating.score;
      omdbVotes = rating.votes;
      render();
    }
  });
  getSiteImdbScore(imdbId, originalTitle).then((score) => {
    siteScore = score;
    render();
  });
};

const renderBluebirdDetail = (info: MediaInfo, { link }: DetailLinks) => {
  const imdbLink = document.querySelector<HTMLAnchorElement>('a[href*="imdb.com/title/"]');
  const host = imdbLink?.closest('td');
  if (!imdbLink || !host) {
    return;
  }
  const labels = Array.from(host.querySelectorAll('b, strong'));
  const findLabel = (pattern: RegExp) => labels.find(node => pattern.test((node.textContent || '').trim().replace(/:$/, '')));
  const original = findLabel(/^Оригинальное название$/i);
  // 站内搜索 IMDb 分数要用原始片名，改行之前先取
  const originalTitle = original ? lineText(original) : '';
  insertChineseTitle(host, original, info.title);
  const russianTitle = findLabel(/^Название$/i);
  if (russianTitle) {
    renameLabel(russianTitle, '俄文标题');
  }
  if (original) {
    renameLabel(original, '原始标题');
  }
  const country = findLabel(/^(?:Страна|Выпущено)$/i);
  if (country) {
    translateCountries(country);
  }
  LINE_FIELDS.forEach(({ pattern, name, value, requireChinese }) => {
    const label = findLabel(pattern);
    if (!label) {
      return;
    }
    const text = value?.(info) || '';
    if (text && (!requireChinese || hasChineseText(text))) {
      replaceLine(label, name, text);
    } else {
      renameLabel(label, name);
    }
  });
  replaceCast(findLabel(/^В ролях$/i), joinList(info.casts));
  if (host.querySelector('.bluebird-ratings')) {
    return;
  }
  // 评分栏：IMDb 与豆瓣（豆瓣没有分时是 TMDB）并排；有豆瓣评分时去掉 Kinopoisk 的评分图
  const rating = getDetailRating(info, link);
  const bar = document.createElement('span');
  bar.className = 'bluebird-ratings';
  bar.style.cssText = 'display:inline-flex;align-items:center;gap:24px;flex-wrap:wrap;vertical-align:middle;font-size:14px;line-height:1.35';
  const group = document.createElement('a');
  group.href = rating?.link || link;
  group.target = '_blank';
  group.rel = 'noreferrer';
  group.style.cssText = RATING_LINK_STYLE;
  const icon = document.createElement('img');
  icon.src = rating?.source === 'tmdb' ? PTP_TMDB_ICON : PTP_DOUBAN_RATING_ICON;
  icon.alt = rating?.label || '豆瓣';
  icon.style.cssText = ICON_STYLE;
  const text = document.createElement('span');
  text.textContent = rating ? `${rating.score} / 10` : '暂无评分';
  if (rating && rating.votes > 0) {
    text.append(document.createElement('br'), document.createTextNode(`(${formatThousands(rating.votes)} votes)`));
  }
  group.append(icon, text);
  const kinopoisk = host.querySelector('a[href*="kinopoisk.ru/level/"], a[href*="kinopoisk.ru/film/"]');
  imdbLink.before(bar);
  bar.append(imdbLink, group);
  if (rating) {
    kinopoisk?.remove();
  }
  renderImdbRating(imdbLink, originalTitle);
};

export {
  renderBluebirdDetail,
};
