import { describe, expect, it } from 'vitest';
import { SITE_ADAPTERS, getSiteAdapter } from '../src/sites';
import { addDoubanTitlesToList } from '../src/list/generic';
import { addDoubanTitlesToAntList } from '../src/sites/ant/list';
import { loadSiteConfigs } from '../scripts/site-config';

describe('getSiteAdapter', () => {
  it('没有 adapter 的站点走通用实现', () => {
    const adapter = getSiteAdapter({ siteName: 'BHD' });
    expect(adapter.renderList).toBe(addDoubanTitlesToList);
    expect(typeof adapter.renderDetail).toBe('function');
    expect(adapter.onDetailMissing()).toBeUndefined();
  });

  it('专属实现只覆盖自己实现的部分', () => {
    const ant = getSiteAdapter({ adapter: 'ant' });
    expect(ant.renderList).toBe(addDoubanTitlesToAntList);
    expect(getSiteAdapter({ adapter: 'tl' }).renderList).toBe(addDoubanTitlesToList);
    expect(getSiteAdapter({ adapter: 'ptp' }).onDetailMissing).toBe(SITE_ADAPTERS.ptp.onDetailMissing);
  });

  it('站点配置与改动前的站点名分支一一对应', () => {
    const sites = loadSiteConfigs();
    const adapters = Object.fromEntries(Object.values(sites).map(site => [site.siteName, site.adapter]));
    expect(adapters.PTP).toBe('ptp');
    expect(adapters.ANT).toBe('ant');
    expect(adapters.TL).toBe('tl');
    expect(adapters.BlueBird).toBe('bluebird');
    expect(adapters.HDT).toBe('hdt');
    // 原先按 /PTP/、/ANT/、=== 'TL'、=== 'BlueBird' 判断，其余站点都不带 adapter
    expect(Object.entries(adapters).filter(([, adapter]) => adapter).map(([name]) => name).sort())
      .toEqual(['ANT', 'BlueBird', 'HDT', 'PTP', 'TL']);
    expect(Object.keys(SITE_ADAPTERS).sort()).toEqual(['ant', 'bluebird', 'hdt', 'ptp', 'tl']);
  });
});
