// BlueBird 新主题（Premiere）详情页：影片预览区（.hero）、右侧卡片（#ds-card）与侧栏
// 的俄文界面逐块换成中文。片名替换成豆瓣/TMDB 的中文片名，简介、类型、国家、导演、
// 演员与标语取豆瓣/TMDB 的数据；评分环的 Кинопоиск 槽位换成豆瓣（豆瓣没有评分时用 TMDB）。
// 数据缺失时（豆瓣与 TMDB 都没有条目）只翻译标签与固定文字，不动站点原内容
import { hasChineseText } from '@/core/text';
import { getListRating } from '@/list/data';
import { getTmdbTagline } from '@/tmdb';
import {
  bbCountries, bbGenres, bbTranslatePhrases, bbNorm, bbTranslateTree, bbTranslateList, bbRetitleNode,
} from './text';
import type { MediaInfo } from '@/media/model';
import type { DetailContext } from '@/types/detail';

const bbSetDd = (scope: Element | null | undefined, pattern: RegExp, value: string) => {
  if (!scope || !value) {
    return;
  }
  scope.querySelectorAll('dt').forEach((dt) => {
    const dd = dt.nextElementSibling;
    if (pattern.test(bbNorm(dt.textContent)) && dd?.tagName === 'DD') {
      dd.textContent = value;
    }
  });
};

const renderBluebirdPremiereDetail = async (info: MediaInfo, { link, imdbId }: DetailContext) => {
  const zhTitle = hasChineseText(info.title) ? info.title : '';
  const hero = document.querySelector('.hero');
  const card = document.querySelector('#ds-card');
  const genreText = info.genres.join(' / ');
  const regionText = info.countries.join(' / ');
  const directorText = info.directors.join(' / ');
  const genre = hasChineseText(genreText) ? genreText : '';
  const region = hasChineseText(regionText) ? regionText : '';
  const director = hasChineseText(directorText) ? directorText : '';
  const summary = hasChineseText(info.summary) ? info.summary.trim() : '';
  // 先按俄文标签定位并换内容，最后再统一翻译标签
  if (zhTitle) {
    const heading = document.querySelector('#ttl');
    if (heading) {
      heading.setAttribute('title', bbNorm(heading.textContent));
      heading.textContent = zhTitle;
    }
    const fullname = document.querySelector('.fullname');
    const fullnameText = Array.from(fullname?.childNodes || []).reverse().find(node => node.nodeType === 3 && node.nodeValue?.trim());
    if (fullnameText && fullnameText.nodeType === 3) {
      bbRetitleNode(fullnameText as Text, zhTitle);
    }
    document.querySelector('#pr-trf')?.setAttribute('data-title', zhTitle);
    bbSetDd(card, /^Название$/i, zhTitle);
  }
  [hero?.querySelector('.facts'), card].forEach((scope) => {
    scope?.querySelectorAll('dt').forEach((dt) => {
      const label = bbNorm(dt.textContent);
      const dd = dt.nextElementSibling;
      if (dd?.tagName !== 'DD') {
        return;
      }
      if (/^Жанр$/i.test(label)) {
        dd.textContent = genre || bbTranslateList(dd.textContent, bbGenres);
      } else if (/^(?:Страна|Выпущено)$/i.test(label)) {
        dd.textContent = region || bbTranslateList(dd.textContent, bbCountries);
      } else if (/^Режисс[её]р$/i.test(label) && director) {
        dd.textContent = director;
      }
    });
  });
  const translateAudioLabels = (dd: Element) => {
    dd.textContent = (dd.textContent || '').split(/\s*,\s*/).map((part) => {
      let value = bbNorm(part).toLowerCase();
      bbTranslatePhrases.forEach(([from, to]) => {
        value = value.replace(from, to);
      });
      return value;
    }).join('、');
  };
  card?.querySelectorAll('dt').forEach((dt) => {
    const dd = dt.nextElementSibling;
    if (dd?.tagName === 'DD' && /^Перевод$/i.test(bbNorm(dt.textContent)) && !dd.children.length) {
      translateAudioLabels(dd);
    }
  });
  // 简介：预览区取前两句（第二句在 .s2 里，站点样式会按版面折叠），详情区放全文
  const plot = hero?.querySelector('.hplot');
  if (plot && summary) {
    const sentences = summary.match(/[^。！？!?]+[。！？!?]?/g) || [summary];
    plot.textContent = sentences[0];
    plot.classList.add('bb-keep');
    if (sentences[1]) {
      const second = document.createElement('span');
      second.className = 's2';
      second.textContent = sentences[1];
      plot.appendChild(second);
    }
  }
  if (summary) {
    const body = card?.querySelector('p.plot');
    if (body) {
      body.textContent = summary;
      body.classList.add('bb-keep');
    }
  }
  // 一句话标语只有 TMDB 有，豆瓣/TMDB 都没给时保留站点原文
  const tag = card?.querySelector('p.dtag');
  let tagline = String(info.tagline || '').trim();
  if (tag && !tagline && imdbId) {
    tagline = await getTmdbTagline(imdbId);
  }
  if (tag && tagline && hasChineseText(tagline)) {
    tag.textContent = `“${tagline.replace(/^[“"「«]|[”"」»]$/g, '')}”`;
    tag.classList.add('bb-keep');
  }
  // 演员按顺序对应豆瓣的中文演员表，超出的保留站点原名
  const castNames = info.casts.filter(name => hasChineseText(name));
  card?.querySelectorAll('ul.cast li > a > span').forEach((span, index) => {
    if (castNames[index]) {
      span.textContent = castNames[index];
    }
  });
  // 评分环：Кинопоиск 换成豆瓣（豆瓣没有评分时用 TMDB），不动其他两个
  const rating = getListRating(info, info.doubanId);
  const kinopoisk = hero?.querySelector('.rings li.kp');
  const votes = Number(info.votes) || 0;
  if (kinopoisk && rating) {
    const anchor = kinopoisk.querySelector<HTMLAnchorElement>('a.rg');
    if (anchor) {
      anchor.href = rating.link;
      anchor.setAttribute('aria-label', `${rating.label}：${rating.value} / 10${votes > 0 ? `，${votes.toLocaleString('en-US')} 人评价` : ''}`);
      const value = anchor.querySelector('b');
      if (value) {
        value.textContent = rating.value;
      }
      const circle = anchor.querySelector('circle.ar');
      const score = parseFloat(rating.value);
      if (circle && !Number.isNaN(score)) {
        circle.setAttribute('stroke-dasharray', `${Math.round(score * 10)} 100`);
      }
      const name = kinopoisk.querySelector('.rn');
      if (name) {
        name.textContent = rating.label;
      }
      const count = kinopoisk.querySelector('.rv');
      if (count) {
        count.textContent = votes > 0 ? `${votes.toLocaleString('en-US')} 人评价` : '';
      }
      kinopoisk.querySelectorAll('.bb-keep').forEach(node => node.classList.remove('bb-keep'));
      kinopoisk.classList.add('bb-keep');
    }
  } else if (kinopoisk) {
    kinopoisk.querySelector('.rn')?.replaceChildren(document.createTextNode('Кинопоиск'));
  }
  bbTranslateTree(hero, { labels: true, genres: true });
  bbTranslateTree(card, { labels: true, genres: true });
  bbTranslateTree(document.querySelector('.sidec'), { labels: true, genres: true });
  // 声道、字幕行的语言与类型：.at b / .am / .anm 里的词汇已由标签词典处理
};

export {
  renderBluebirdPremiereDetail,
};
