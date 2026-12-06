import { describe, expect, it } from 'vitest';
import { createBatchRunner } from '../src/core/batch';

const tick = () => new Promise(resolve => setTimeout(resolve, 0));

describe('createBatchRunner', () => {
  it('并发数不超过上限，全部条目都处理', async () => {
    let active = 0;
    let peak = 0;
    const done = [];
    let pending = [1, 2, 3, 4, 5, 6, 7];
    const run = createBatchRunner({
      collect: () => { const items = pending; pending = []; return items; },
      handle: async (item) => {
        active++;
        peak = Math.max(peak, active);
        await tick();
        done.push(item);
        active--;
      },
      concurrency: 3,
    });
    await run();
    expect(peak).toBe(3);
    expect(done.sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('批次进行中再次调用直接返回，不重入', async () => {
    let calls = 0;
    let pending = [1, 2];
    const run = createBatchRunner({
      collect: () => { const items = pending; pending = []; return items; },
      handle: async () => { calls++; await tick(); },
      concurrency: 1,
    });
    const first = run();
    await run();
    await first;
    expect(calls).toBe(2);
  });

  it('一批处理完再扫一轮，补上批次期间新出现的条目', async () => {
    const batches = [[1, 2], [3], []];
    const done = [];
    const run = createBatchRunner({
      collect: () => batches.shift() || [],
      handle: async (item) => { done.push(item); },
      concurrency: 5,
    });
    await run();
    expect(done).toEqual([1, 2, 3]);
  });

  it('出错后释放锁，下次调用还能跑', async () => {
    let fail = true;
    let pending = [1];
    const run = createBatchRunner({
      collect: () => { const items = pending; pending = []; return items; },
      handle: async () => {
        if (fail) {
          fail = false;
          throw new Error('boom');
        }
      },
      concurrency: 1,
    });
    await expect(run()).rejects.toThrow('boom');
    pending = [2];
    await expect(run()).resolves.toBeUndefined();
  });
});
