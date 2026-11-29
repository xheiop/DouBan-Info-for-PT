// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import siteConfig from '../scripts/site-config.js';

const sites = siteConfig.loadSiteConfigs();
let currentSite = null;
vi.mock('../src/const', async (importOriginal) => ({
  ...(await importOriginal()),
  get CURRENT_SITE_INFO () {
    return currentSite;
  },
}));
const { getTorrentTitle } = await import('../src/detail/page');

describe('getTorrentTitle', () => {
  it('BHD：信息表 Name 一行', () => {
    currentSite = sites['beyond-hd.me'];
    document.body.innerHTML = '<table class="dotborder"><tr><td>Uploaded</td><td>x</td></tr><tr><td>Name</td><td>The Boys S04 2160p</td></tr></table>';
    expect(getTorrentTitle()).toBe('The Boys S04 2160p');
  });

  it('HDT：页面标题去掉站点名', () => {
    currentSite = sites['hd-torrents.org'];
    document.title = 'HD-Torrents.org - The Boys S04 1080p';
    expect(getTorrentTitle()).toBe('The Boys S04 1080p');
  });

  it('其他站点按 titleDom 取', () => {
    currentSite = sites['blutopia.cc'];
    document.body.innerHTML = '<h1 class="torrent__name">Show S02 1080p</h1>';
    expect(getTorrentTitle()).toBe('Show S02 1080p');
  });

  it('没有配置时返回空串', () => {
    currentSite = { siteName: 'X' };
    expect(getTorrentTitle()).toBe('');
  });
});
