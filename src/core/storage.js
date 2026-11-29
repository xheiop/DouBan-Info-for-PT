// 缓存存储：每条缓存单独占一个 GM 键（`${namespace}/${key}`）。
// 旧版把整个命名空间存成一个大对象，每写一条都要把整个对象序列化一遍，越用越慢；
// 列表页还把对象整份读进内存、写回时整份覆盖，两个标签页同时开列表页，
// 后写的会把先写的新条目全部抹掉。逐条存储后这三个问题都没有了
import { logError } from './log';

const SEPARATOR = '/';
const DAY = 24 * 60 * 60 * 1000;

// 过期判断与各调用方原有的读取逻辑保持一致：只清理带 updateTime 且已过期的条目，
// 没有 updateTime 的老条目（早期版本写入的）调用方视为永不过期，这里也不动
const isExpired = (entry, ttl, now) => !!entry && typeof entry.updateTime === 'number' &&
  now - entry.updateTime >= ttl;

const createStore = (namespace, ttl) => {
  const prefix = `${namespace}${SEPARATOR}`;
  const prunedAtKey = `${namespace}#prunedAt`;
  let ready = false;
  // 旧版的整对象缓存拆成逐条：已有的逐条数据更新，不被旧数据覆盖
  const migrateLegacy = () => {
    const legacy = GM_getValue(namespace);
    if (legacy === undefined) {
      return;
    }
    if (legacy && typeof legacy === 'object') {
      Object.keys(legacy).forEach((key) => {
        if (GM_getValue(prefix + key) === undefined) {
          GM_setValue(prefix + key, legacy[key]);
        }
      });
    }
    GM_deleteValue(namespace);
  };
  // 过期条目每天最多扫一次，避免每个页面都遍历全部键
  const pruneIfDue = (now) => {
    const prunedAt = GM_getValue(prunedAtKey) || 0;
    if (now - prunedAt < DAY) {
      return;
    }
    GM_listValues()
      .filter(key => key.startsWith(prefix))
      .forEach((key) => {
        if (isExpired(GM_getValue(key), ttl, now)) {
          GM_deleteValue(key);
        }
      });
    GM_setValue(prunedAtKey, now);
  };
  const ensureReady = () => {
    if (ready) {
      return;
    }
    ready = true;
    try {
      migrateLegacy();
      pruneIfDue(Date.now());
    } catch (error) {
      // 迁移、清理失败不影响读写，下次页面加载再试
      logError(error);
    }
  };
  return {
    get (key) {
      ensureReady();
      return GM_getValue(prefix + key);
    },
    set (key, value) {
      ensureReady();
      GM_setValue(prefix + key, value);
    },
  };
};

export {
  createStore,
};
