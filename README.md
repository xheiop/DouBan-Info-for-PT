# Douban-Info-for-PT

为国外 PT（Private Tracker）站点补充豆瓣中文信息的用户脚本。在不改动站点原有内容的前提下，补上**中文片名**、**中文简介**、**豆瓣评分**与**豆瓣入口按钮**。目前适配 **21 个站点**。

**主要功能**
- **中文片名**：详情页跟在原片名旁，列表页加在原标题下方，点击跳转豆瓣条目。
- **中文简介**：替换或补充站点原英文简介；没有中文简介时保留原文。
- **豆瓣评分**：沿用站点自身的评分样式，点击跳转豆瓣条目。
- **豆瓣入口按钮**：加在站点 TMDB / IMDb 外链按钮那一排。
- **列表页悬浮窗**：光标停在标题上弹出豆瓣简介面板（海报、评分、中文片名、简介、类型）。
- **PTP / ANT 榜单页**：Top 10 / Top 100 / Top 250 与 PTP 浏览页同样补中文片名与豆瓣评分。
- **PTP 额外优化**：种子表显示上传组名；预告片改为菜单栏里的 `[Trailer]` 链接。
- **TMDB 兜底**（可选）：豆瓣缺中文片名 / 简介 / 海报时由 TMDB 补齐。
- **OMDb 评分**（可选）：补充站点缺少的 IMDb 评分。

## 安装

[Greasy Fork 安装地址](https://greasyfork.org/zh-CN/scripts/410851-douban-info-for-pt)

也可以从 [GitHub Release](https://github.com/techmovie/DouBan-Info-for-PT/releases/latest/download/douban-info-for-pt.user.js) 直接安装最新版本。

## 支持站点

> 所有站点的详情页都支持中文片名与中文简介。「入口按钮」指外链按钮行里的豆瓣按钮。

| 站点 | 详情页 | 种子列表页 | 豆瓣评分 | 入口按钮 | 列表页悬浮窗 |
|---|:---:|:---:|:---:|:---:|:---:|
| BHD | ✓ | ✓ | ✓ | ✓ | ✓ |
| BLU | ✓ | ✓ | ✓ | ✓ | ✓ |
| BTN | ✓ | ✓ | ✓ | ✓ | ✓ |
| ACM | ✓ | ✓ | ✓ | ✓ | ✓ |
| FL | ✓ | ✓ | ✓ | ✓ | ✓ |
| HDF | ✓ | ✓ | ✓ | ✓ | ✓ |
| IPT | ✓ | ✓ | ✓ | ✓ | ✓ |
| iTS | ✓ | ✓ | ✓ | ✓ | ✓ |
| AR | ✓ | ✓ | — | ✓ | ✓ |
| HDB | ✓ | ✓ | ✓ | — | ✓ |
| HDS | ✓ | ✓ | ✓ | — | ✓ |
| HDT | ✓ | ✓ | ✓ | — | ✓ |
| ANT | ✓ | ✓ | ✓ | — | ✓ |
| PTP | ✓ | ✓ | ✓ | ✓ | ✓ |
| TL | ✓ | ✓ | ✓ | — | ✓ |
| BlueBird | ✓ | ✓ | ✓ | — | ✓ |
| Aither | 豆瓣卡片 | — | 卡片内 | — | — |
| AvistaZ | 豆瓣卡片 | — | 卡片内 | — | — |
| KG | 豆瓣卡片 | — | 卡片内 | — | — |
| PHD | 豆瓣卡片 | — | 卡片内 | — | — |
| SC | 豆瓣卡片 | — | 卡片内 | — | — |

「豆瓣卡片」站点在详情页插入一块统一的信息卡片（片名 / 简介 / 评分 / 入口）。

## 效果展示

> 点击展开查看截图。

<details>
<summary>详情页</summary>

- **BHD**：标题行中文片名，外链按钮行增加 DOUBAN，简介替换为中文。

![](/assets/detail-bhd.jpg)

- **BLU**：中文片名、豆瓣评分、中文简介。

![](/assets/detail-blu.jpg)

- **PTP**：评分栏加入豆瓣评分，简介替换为中文，并补充导演 / 类型 / 国家 / 语言 / 时长等信息。

![](/assets/detail-ptp.jpg)

</details>

<details>
<summary>种子列表页</summary>

每个资源的原标题下方增加中文片名。剧集会带上季集信息，例如：

- 电影：`宇宙巨人：希曼崛起 (2026)`
- 剧集单集：`中央情报局 第二季 第4集 (2026)`
- 剧集整季：`妄想代理人 第一季 全13集 (2004)`

- **BTN**

![](/assets/list-btn.jpg)

- **PTP Cover 视图**

![](/assets/list-ptp-cover.jpg)

- **PTP List 视图**

![](/assets/list-ptp-list.jpg)

- **PTP Compact list 视图**

![](/assets/list-ptp-compact.jpg)

</details>

<details>
<summary>列表页悬浮窗</summary>

光标停在标题上，弹出豆瓣简介面板，替代站点原有的悬浮简介。

![](/assets/popup-btn.jpg)

PTP 的悬浮窗在换成中文的同时，保留站点原有的清晰度等信息：

![](/assets/popup-ptp.jpg)

</details>

<details>
<summary>PTP / ANT 榜单页</summary>

PTP 的 Top 10 / Top 100 / Top 250 与浏览页（Cover、Huge、List、Compact list 四种视图），以及 ANT 的 Top 10 / Top 100 / Top 250 海报网格，都会补上中文片名与豆瓣评分，悬浮时显示中文简介。

![](/assets/ptp-top10.jpg)

</details>

### PTP 预告片

PTP 详情页内嵌的 YouTube 播放器在国内无法播放，脚本将其移除，改为在片名下方菜单栏 `[Subscribe]` 旁加一个 `[Trailer]` 链接，点击在新窗口打开 YouTube 预告片。

## 可选配置

以下两项都在脚本管理器（Tampermonkey / Violentmonkey / Stay 等）的脚本菜单里设置。填入后刷新页面生效，留空保存即可清除。Key 只保存在本地浏览器中。

### TMDB 兜底

豆瓣缺少中文片名、简介或海报时，由 [TMDB](https://www.themoviedb.org/) 补齐；两边都没有中文时保留站点原文。

在 [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api) 申请凭据（API Read Access Token 或 API Key 均可），然后点击菜单 **设置 TMDB API Key（豆瓣兜底）** 填入。未配置时不会使用 TMDB。

### OMDb IMDb 评分

站点缺少 IMDb 评分时，由 OMDb 补充评分和投票人数。

在 [OMDb](https://www.omdbapi.com/apikey.aspx) 申请 API Key，然后点击菜单 **设置 OMDb API Key（IMDb 评分）** 填入。菜单里的 **检查 OMDb 连接与评分** 可在详情页检查 Key 是否可用。
