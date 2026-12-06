// 文本里是否含汉字（中文片名、中文简介的判断都靠它）
type MaybeText = string | null | undefined;
const containsChinese = (text: MaybeText) => /[\u4e00-\u9fa5]/.test(text || '');
// 豆瓣、TMDB 与页面文本都是外部数据，拼进 HTML 前一律转义：插入的是站点页面的 DOM，
// 带标签的片名或简介会在站点源下执行，能读到站点的登录态与 passkey
const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};
const escapeHtml = (text: unknown) => String(text ?? '').replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
// 配置模板的占位符替换：值先转义，再用函数形式替换，避免值里的 $& 之类被当成替换模式
const fillPlaceholder = (template: string, name: string, value: unknown) => template.replace(
  new RegExp(`\\{${name}\\}`, 'g'),
  () => escapeHtml(value),
);
const numberToChinese = (num: number | string) => {
  const digits = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const value = parseInt(String(num), 10);
  if (!value || value < 1) {
    return '';
  }
  // 百位以上的集数（如 101）没有对应汉字读法，直接用数字
  if (value >= 100) {
    return String(value);
  }
  if (value < 10) {
    return digits[value];
  }
  if (value === 10) {
    return '十';
  }
  if (value < 20) {
    return `十${digits[value - 10]}`;
  }
  const tens = digits[Math.floor(value / 10)];
  const ones = value % 10 ? digits[value % 10] : '';
  return `${tens}十${ones}`;
};
// 去掉豆瓣片名的季数后缀，如「中央情报局 第一季」→「中央情报局」；
// 番剧的季名常带副标题（如「银魂 第四季 烙阳决战篇」），从季数标记起整段去掉
const stripSeasonSuffix = (title: MaybeText) => (title || '').replace(/\s*第[一二三四五六七八九十百\d]+季.*$/, '').trim();
// 片名比较键：小写，只保留字母数字与中日韩文字。比较两个可能是中文的片名时用它；
// normalizeTitle 会把中日韩文字整个抹掉，中文片名会塌成空串
const titleKey = (title: MaybeText) => String(title || '')
  .toLowerCase()
  .replace(/[^a-z0-9\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]+/g, '');
// 片名归一化：小写、去掉变音符号，只保留拉丁字母数字，用于英文片名比对
const normalizeTitle = (title: MaybeText) => String(title || '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '');
// 可以拿来展示的中文简介。旧版本解析豆瓣页面时，没有简介会写入「暂无相关剧情介绍」，
// 这类数据还留在缓存里，按没有简介处理
const LEGACY_EMPTY_SUMMARY = '暂无相关剧情介绍';
const hasChineseText = (text: MaybeText) => !!text && text !== LEGACY_EMPTY_SUMMARY && containsChinese(text);
export {
  containsChinese,
  escapeHtml,
  fillPlaceholder,
  numberToChinese,
  stripSeasonSuffix,
  normalizeTitle,
  titleKey,
  hasChineseText,
};
