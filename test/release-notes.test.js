import { describe, expect, it } from 'vitest';
import releaseNotes from '../scripts/release-notes.js';

const { getReleaseNotes } = releaseNotes;
const CHANGELOG = [
  '## [1.12.0](https://example.com/compare/1.11.2...1.12.0) (2026-12-01)',
  '',
  '### Features',
  '',
  '* new',
  '',
  '## [1.11.2](https://example.com/compare/1.11.1...1.11.2) (2026-11-11)',
  '',
  '* fix',
  '',
  '# [1.9.0](https://example.com/compare/1.8.4...1.9.0) (2026-11-01)',
  '',
  '* old',
].join('\n');

describe('getReleaseNotes', () => {
  it('取指定版本的内容，不含版本标题', () => {
    expect(getReleaseNotes('1.12.0', CHANGELOG)).toBe('### Features\n\n* new');
    expect(getReleaseNotes('1.11.2', CHANGELOG)).toBe('* fix');
  });

  it('大版本用一级标题，最后一个版本取到文件末尾', () => {
    expect(getReleaseNotes('1.9.0', CHANGELOG)).toBe('* old');
  });

  it('版本号按整段匹配，1.1.2 不会命中 1.11.2', () => {
    expect(() => getReleaseNotes('1.1.2', CHANGELOG)).toThrow('没有 1.1.2');
  });

  it('仓库里的 CHANGELOG 能取到最新版本', () => {
    expect(getReleaseNotes('1.11.2')).toContain('豆瓣图标');
  });
});
