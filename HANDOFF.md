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
| `build` | yarn → pnpm 12 | 两份产物在模拟 PTP/BHD 页面上输出的 DOM 与存储逐字节相同 |
| `ci(release)` | 改为 GitHub Release 分发，tag 触发发版 workflow | 发版脚本的过渡判断、发版说明提取有单测/离线验证；workflow 没在 GitHub 上跑过 |

### 逐行 review 后的修复（第二轮）

| 提交 | 内容 | 验证 |
|---|---|---|
| `fix(season)` ×2 | 详情页季数解析改用 `parseSeasonNumber`（原正则把年份当季数）；匹配不到不再取检索第一条；换季后链接指向该季 | node 实测原正则；单测 |
| `fix(douban)` | 换季兜底不再按第一季的 IMDb 写缓存；页面解析补上集数、剧集不缓存 | 单测 |
| `fix(detail)` | TMDB 兜底评分不再冒充豆瓣（PTP 用 TMDB 图标显示、ANT 不显示、TL 换 TMDB 牌子）；PTP/ANT/TL 片名链接到片名来源；PTP 组名转义 | DOM 单测 |
| `fix` | TMDB key 无效不再重试；列表页海报缓存补上写入 | 单测 |
| `fix(list)` | 通用列表页首屏与补扫共用批处理，同一行不再处理两遍 | — |
| `fix(card)` | 豆瓣卡片解析成功后才插入容器 | DOM 单测 |
| `fix(btn)` | 片名行链接到片名来源 | — |
| `refactor` ×4 | 命名对齐行为（常量、豆瓣数据层、详情页渲染函数、`containsChinese`、`release-name`）；去重（季后缀、片名比较键、千分位、拷贝样式、占位简介）；日志前缀；错位注释 | lint + 170 个单测；产物在模拟 PTP/BHD 页面跑通 |

就地融合的 11 个站评分模板是豆瓣样式，TMDB 兜底评分在这些站上不显示（需要按站写 TMDB 模板，要真实页面调样式）。

### 第三轮：原先需要真实页面验收的部分

没有站点真实存档，先补了快照测试作为安全网（`test/golden/`：按各站配置构造的最小页面 + mock 接口，
跑完整条流程记录 DOM），每一步重构都要求快照不变，有意改变的行为单独核对后更新快照。

| 提交 | 内容 | 验证 |
|---|---|---|
| `test(golden)` | 就地融合 12 站、详情页流程 15 个场景、列表页 5 个场景的快照；详情页流程挪到 `detail/page-flow.js` | — |
| `refactor(detail)` | 种子标题取法改由配置（BHD `titleDom`、HDT `documentTitleStrip`），删掉站点名分支 | 快照不变 |
| `refactor` | 页面类型只在 `page-type.js` 的 `detectPage` 判断一次 | 按各站真实配置的路由单测 |
| `refactor(native)` | `replaceNativeInfo` 按步骤拆分 | 就地融合快照不变 |
| `refactor(poster)` | 海报加载改为「候选来源 + 优先级」，修两处提前收起海报格 | 9 个行为测试，旧实现只在两个修复点上不同 |
| `refactor(media)` | 统一影片信息结构（`media/model.js`），旧缓存读出时转换；详情页与列表页共用 `findSeasonSubject` | 电影场景快照不变；剧集按预期换到第四季（原先拼错检索词永远匹配不到）；打包产物在模拟页面上输出逐字节相同 |

### 第四轮：源码改为 TypeScript

| 提交 | 内容 | 验证 |
|---|---|---|
| `refactor(ts)` | `src/` 与构建配置改为 `.ts`，`strict` 模式；`pnpm typecheck`（CI、发版 workflow、`pnpm release` 都会跑）；ESLint 开 typescript-eslint | 类型检查零报错；253 个测试通过；新旧产物在模拟 PTP/BHD 页面上输出逐字节相同 |

数据结构集中在这几处：
- `src/media/model.ts`：影片信息 `MediaInfo`、旧缓存形状 `LegacyMediaInfo`
- `src/types/site-config.ts`：站点配置 `SiteConfig`。`scripts/site-config.ts` 的校验字段表由它推出来，
  两边字段对不上时类型检查报错；`layout`、`titleYear`、`popupTheme`、`replaceRatingPosition` 改成枚举校验
- `src/types/detail.ts`：详情页链接 `DetailLinks`、站点适配器 `SiteAdapter`
- `src/release-name.ts`：发行名解析结果 `ParsedRelease` / `ReleaseInfo`
- `src/douban/api.ts`、`src/tmdb.ts`：两个数据源的接口响应（只列用到的字段）、TMDB 条目 `TmdbInfo`、各缓存条目

测试（`test/`）仍是 JS：夹具故意用残缺对象和旧缓存形状，写成 TS 要么到处断言，要么失去意义。

## 卡点

- **没有在真实站点上运行过**：所有验证都是离线的。快照里的页面是按配置构造的，不是站点真实结构；
  快照只保证重构前后同样输入的输出一致，不保证与真实站点吻合。
- avistaz.to、www.torrentleech.org 可达性探测时本地代理 TLS 握手失败，没法判断，保留。
- **没动的**：5 个站点图标设计各不相同（尺寸、造型按各站规范做的），不是简单重复；ANT 先格式化成「片名 [2026]」再拆回年份。
- 就地融合的 11 个站评分模板是豆瓣样式，TMDB 兜底评分在这些站上不显示（需要按站写 TMDB 模板，要真实页面调样式）。

## 发版流程（新）

1. main 上执行 `pnpm release`：本地 lint + 测试 → 选版本号 → 生成 changelog → 提交 → 打 tag 并推送。
2. tag 触发 `.github/workflows/release.yml`：检查 tag 与版本号一致 → lint/测试/构建 → `gh release create` 上传 `.user.js` 和 `.meta.js`。
3. 用户脚本的 `@updateURL` 指向 `releases/latest/download/douban-info-for-pt.meta.js`。
4. 第一次按新流程发版时，`release.js` 会把新版本写进 `dist/douban-info-for-pt.user.js` 一次，给还在用旧更新地址的用户过渡；之后不再改动。

## 待办

1. 在 Tampermonkey 里装 `pnpm build` 的产物，手测：PTP 详情页 / Top10、ANT 详情 / 浏览页 / Top10、TL、BHD 列表页，各一个就地融合站和一个卡片站，再挑一个剧集的非第一季种子。重点看：老缓存是否被迁移（存储里 `ids_v2` 等大对象消失、出现 `ids_v2/tt…` 键）、片名和评分显示是否正常、剧集是否换到对应季、列表页悬浮面板海报。
2. 拿到站点存档页后：把 `test/golden/pages.js` 里构造的页面换成真实页面，重新生成快照并逐一核对。
3. 第一次按新流程发版后：在 Greasy Fork 后台把同步地址改成 `https://github.com/techmovie/DouBan-Info-for-PT/releases/latest/download/douban-info-for-pt.user.js`；确认 Release 附件与 `dist/` 过渡文件都已更新。
