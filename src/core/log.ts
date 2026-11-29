// 脚本自己的日志统一带前缀，跑在站点页面上时能和站点自己的输出区分开
const LOG_PREFIX = '[douban-info-for-pt]';
const logError = (...args: unknown[]) => console.log(LOG_PREFIX, ...args);

export {
  logError,
};
