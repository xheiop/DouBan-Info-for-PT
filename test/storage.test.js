import { afterEach, describe, expect, it, vi } from 'vitest';
import { createStore } from '../src/core/storage';

const DAY = 24 * 60 * 60 * 1000;
const TTL = 30 * DAY;

afterEach(() => {
  vi.useRealTimers();
});

describe('createStore', () => {
  it('每条缓存单独一个 GM 键', () => {
    const store = createStore('ns', TTL);
    store.set('a', { value: 1, updateTime: Date.now() });
    store.set('b', { value: 2, updateTime: Date.now() });
    expect(GM_getValue('ns/a').value).toBe(1);
    expect(GM_getValue('ns/b').value).toBe(2);
    expect(GM_getValue('ns')).toBeUndefined();
  });

  it('写一条不会覆盖另一个标签页同时写入的其他条目', () => {
    const tabA = createStore('ns', TTL);
    const tabB = createStore('ns', TTL);
    tabA.get('warmup');
    tabB.get('warmup');
    tabA.set('fromA', { updateTime: Date.now() });
    tabB.set('fromB', { updateTime: Date.now() });
    expect(tabA.get('fromB')).toBeTruthy();
    expect(tabB.get('fromA')).toBeTruthy();
  });

  it('旧版整对象缓存拆成逐条后删除', () => {
    const now = Date.now();
    GM_setValue('ns', { tt1: { doubanId: '1', updateTime: now }, 'detail:2': { detail: {}, updateTime: now } });
    const store = createStore('ns', TTL);
    expect(store.get('tt1').doubanId).toBe('1');
    expect(store.get('detail:2')).toEqual({ detail: {}, updateTime: now });
    expect(GM_getValue('ns')).toBeUndefined();
  });

  it('迁移时已有的逐条数据不被旧数据覆盖', () => {
    GM_setValue('ns/tt1', { doubanId: 'new', updateTime: Date.now() });
    GM_setValue('ns', { tt1: { doubanId: 'old', updateTime: Date.now() } });
    expect(createStore('ns', TTL).get('tt1').doubanId).toBe('new');
  });

  it('旧值不是对象时直接丢弃', () => {
    GM_setValue('ns', 'garbage');
    createStore('ns', TTL).get('x');
    expect(GM_getValue('ns')).toBeUndefined();
  });

  it('清理过期条目，没有 updateTime 的老条目与其他命名空间不动', () => {
    vi.useFakeTimers();
    const now = new Date('2026-11-29T00:00:00Z').getTime();
    vi.setSystemTime(now);
    GM_setValue('ns/old', { updateTime: now - TTL - 1 });
    GM_setValue('ns/fresh', { updateTime: now - TTL + DAY });
    GM_setValue('ns/legacy', { doubanId: '1' });
    GM_setValue('other/old', { updateTime: 0 });
    GM_setValue('tmdb_api_key', 'secret');
    createStore('ns', TTL).get('x');
    expect(GM_getValue('ns/old')).toBeUndefined();
    expect(GM_getValue('ns/fresh')).toBeTruthy();
    expect(GM_getValue('ns/legacy')).toBeTruthy();
    expect(GM_getValue('other/old')).toBeTruthy();
    expect(GM_getValue('tmdb_api_key')).toBe('secret');
  });

  it('清理每天最多一次', () => {
    vi.useFakeTimers();
    const now = new Date('2026-11-29T00:00:00Z').getTime();
    vi.setSystemTime(now);
    createStore('ns', TTL).get('x');
    GM_setValue('ns/old', { updateTime: 0 });
    vi.setSystemTime(now + DAY - 1);
    createStore('ns', TTL).get('x');
    expect(GM_getValue('ns/old')).toBeTruthy();
    vi.setSystemTime(now + DAY);
    createStore('ns', TTL).get('x');
    expect(GM_getValue('ns/old')).toBeUndefined();
  });
});
