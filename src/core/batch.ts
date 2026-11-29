// 页面条目的批量处理：并发 worker 逐个处理，避开豆瓣限流。
// 批次不重入：首屏批次要一个个过请求闸门，我们自己的插入又会触发 DOM 监听补扫，
// 重入会让同一条目并行处理多遍（评分插两遍、条目详情多打几次接口）。
// 一批处理完再扫一轮，批次期间新出现的条目（切换视图、翻页、筛选）不会漏
interface BatchRunnerOptions<T> {
  // 扫出当前还没处理的条目
  collect: () => T[];
  handle: (item: T) => Promise<void>;
  concurrency: number;
}
const createBatchRunner = <T>({ collect, handle, concurrency }: BatchRunnerOptions<T>) => {
  let running = false;
  return async () => {
    if (running) {
      return;
    }
    running = true;
    try {
      let items = collect();
      while (items.length) {
        const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
          while (items.length) {
            await handle(items.shift() as T);
          }
        });
        await Promise.all(workers);
        items = collect();
      }
    } finally {
      running = false;
    }
  };
};
// 监听整页 DOM 变化，防抖后触发回调（站点脚本重绘列表时一次会产生大量变更）
const observeDomChanges = (callback: () => void, delay = 300) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(callback, delay);
  }).observe(document.body, { childList: true, subtree: true });
};

export {
  createBatchRunner,
  observeDomChanges,
};
