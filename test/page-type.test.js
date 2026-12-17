import { describe, expect, it } from 'vitest';
import { loadSiteConfigs } from '../scripts/site-config';
import { detectPage } from '../src/page-type';

const sites = loadSiteConfigs();
const at = (host, url) => {
  const { pathname, search } = new URL(url, `https://${host}`);
  return detectPage(sites[host], { pathname, search });
};

describe('detectPage', () => {
  it.each([
    ['passthepopcorn.me', '/top10.php', 'ptpTop10'],
    ['passthepopcorn.me', '/torrents.php?order_by=time', 'ptpTop10'],
    ['passthepopcorn.me', '/torrents.php?id=1', 'detail'],
    ['passthepopcorn.me', '/requests.php?action=view&id=1', 'detail'],
    ['passthepopcorn.me', '/', 'ptpHome'],
    ['passthepopcorn.me', '/index.php', 'ptpHome'],
    ['passthepopcorn.me', '/?foo=1', 'ptpHome'],
    ['passthepopcorn.me', '/forums.php', 'detail'],
    ['bluebird-hd.org', '/browse.php', 'list'],
    ['bluebird-hd.org', '/details.php?id=1', 'detail'],
    ['bluebird-hd.org', '/', 'home'],
    ['bluebird-hd.org', '/index.php', 'home'],
    ['anthelion.me', '/top10.php', 'antTop10'],
    ['anthelion.me', '/torrents.php', 'list'],
    ['anthelion.me', '/torrents.php?id=5', 'detail'],
    ['beyond-hd.me', '/torrents', 'list'],
    ['beyond-hd.me', '/torrents/x.123', 'detail'],
    ['hd-space.org', '/index.php?page=torrents', 'list'],
    ['hd-space.org', '/index.php?page=torrent-details&id=abc', 'detail'],
    ['alpharatio.cc', '/torrents.php?searchstr=x', 'list'],
    ['alpharatio.cc', '/torrents.php?id=7', 'detail'],
    ['karagarga.in', '/details.php?id=1', 'detail'],
  ])('%s%s → %s', (host, url, type) => {
    expect(at(host, url).type).toBe(type);
  });

  it('列表配置：Top10 页用 top10，其余用 listPage', () => {
    expect(at('anthelion.me', '/top10.php').listConfig).toBe(sites['anthelion.me'].top10);
    expect(at('anthelion.me', '/torrents.php').listConfig).toBe(sites['anthelion.me'].listPage);
    // PTP 的影片浏览页与 Top10 同结构，但悬浮面板配置原本就不取 top10
    expect(at('passthepopcorn.me', '/torrents.php').listConfig).toEqual({});
  });

  it('不支持的站点', () => {
    expect(detectPage(null, { pathname: '/' })).toEqual({ type: null, listConfig: {} });
  });
});
