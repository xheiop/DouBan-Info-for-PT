// 简易频控闸门：多个并发调用按 interval 依次错开，不会同时打到豆瓣
const createRequestGate = (interval) => {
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
function gmFetch (url, options = {}) {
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
          reject(Object.assign(new Error(statusText || status), { status }));
        } else {
          resolve(response);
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
