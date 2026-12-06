// 列表页、Top10 共用的 DOM 小工具

// 中文片名的字体样式逐个拷贝原标题的计算样式，直接设在新元素上：
// 站点样式表往往单独规定 a 的颜色与下划线，设在父容器上会被它盖掉
const TITLE_STYLE_PROPERTIES = [
  'fontSize', 'color', 'fontWeight', 'fontFamily', 'fontStyle', 'lineHeight', 'letterSpacing', 'textTransform', 'textDecoration',
] as const;
const copyTextStyle = (from: Element, to: HTMLElement) => {
  const style = getComputedStyle(from);
  TITLE_STYLE_PROPERTIES.forEach((property) => {
    to.style[property] = style[property];
  });
};
// 取范围内第一个 IMDb 链接里的编号
const findImdbIdIn = (scope: ParentNode | null | undefined) => {
  const href = scope?.querySelector('a[href*="imdb.com/title/"]')?.getAttribute('href') || '';
  return href.match(/imdb\.com\/title\/(tt\d+)/)?.[1] || '';
};

export {
  copyTextStyle,
  findImdbIdIn,
};
