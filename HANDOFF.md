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

## 卡点

- **没有真实页面的存档**：阶段 3（按代码分支准备 fixture）做不了。依赖它的工作都没做：
  - `detail/page.js` 里 `getTorrentTitle` 的 BHD / BLU / HDT 站点名分支改成配置
  - 统一 `MediaInfo` 数据模型（字段对照见 review：chineseTitle/title、average/rating、id/doubanId、导演字符串/数组等），
    随后合并详情页与列表页的两套季条目匹配（`matchSeasonSubject` / `pickListSubject`），统一错误处理约定
  - 页面类型判断只做一次（入口的 `isPtpTop10Page`/`isListPage` 与 `getListPageConfig` 各判断一遍）
  - `replaceNativeInfo`（约 270 行）按步骤拆分、`loadListPoster` 的状态机重写
- **没动的重复**：5 个站点图标设计各不相同（尺寸、造型按各站规范做的），不是简单重复；ANT 先格式化成「片名 [2026]」再拆回年份。
- **没有在真实站点上运行过**：全部验证都是离线的（单测、构建产物比对）。缓存迁移、转义改动需要在装了脚本的浏览器里过一遍。
- avistaz.to、www.torrentleech.org 可达性探测时本地代理 TLS 握手失败，没法判断，保留。

## 发版流程（新）

1. main 上执行 `pnpm release`：本地 lint + 测试 → 选版本号 → 生成 changelog → 提交 → 打 tag 并推送。
2. tag 触发 `.github/workflows/release.yml`：检查 tag 与版本号一致 → lint/测试/构建 → `gh release create` 上传 `.user.js` 和 `.meta.js`。
3. 用户脚本的 `@updateURL` 指向 `releases/latest/download/douban-info-for-pt.meta.js`。
4. 第一次按新流程发版时，`release.js` 会把新版本写进 `dist/douban-info-for-pt.user.js` 一次，给还在用旧更新地址的用户过渡；之后不再改动。

## 待办

1. 在 Tampermonkey 里装 `pnpm build` 的产物，手测：PTP 详情页 / Top10、ANT 详情 / 浏览页 / Top10、TL、BHD 列表页，各一个就地融合站和一个卡片站。重点看：老缓存是否被迁移（存储里 `ids_v2` 等大对象消失、出现 `ids_v2/tt…` 键）、片名和评分显示是否正常。
2. 拿到存档页后：做阶段 3 fixture，再做上面三项。
3. 第一次按新流程发版后：在 Greasy Fork 后台把同步地址改成 `https://github.com/techmovie/DouBan-Info-for-PT/releases/latest/download/douban-info-for-pt.user.js`；确认 Release 附件与 `dist/` 过渡文件都已更新。
4. 可选：TypeScript（先开 `checkJs`），等阶段 5 时再用类型收敛数据模型。
