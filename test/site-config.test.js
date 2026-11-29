import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import siteConfig from '../scripts/site-config.js';

const { loadSiteConfigs, collectMatches } = siteConfig;
let dir = '';
const writeSites = (files) => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-config-'));
  Object.entries(files).forEach(([name, content]) => fs.writeFileSync(path.join(dir, name), content));
  return dir;
};
const BASE = [
  'host: example.org',
  'siteName: EX',
  "imdb: 'a[href*=\"imdb.com/title\"]'",
  'matches:',
  "  - '*://example.org/torrents/*'",
].join('\n');

afterEach(() => {
  if (dir) {
    fs.rmSync(dir, { recursive: true, force: true });
    dir = '';
  }
});

describe('站点配置校验', () => {
  it('仓库里的全部站点配置通过校验', () => {
    const sites = loadSiteConfigs();
    expect(Object.keys(sites).length).toBeGreaterThan(10);
    const matches = collectMatches(sites);
    expect(new Set(matches).size).toBe(matches.length);
  });

  it('合法配置', () => {
    const sites = loadSiteConfigs(writeSites({ 'example.org.yaml': `${BASE}\nlistPage:\n  path: '^/torrents$'\n` }));
    expect(sites['example.org'].listPage.path).toBe('^/torrents$');
    expect(collectMatches(sites)).toEqual(['*://example.org/torrents/*']);
  });

  it.each([
    ['未知字段', `${BASE}\nreplaceRatingPostion: after\n`, 'replaceRatingPostion: 未知字段'],
    ['嵌套未知字段', `${BASE}\nlistPage:\n  titelLink: a\n`, 'listPage.titelLink: 未知字段'],
    ['正则编译失败', `${BASE}\nlistPage:\n  path: '^/torrents('\n`, 'listPage.path: 正则无法编译'],
    ['类型错误', `${BASE}\ngroupRating: 'yes'\n`, 'groupRating: 应为 boolean'],
    ['缺必填字段', 'host: example.org\nsiteName: EX\n', '缺少必填字段 imdb'],
    ['@match 不属于本站', BASE.replace('example.org/torrents', 'other.org/torrents'), '不属于本站'],
    ['YAML 语法错误', `${BASE}\n  bad: [\n`, 'YAML 解析失败'],
  ])('%s 时构建失败', (_, content, message) => {
    expect(() => loadSiteConfigs(writeSites({ 'example.org.yaml': content }))).toThrow(message);
  });

  it('siteName 重复', () => {
    const other = BASE.replace(/example\.org/g, 'other.org');
    expect(() => loadSiteConfigs(writeSites({ 'example.org.yaml': BASE, 'other.org.yaml': other })))
      .toThrow('siteName 重复：EX');
  });
});

describe('adapter 字段', () => {
  it('只能取已实现的适配器', () => {
    expect(loadSiteConfigs(writeSites({ 'example.org.yaml': `${BASE}\nadapter: ptp\n` }))['example.org'].adapter)
      .toBe('ptp');
    expect(() => loadSiteConfigs(writeSites({ 'example.org.yaml': `${BASE}\nadapter: foo\n` })))
      .toThrow('adapter: 应为 enum:ptp|ant|tl');
  });
});
