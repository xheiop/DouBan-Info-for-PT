// BlueBird 新主题（Premiere）的俄文界面文本：类型、国家、标签与数量单位的词典，
// 以及按文本节点就地翻译的工具。所有替换只改文本，不动元素与类名，
// 字号、字体、颜色因此与原内容完全一致。
export interface TranslateOptions {
  // 详情页的标签词典
  labels?: boolean;
  // 类型词典
  genres?: boolean;
}

// 类型词典，键统一用小写
const bbGenres: Record<string, string> = {
  аниме: '动画',
  биографический: '传记',
  биография: '传记',
  боевик: '动作',
  военный: '战争',
  вестерн: '西部',
  детектив: '悬疑',
  детский: '儿童',
  документальный: '纪录片',
  драма: '剧情',
  исторический: '历史',
  история: '历史',
  комедия: '喜剧',
  криминал: '犯罪',
  мелодрама: '爱情',
  мультфильм: '动画',
  музыка: '音乐',
  мюзикл: '歌舞',
  приключения: '冒险',
  семейный: '家庭',
  спорт: '运动',
  триллер: '惊悚',
  ужасы: '恐怖',
  фантастика: '科幻',
  фэнтези: '奇幻',
  короткометражка: '短片',
  реальное: '真人秀',
  нуар: '黑色电影',
};
const bbCountries: Record<string, string> = {
  США: '美国',
  Великобритания: '英国',
  Германия: '德国',
  Канада: '加拿大',
  Франция: '法国',
  Япония: '日本',
  Китай: '中国',
  Россия: '俄罗斯',
  СССР: '苏联',
  Италия: '意大利',
  Испания: '西班牙',
  Австралия: '澳大利亚',
  Индия: '印度',
  'Южная Корея': '韩国',
  Гонконг: '中国香港',
  Тайвань: '中国台湾',
  Швеция: '瑞典',
  Дания: '丹麦',
  Норвегия: '挪威',
  Ирландия: '爱尔兰',
  Бельгия: '比利时',
  Польша: '波兰',
  Мексика: '墨西哥',
  Бразилия: '巴西',
  Аргентина: '阿根廷',
  Украина: '乌克兰',
  Чехия: '捷克',
  Австрия: '奥地利',
  Швейцария: '瑞士',
  'Новая Зеландия': '新西兰',
  ЮАР: '南非',
  Турция: '土耳其',
  Таиланд: '泰国',
};
// 详情页的标签与固定词汇，键统一用小写
const bbLabels: Record<string, string> = {
  новинка: '新片',
  закреплена: '置顶',
  описание: '影片信息',
  название: '片名',
  'оригинальное название': '原片名',
  'год выхода': '年份',
  'год выпуска': '年份',
  выпущено: '制片国家/地区',
  страна: '国家/地区',
  жанр: '类型',
  режиссёр: '导演',
  режиссер: '导演',
  'в ролях': '主演',
  'о фильме': '剧情简介',
  продолжительность: '片长',
  перевод: '配音',
  контейнер: '封装格式',
  видео: '视频',
  звук: '音频',
  аудио: '音频',
  субтитры: '字幕',
  'релиз от': '发布组',
  примечания: '备注',
  подробнее: '查看更多',
  'похожие раздачи': '相关种子',
  'носитель:': '介质：',
  'название раздачи:': '种子名称：',
  'скачать .torrent': '下载 .torrent',
  спасибо: '感谢',
  трейлер: '预告片',
  'в окне': '小窗播放',
  'источник —': '来源 —',
  'скачанное не засчитывается.': '下载量不计入',
  золото: '金色免费',
  серебро: '银色半价',
  бронза: '铜色 75%',
  размер: '大小',
  сиды: '做种',
  личи: '下载',
  скачана: '完成',
  раз: '次',
  'о раздаче': '种子信息',
  категория: '分类',
  носитель: '介质',
  статус: '状态',
  добавлена: '发布时间',
  раздал: '发布者',
  'последний сид': '最后做种',
  просмотров: '浏览',
  взята: '领取',
  оценка: '评分',
  'спасибо сказали': '感谢',
  аноним: '匿名',
  фильмы: '电影',
  'о раздаче ': '种子信息',
  дубляж: '译制配音',
  многоголосый: '多人配音',
  одноголосый: '单人配音',
  комментарии: '评论音轨',
  русский: '俄语',
  украинский: '乌克兰语',
  английский: '英语',
  полные: '完整',
  форсированные: '强制',
};
const bbMonths = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const bbTranslatePhrases: [string, string][] = [
  ['профессиональный многоголосый', '专业多人配音'], ['профессиональный одноголосый', '专业单人配音'],
  ['закадровый многоголосый', '多人旁白配音'], ['закадровый одноголосый', '单人旁白配音'],
  ['многоголосый', '多人配音'], ['одноголосый', '单人配音'], ['дублированный', '译制配音'],
  ['любительский', '业余配音'], ['оригинал', '原声'], ['закадровый', '旁白配音'],
];
const bbNorm = (text: string | null | undefined) => String(text || '').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
// 站点按 1024 进位给大小（96,5 ГБ 对应 103 590 926 274 字节），统一换算成 GB
const bbFormatSize = (text: string) => {
  const matched = bbNorm(text).match(/^(\d+(?:[.,]\d+)?)\s*(ТБ|ГБ|МБ|КБ|Б)$/i);
  if (!matched) {
    return '';
  }
  const factor: Record<string, number> = { тб: 1024, гб: 1, мб: 1 / 1024, кб: 1 / 1024 ** 2, б: 1 / 1024 ** 3 };
  const gb = parseFloat(matched[1].replace(',', '.')) * factor[matched[2].toLowerCase()];
  return `${gb.toFixed(gb >= 1 ? 1 : 2)}\u00a0GB`;
};
const bbCount = (text: string) => parseInt(String(text).replace(/\D/g, ''), 10) || 0;
const bbTranslateTime = (text: string) => {
  const t = bbNorm(text).toLowerCase();
  const words: Record<string, string> = { сегодня: '今天', вчера: '昨天', позавчера: '前天' };
  let matched = t.match(/^(сегодня|вчера|позавчера)(?:,?\s*(?:в\s*)?(\d{1,2}:\d{2}))?$/);
  if (matched) {
    return `${words[matched[1]]}${matched[2] ? ` ${matched[2]}` : ''}`;
  }
  matched = t.match(/^(\d{1,2})\s+([а-я]+)(?:\s+(\d{4}))?(?:,?\s*(?:в\s*)?(\d{1,2}:\d{2}))?$/);
  if (matched && bbMonths.includes(matched[2])) {
    return `${matched[3] ? `${matched[3]}年` : ''}${bbMonths.indexOf(matched[2]) + 1}月${parseInt(matched[1], 10)}日${matched[4] ? ` ${matched[4]}` : ''}`;
  }
  // 点分日期必须带年份：否则「7.6」这类评分会被当成日期换成「6月7日」
  matched = t.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:,?\s*(\d{1,2}:\d{2}))?$/);
  if (matched && parseInt(matched[2], 10) <= 12 && parseInt(matched[1], 10) <= 31) {
    return `${matched[3]}年${parseInt(matched[2], 10)}月${parseInt(matched[1], 10)}日${matched[4] ? ` ${matched[4]}` : ''}`;
  }
  matched = t.match(/^(\d+)\s+(секунд|минут|час|дн|ден|недел|месяц|год|лет)[а-я]*\s+назад$/);
  if (matched) {
    const units: Record<string, string> = { секунд: '秒', минут: '分钟', час: '小时', дн: '天', ден: '天', недел: '周', месяц: '个月', год: '年', лет: '年' };
    return `${matched[1]}${units[matched[2]]}前`;
  }
  if (t === 'только что') {
    return '刚刚';
  }
  return '';
};
// 单个文本的翻译，认不出来返回空串（调用方保持原文）。
// opts.labels 打开详情页的标签词典，opts.genres 打开类型词典
const bbTranslateText = (raw: string | null | undefined, opts: TranslateOptions = {}): string => {
  const text = bbNorm(raw);
  if (!text) {
    return '';
  }
  const lower = text.toLowerCase();
  if (opts.labels && bbLabels[lower]) {
    return bbLabels[lower];
  }
  if (lower === 'новинка' || lower === 'закреплена') {
    return bbLabels[lower];
  }
  if (opts.genres && bbGenres[lower]) {
    return bbGenres[lower];
  }
  const size = bbFormatSize(text);
  if (size) {
    return size;
  }
  let matched = text.match(/^(\d+)\s*сид[а-я]*$/i);
  if (matched) {
    return `${matched[1]} 个做种`;
  }
  if (/^сид[а-я]*$/i.test(text)) {
    return '做种';
  }
  matched = text.match(/^(\d+)\s*файл[а-я]*$/i);
  if (matched) {
    return `${matched[1]} 个文件`;
  }
  matched = text.match(/^(\d+)\s*скачива[а-я]*(?:,\s*(.+))?$/i);
  if (matched) {
    const tail = matched[2] ? bbFormatSize(matched[2]) : '';
    return `${matched[1]}次下载${tail ? `，${tail}` : ''}`;
  }
  matched = text.match(/^(\d+)\s*раз[а-я]*$/i);
  if (matched) {
    return `${matched[1]} 次`;
  }
  matched = text.match(/^([\d ]+)\s*оцен[а-я]*$/i);
  if (matched) {
    return `${bbCount(matched[1]).toLocaleString('en-US')} 人评分`;
  }
  matched = text.match(/^([\d ]+)\s*голос[а-я]*$/i);
  if (matched) {
    return `${bbCount(matched[1]).toLocaleString('en-US')} 人评分`;
  }
  matched = text.match(/^([\d ]+)\s*байт[а-я]*$/i);
  if (matched) {
    return `${bbCount(matched[1]).toLocaleString('en-US')} 字节`;
  }
  matched = text.match(/^(\d+)[.,](\d+)\s+из\s+5,\s*(\d+)\s*голос[а-я]*$/i);
  if (matched) {
    return `${matched[1]}.${matched[2]} / 5，${matched[3]} 人评分`;
  }
  matched = text.match(/^(\d+)\s*кбит\/с$/i);
  if (matched) {
    return `${matched[1]} kbps`;
  }
  matched = text.match(/^(\d+)\s*бит$/i);
  if (matched) {
    return `${matched[1]} bit`;
  }
  matched = text.match(/^добавлена\s+(.+?)(?:\s+в\s+(\d{1,2}:\d{2}))?$/i);
  if (matched) {
    const day = bbTranslateTime(matched[1]);
    if (day) {
      return `添加于${day}${matched[2] ? ` ${matched[2]}` : ''}`;
    }
  }
  const time = bbTranslateTime(text);
  if (time) {
    return time;
  }
  // 「720 p, 720p, 6,4 ГБ, 4 сида」这类逗号串逐段翻译
  if (/, /.test(text)) {
    const parts = text.split(', ').map(part => bbTranslateText(part, opts) || part);
    return parts.join(', ') === text ? '' : parts.join(', ');
  }
  return '';
};
// 遍历文本节点逐个翻译，保留前后空白与所在元素
const bbTranslateTree = (root: Element | null | undefined, opts: TranslateOptions = {}) => {
  if (!root) {
    return;
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) {
    nodes.push(walker.currentNode as Text);
  }
  nodes.forEach((node) => {
    if (/^(?:SCRIPT|STYLE)$/.test(node.parentElement?.tagName || '') || node.parentElement?.closest('.bb-keep')) {
      return;
    }
    const translated = bbTranslateText(node.nodeValue, opts);
    if (translated) {
      const [, head = '', tail = ''] = node.nodeValue?.match(/^(\s*).*?(\s*)$/s) || [];
      node.nodeValue = `${head}${translated}${tail}`;
    }
  });
};
const bbTranslateList = (text: string | null | undefined, dict: Record<string, string>) => String(text || '').split(/\s*,\s*/).map(part => dict[part] || dict[part.toLowerCase()] || part).join(' / ');
// 发行名「俄文名 / 原片名 (年份) 技术参数」：只取原片名及其后的内容，其余照旧
const bbReleaseText = (text: string | null | undefined) => {
  const value = bbNorm(text);
  const slash = value.indexOf(' / ');
  return slash > 0 ? value.slice(slash + 3) : value;
};
// 列表与首页的片名替换：保留原片名后的「/ 原片名」或「(年份) 技术参数」部分
const bbRetitle = (text: string | null | undefined, zhTitle: string) => {
  const value = bbNorm(text);
  const slash = value.indexOf(' / ');
  if (slash > 0) {
    return `${zhTitle}${value.slice(slash)}`;
  }
  const year = value.match(/\s\((?:19|20)\d{2}\)/);
  return year ? `${zhTitle}${value.slice(year.index)}` : value;
};
// 写回文本节点时保留原有的首尾空白，避免前置元素与片名粘在一起
const bbRetitleNode = (node: Text, zhTitle: string) => {
  const [, head = '', tail = ''] = (node.nodeValue || '').match(/^(\s*).*?(\s*)$/s) || [];
  node.nodeValue = `${head}${bbRetitle(node.nodeValue, zhTitle)}${tail}`;
};

export {
  bbGenres,
  bbCountries,
  bbLabels,
  bbTranslatePhrases,
  bbNorm,
  bbFormatSize,
  bbCount,
  bbTranslateTime,
  bbTranslateText,
  bbTranslateTree,
  bbTranslateList,
  bbReleaseText,
  bbRetitle,
  bbRetitleNode,
};
