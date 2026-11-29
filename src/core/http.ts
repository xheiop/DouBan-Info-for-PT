// 简易频控闸门：多个并发调用按 interval 依次错开，不会同时打到豆瓣
const createRequestGate = (interval: number) => {
  let nextSlot = 0;
  return async () => {
    const now = Date.now();
    const slot = Math.max(now, nextSlot);
    nextSlot = slot + interval;
    if (slot > now) {
      await new Promise(resolve => setTimeout(resolve, slot - now));
    }
  };
};

// 请求失败时抛出的错误：status 是 HTTP 状态码（网络错误、超时没有）
export type HttpError = Error & { status?: number };
type FetchOptions = Omit<GmXmlhttpRequestOption<'text' | 'json'>, 'url' | 'onload' | 'onerror' | 'ontimeout'>;

// 响应体的结构由调用方按接口声明（T）；接口返回什么脚本并不能保证，取字段时仍要判空
function gmFetch<T = unknown> (url: string, options: FetchOptions = {}): Promise<T> {
  return new Promise((resolve, reject) => {
    GM_xmlhttpRequest({
      method: 'GET',
      url,
      responseType: 'json',
      ...options,
      onload: (res) => {
        const { statusText, status, response } = res;
        if (status !== 200) {
          // 状态码挂到错误上：调用方要区分「确定没有条目（404）」与网络抖动，
          // 前者重试没有意义
          reject(Object.assign(new Error(statusText || String(status)), { status }));
        } else {
          resolve(response as T);
        }
      },
      ontimeout: () => {
        reject(new Error('timeout'));
      },
      onerror: (error) => {
        reject(error);
      },
    });
  });
}
export {
  createRequestGate,
  gmFetch,
};
