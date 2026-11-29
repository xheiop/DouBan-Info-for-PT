import { titleKey } from '../core/text';
import $ from 'jquery';

// 片名末尾的年份，如 「Titanic (1997)」→ 1997
const matchTrailingYear = (text = '') => String(text).match(/\(\s*((?:19|20)\d{2})\s*\)\s*$/);
// 片名拆成「比较键 + 末尾年份」：比较键忽略大小写、标点与空格。
// 条目没有中文片名时豆瓣会返回英文原名，与站点原片名一模一样，靠它判断是不是同一个
const parseTitleForCompare = (text = '') => {
  const raw = String(text).trim();
  const year = matchTrailingYear(raw);
  // 年份从比较键里去掉，只单独比年份，站点带年份、豆瓣不带时才算同一个片名
  const withoutYear = year ? raw.slice(0, raw.length - year[0].length) : raw;
  return {
    key: titleKey(withoutYear),
    year: year ? year[1] : '',
  };
};
// 同一个片名：比较键相同，且两边的年份不冲突。
// 站点写成「Titanic (1997)」、豆瓣写成「Titanic」时算同一个；
// 两边都带年份但年份不同时（同名不同年）不算同一个
const isSameTitle = (left: string, right: string) => {
  const a = parseTitleForCompare(left);
  const b = parseTitleForCompare(right);
  if (!a.key || !b.key || a.key !== b.key) {
    return false;
  }
  return !a.year || !b.year || a.year === b.year;
};
// 站点原片名带了年份而豆瓣片名没有时，把年份补到保留的豆瓣片名链接后面。
// yearMatch 是 matchTrailingYear 的结果
const appendYearToTitleLink = (link: Element | null, yearMatch: RegExpMatchArray | null) => {
  if (!link || !yearMatch || matchTrailingYear(link.textContent)) {
    return;
  }
  link.appendChild(document.createTextNode(` (${yearMatch[1]})`));
};
// 豆瓣/TMDB 片名与站点原片名相同时只保留一个：站点原片名删掉，保留豆瓣/TMDB 那个。
// 返回处理后的片名 HTML 与是否判定为重复，未命中时原样返回，不影响正常站点
const dedupeTitleHtml = (titleHtml: string, siteTitleText: string) => {
  const holder = document.createElement('div');
  holder.innerHTML = titleHtml;
  const kept = holder.querySelector('.douban-title-link');
  const keptText = (kept?.textContent || '').trim();
  const siteText = (siteTitleText || '').trim();
  if (!kept || !keptText || !siteText || !isSameTitle(keptText, siteText)) {
    return { html: titleHtml, duplicated: false };
  }
  appendYearToTitleLink(kept, matchTrailingYear(siteText));
  return { html: holder.innerHTML, duplicated: true };
};
// PTP、ANT 把豆瓣片名以 [片名] 前缀加在站点原片名前面，重复时同样只保留豆瓣片名
const dedupePrependedTitle = (hostSelector: string, chineseTitle: string) => {
  const host = $(hostSelector).first()[0];
  if (!host || !chineseTitle) {
    return;
  }
  const textNode = Array.from(host.childNodes)
    .find((node) => node.nodeType === 3 && node.textContent?.trim());
  const siteText = (textNode?.textContent || '').trim();
  if (!siteText || !isSameTitle(siteText, chineseTitle)) {
    return;
  }
  appendYearToTitleLink(host.querySelector('a[target="_blank"]'), matchTrailingYear(siteText));
  textNode?.remove();
};
export {
  matchTrailingYear,
  parseTitleForCompare,
  isSameTitle,
  dedupeTitleHtml,
  dedupePrependedTitle,
};
