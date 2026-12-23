// 站点配置：src/config/*.yaml 一站一份。构建时读取并校验，
// 以虚拟模块 virtual:site-config 提供给运行时，@match 也从这里汇总
import fs from 'fs';
import path from 'path';
import YAML from 'yaml';
import type { Plugin } from 'vite';
import type { SiteConfig, SiteConfigFile } from '../src/types/site-config';

// Vite 打包配置文件、Vitest 加载模块时都提供 __dirname；测试环境里的 URL 是 DOM 的实现，不认 file: 地址
const CONFIG_DIR = path.join(__dirname, '..', 'src', 'config');
const VIRTUAL_ID = 'virtual:site-config';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

// 字段表的形状由 src/types/site-config.ts 推出来：每个字段都要有一条规则，
// 不能多也不能少。对象字段（imdb、listPage、top10）嵌套一层，
// $or 表示该字段也可以直接写成一个值（imdb 可以只给一个选择器）
type FieldRule<V> = [Exclude<V, undefined>] extends [string | number | boolean | readonly unknown[]]
  ? string
  : ObjectRule<Extract<Exclude<V, undefined>, object>>;
type ObjectRule<T> = { [K in keyof Required<T>]: FieldRule<T[K]> } & { $or?: string };

// 字段类型表：配置写错字段名时原先会被静默忽略，现在直接让构建失败。
// regex 表示值会被 new RegExp 使用，构建时先编译一遍；enum:a|b 表示只能取列出的几个值
const STRING = 'string';
const REGEX = 'regex';
const REGEX_LIST = 'regex|regex[]';
const SCHEMA = {
  url: STRING,
  host: STRING,
  siteName: STRING,
  siteType: STRING,
  adapter: 'enum:ptp|ant|tl|bluebird|hdt',
  homePath: REGEX,
  matches: 'string[]',
  imdb: {
    $or: STRING,
    movie: STRING,
    tv: STRING,
    torrent: STRING,
    request: STRING,
    tvRequest: STRING,
  },
  titleDom: STRING,
  documentTitleStrip: REGEX,
  poster: STRING,
  insertDomSelector: STRING,
  doubanContainerDom: STRING,
  addTitleAfter: STRING,
  addTitleBefore: STRING,
  addTitleInside: STRING,
  addTitleHtml: STRING,
  addTitleYearFrom: STRING,
  addTitleLineAfter: STRING,
  addTitleLineHtml: STRING,
  addSummaryTab: STRING,
  addSummaryTabIcon: STRING,
  replaceOverview: STRING,
  replaceOverviewLabel: STRING,
  replaceRating: STRING,
  replaceRatingHtml: STRING,
  replaceRatingPosition: 'enum:before|after',
  renameRatingLabel: STRING,
  ratingSourceLabel: STRING,
  ratingRewriteHtml: STRING,
  removeRatingVotes: STRING,
  imdbRating: {
    layout: 'enum:none|badge|strongAfterLink|thTable|labelTable',
    target: STRING,
    mergeVotesRow: 'boolean',
  },
  starFullHtml: STRING,
  starEmptyHtml: STRING,
  groupRating: 'boolean',
  addLinkButtonAfter: STRING,
  addLinkButtonHtml: STRING,
  addDarkLinkButtonAfter: STRING,
  addDarkLinkButtonHtml: STRING,
  listPage: {
    path: REGEX,
    query: REGEX,
    excludeQuery: REGEX,
    titleLink: STRING,
    row: STRING,
    idPattern: REGEX_LIST,
    imdbTagPattern: REGEX,
    releaseName: STRING,
    titleAttr: STRING,
    titleTextStrip: STRING,
    titleYear: 'enum:bracket',
    popupTheme: 'enum:card',
    titleLinkTo: 'enum:site',
    titleStyleFrom: STRING,
    ratingAfter: STRING,
    ratingDoubanOnly: 'boolean',
    linkButtonAfter: STRING,
  },
  top10: {
    path: REGEX,
    browsePath: REGEX,
    layout: 'enum:ptp|ant',
    homePath: REGEX,
    row: STRING,
    titleLink: STRING,
    idPattern: REGEX,
    titleYear: 'enum:bracket',
    posterLink: STRING,
    posterImg: STRING,
    preferNativePoster: 'boolean',
    popupTheme: 'enum:card',
    popupWidth: 'number',
  },
} satisfies ObjectRule<SiteConfigFile>;
const REQUIRED = ['host', 'siteName', 'imdb', 'matches'] satisfies (keyof SiteConfigFile)[];

type Schema = { [key: string]: string | Schema };

const checkType = (value: unknown, type: string, where: string, errors: string[]) => {
  const isRegex = (item: unknown) => {
    if (typeof item !== 'string') {
      return false;
    }
    try {
      // eslint-disable-next-line no-new
      new RegExp(item);
      return true;
    } catch (error) {
      errors.push(`${where}: 正则无法编译（${(error as Error).message}）`);
      return true;
    }
  };
  const checkers: Record<string, () => boolean> = {
    string: () => typeof value === 'string',
    boolean: () => typeof value === 'boolean',
    number: () => typeof value === 'number',
    'string[]': () => Array.isArray(value) && value.length > 0 && value.every(item => typeof item === 'string'),
    regex: () => isRegex(value),
    'regex|regex[]': () => (Array.isArray(value) ? value.length > 0 && value.every(isRegex) : isRegex(value)),
  };
  // enum:a|b 表示只能取列出的几个值
  const ok = type.startsWith('enum:')
    ? type.slice('enum:'.length).split('|').includes(value as string)
    : checkers[type]();
  if (!ok) {
    errors.push(`${where}: 应为 ${type}，实际是 ${JSON.stringify(value)}`);
  }
};

const validate = (config: Record<string, unknown>, schema: Schema, where: string, errors: string[]) => {
  Object.entries(config).forEach(([key, value]) => {
    const type = schema[key];
    const field = `${where}.${key}`;
    if (!type) {
      errors.push(`${field}: 未知字段`);
    } else if (typeof type === 'object') {
      if (type.$or && typeof value !== 'object') {
        checkType(value, type.$or as string, field, errors);
      } else if (value && typeof value === 'object' && !Array.isArray(value)) {
        const { $or, ...nested } = type;
        validate(value as Record<string, unknown>, nested, field, errors);
      } else {
        errors.push(`${field}: 应为对象`);
      }
    } else {
      checkType(value, type, field, errors);
    }
  });
};

// 读取并校验全部站点配置，有任何错误时抛出，构建直接失败
const loadSiteConfigs = (dir = CONFIG_DIR): Record<string, SiteConfigFile> => {
  const errors: string[] = [];
  const sites: Record<string, SiteConfigFile> = {};
  fs.readdirSync(dir).filter(file => file.endsWith('.yaml')).sort().forEach((file) => {
    const host = file.replace(/\.yaml$/, '');
    let config;
    try {
      config = YAML.parse(fs.readFileSync(path.join(dir, file), 'utf-8'));
    } catch (error) {
      errors.push(`${file}: YAML 解析失败（${(error as Error).message}）`);
      return;
    }
    if (!config || typeof config !== 'object') {
      errors.push(`${file}: 内容为空`);
      return;
    }
    REQUIRED.filter(key => config[key] === undefined)
      .forEach(key => errors.push(`${file}: 缺少必填字段 ${key}`));
    // 运行时按文件名（location.host）查表，host 字段只作说明，允许省略 www.
    if (config.host !== undefined && String(config.host).replace(/^www\./, '') !== host.replace(/^www\./, '')) {
      errors.push(`${file}: host（${config.host}）与文件名不一致`);
    }
    validate(config, SCHEMA, file, errors);
    // 除了 none，其余布局都要知道评分区在哪
    if (config.imdbRating && config.imdbRating.layout !== 'none' && !config.imdbRating.target) {
      errors.push(`${file}.imdbRating: 布局 ${config.imdbRating.layout} 需要 target`);
    }
    ((config.matches || []) as unknown[]).forEach((pattern) => {
      const matchedHost = String(pattern).match(/^\*:\/\/([^/]+)\//)?.[1];
      if (!matchedHost || matchedHost.replace(/^www\./, '') !== host.replace(/^www\./, '')) {
        errors.push(`${file}: @match ${pattern} 不属于本站`);
      }
    });
    // 上面逐字段校验过，出错时整体抛出，走到返回值的配置都符合类型
    sites[host] = config as SiteConfigFile;
  });
  const names = Object.values(sites).map(config => config.siteName);
  names.filter((name, index) => names.indexOf(name) !== index)
    .forEach(name => errors.push(`siteName 重复：${name}`));
  if (errors.length) {
    throw new Error(`站点配置有误：\n  ${errors.join('\n  ')}`);
  }
  return sites;
};

// userscript 头部的 @match：按站点文件名排序后依次展开
const collectMatches = (sites: Record<string, SiteConfigFile>) => Object.values(sites).flatMap(config => config.matches);

// 运行时只需要站点行为配置，@match 不打进脚本
const toRuntimeConfig = (sites: Record<string, SiteConfigFile>): Record<string, SiteConfig> => Object.fromEntries(
  Object.entries(sites).map(([host, { matches, ...config }]) => [host, config]),
);

// Vite 插件：提供 virtual:site-config，YAML 变更时让引用它的模块失效重载
const siteConfigPlugin = (): Plugin => ({
  name: 'site-config',
  resolveId (id) {
    return id === VIRTUAL_ID ? RESOLVED_ID : null;
  },
  load (id) {
    if (id !== RESOLVED_ID) {
      return null;
    }
    fs.readdirSync(CONFIG_DIR).forEach(file => this.addWatchFile(path.join(CONFIG_DIR, file)));
    return `export const PT_SITE = ${JSON.stringify(toRuntimeConfig(loadSiteConfigs()))};`;
  },
  handleHotUpdate ({ file, server }) {
    if (file.startsWith(CONFIG_DIR)) {
      const module = server.moduleGraph.getModuleById(RESOLVED_ID);
      if (module) {
        server.moduleGraph.invalidateModule(module);
      }
      server.ws.send({ type: 'full-reload' });
      return [];
    }
  },
});

export {
  loadSiteConfigs,
  collectMatches,
  siteConfigPlugin,
};
