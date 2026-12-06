// 列表行里除中文片名之外的补充：IMDb 旁的豆瓣评分（listPage.ratingAfter）与豆瓣按钮
// （listPage.linkButtonAfter）。两处都照站点自己的 IMDb 元素做，字体、尺寸跟着它走；
// 插入前先找上一轮插过的，站点重绘后补扫不会插出两个
import { CURRENT_SITE_INFO, getDoubanSubjectUrl } from '@/const';
import { getListRating, getSubjectDetail } from './data';
import { copyTextStyle } from './dom';
import type { MediaInfo } from '@/media/model';
import type { ReleaseInfo } from '@/release-name';
import $ from 'jquery';

const RATING_CLASS = 'douban-list-rating';
const LINK_BUTTON_CLASS = 'douban-list-link';
const findInRow = (row: Element, selector: string) => $(selector, row).first()[0] || null;

// 检索结果多半已带评分；没有时才取条目详情，同一条目的多个版本共用一次请求
const ratingDetailPending = new Map<string, Promise<MediaInfo | null>>();
const getRatedInfo = async (merged: MediaInfo, imdbId: string, release: ReleaseInfo) => {
  if (merged.rating || !merged.doubanId) {
    return merged;
  }
  let pending = ratingDetailPending.get(merged.doubanId);
  if (!pending) {
    pending = getSubjectDetail(merged.doubanId, imdbId, false, release);
    ratingDetailPending.set(merged.doubanId, pending);
  }
  return (await pending) || merged;
};

const addListRating = async (row: Element, merged: MediaInfo, imdbId: string, release: ReleaseInfo) => {
  const { ratingAfter, ratingDoubanOnly } = CURRENT_SITE_INFO!.listPage || {};
  const reference = ratingAfter ? findInRow(row, ratingAfter) : null;
  if (!reference || row.querySelector(`.${RATING_CLASS}`)) {
    return;
  }
  const info = await getRatedInfo(merged, imdbId, release);
  const rating = getListRating(info, merged.doubanId, !ratingDoubanOnly);
  if (!rating || !reference.isConnected || row.querySelector(`.${RATING_CLASS}`)) {
    return;
  }
  const anchor = document.createElement('a');
  anchor.className = RATING_CLASS;
  anchor.href = rating.link;
  anchor.target = '_blank';
  anchor.rel = 'noreferrer';
  anchor.textContent = `${rating.label}: ${rating.value}`;
  copyTextStyle(reference, anchor);
  anchor.style.marginLeft = '6px';
  anchor.style.marginRight = '4px';
  reference.after(anchor);
};

// 豆瓣按钮：类名照站点的 IMDb 按钮，图标取详情页外链按钮模板里的那张，尺寸照 IMDb 按钮的图
const addListLinkButton = (row: Element, doubanId: string) => {
  const { listPage, addLinkButtonHtml } = CURRENT_SITE_INFO!;
  const reference = listPage?.linkButtonAfter ? findInRow(row, listPage.linkButtonAfter) : null;
  if (!doubanId || !reference || reference.parentElement?.querySelector(`.${LINK_BUTTON_CLASS}`)) {
    return;
  }
  const template = document.createElement('template');
  template.innerHTML = addLinkButtonHtml || '';
  const icon = template.content.querySelector('img');
  if (!icon) {
    return;
  }
  const link = document.createElement('a');
  link.className = `${reference.className} ${LINK_BUTTON_CLASS}`.trim();
  link.href = getDoubanSubjectUrl(doubanId);
  link.target = '_blank';
  link.rel = 'noreferrer noopener';
  link.title = '豆瓣';
  const image = icon.cloneNode(false) as HTMLImageElement;
  image.alt = '豆瓣';
  const referenceImage = reference.querySelector('img');
  if (referenceImage) {
    const style = getComputedStyle(referenceImage);
    (['width', 'height', 'objectFit', 'verticalAlign'] as const).forEach((property) => {
      if (style[property] && style[property] !== 'auto') {
        image.style[property] = style[property];
      }
    });
  }
  link.appendChild(image);
  reference.after(link);
};

export {
  addListRating,
  addListLinkButton,
};
