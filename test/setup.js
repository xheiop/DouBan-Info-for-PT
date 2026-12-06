import { beforeEach, vi } from 'vitest';

// userscript 管理器注入的 GM API：存储用内存实现，按 JSON 深拷贝模拟序列化，网络请求默认失败，
// 需要接口数据的用例自行 mock GM_xmlhttpRequest
const store = new Map();
globalThis.GM_getValue = (key, fallback) => (store.has(key) ? JSON.parse(JSON.stringify(store.get(key))) : fallback);
globalThis.GM_setValue = (key, value) => store.set(key, JSON.parse(JSON.stringify(value)));
globalThis.GM_deleteValue = (key) => store.delete(key);
globalThis.GM_listValues = () => Array.from(store.keys());
globalThis.GM_openInTab = vi.fn();
globalThis.GM_registerMenuCommand = vi.fn();
globalThis.GM_xmlhttpRequest = vi.fn((options) => {
  options.onerror?.(new Error(`unexpected request: ${options.url}`));
});

beforeEach(() => {
  store.clear();
  globalThis.GM_xmlhttpRequest.mockClear();
});
