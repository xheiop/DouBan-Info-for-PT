# 重构交接

分支：`t3/project-refactor-review`（基于 main `63510f3`，未推送）。每个提交对应方案里的一个可单独回滚的步骤。

## 已完成

| 提交 | 内容 | 验证 |
|---|---|---|
| `chore(tgx)` | 移除已关站的 tgx.rs | 首页 HTTP 410 "It is gone" |
| `test` | vitest + happy-dom，GM API 内存 mock | 变异检查能抓到改动 |
| `fix` | 外部数据拼 HTML 前统一转义；PTP 面板 `</div` 未闭合 | DOM 单测 |
| `refactor` | `common.js` 机械拆成 21 个模块 | 拆分前后产物 220 个顶层声明逐字比对，只有 fetch→gmFetch 改名 |
| `refactor(list)` | 去掉 `setListTmdb` 注入 | — |
| `perf(cache)` | 缓存逐条存储 + 旧缓存迁移 + 每日清理 | storage 单测 |
| `build(config)` | `virtual:site-config` + 构建期 schema 校验 + `@match` 从 YAML 汇总 | `@match` 集合、运行时配置与改动前一致 |
| `chore(husky)` | pre-commit 真正跑 lint-staged | — |
| `refactor` | PTP Top10 / ANT 列表 / ANT Top10 共用 `createBatchRunner` | batch 单测 |
| `refactor(sites)` | 站点专属逻辑按 YAML `adapter` 字段分派 | sites 单测 |
| `chore(eslint)` | ESLint 9 + neostandard | 零报错 |

## 卡点

- **没有真实页面的存档**：阶段 3（按代码分支准备 fixture）做不了。依赖它的工作都没做：
  - 通用列表页 `addDoubanTitlesToList` 的批处理统一（它的 DOM 监听回调是串行的、没有重入保护，统一会改变时序）
  - `detail/page.js` 里 `getTorrentTitle` 的 BHD / BLU / HDT 站点名分支改成配置
  - 阶段 5：统一 `MediaInfo` 数据模型、合并详情页与列表页的匹配链
- **没有在真实站点上运行过**：全部验证都是离线的（单测、构建产物比对）。缓存迁移、转义改动需要在装了脚本的浏览器里过一遍。
- avistaz.to、www.torrentleech.org 可达性探测时本地代理 TLS 握手失败，没法判断，保留。

## 待办

1. 在 Tampermonkey 里装 `yarn build` 的产物，手测：PTP 详情页 / Top10、ANT 详情 / 浏览页 / Top10、TL、BHD 列表页，各一个就地融合站和一个卡片站。重点看：老缓存是否被迁移（存储里 `ids_v2` 等大对象消失、出现 `ids_v2/tt…` 键）、片名和评分显示是否正常。
2. 拿到存档页后：做阶段 3 fixture，再做上面三项。
3. 可选：TypeScript（先开 `checkJs`），等阶段 5 时再用类型收敛数据模型。
