# CHANGELOG

本文件记录博客项目的页面美化、问题修复与验证结果。按时间倒序排列。

---

## [12] — 构建管线重构与产物压缩

**日期**：2027-01-01
**基线**：`0531ba7`（v11 架构重写）
**类型**：构建管线 + 产物优化（零动效变更）

### 概述

v11 把页面引用从 13 个请求收拢到 4 个，但构建脚本只是把源层原样拼接：产物未压缩、无内容哈希、head 里也没有构建期检查。v12 在**不改变任何动效与页面行为**的前提下，把构建管线补全。

### 改动

- `tools/build-assets.js` 重写：源层拼接后交给 esbuild 压缩（`minify: true`），CSS 与 JS 各按浏览器族产出单文件。
- 保留回归脚本依赖的 `/* layer: xxx */` 与 `/* module: xxx */` 标记注释（置于产物顶部，顺序不变）。
- 剥离 `/*! ... */` 法律注释（原产物中单条头部注释最大 1190 字节）。
- 新增 `assets/dist/manifest.json`：记录 10 个产物的 sha256 前 8 位，为后续缓存策略留出接口。
- 新增 `package.json`（`build` / `check` 脚本）与 `.gitignore`（忽略 `node_modules/`）；esbuild 作为唯一 devDependency。
- 产物文件名保持不变，页面引用方式不变（回归脚本按精确文件名断言，未加查询串）。

### 体积对比（gzip）

| 产物 | v11 | v12 |
|---|---|---|
| `site.css` | 14.3 KB | 9.4 KB |
| `site-apple.css` | — | 9.8 KB |
| `site-ie.css` | — | 6.2 KB |
| `site-online.css` | — | 9.9 KB |
| `app.js` | 10.0 KB | 4.8 KB |
| `app-lite.js` | — | 1.6 KB |
| `device.js` | — | 0.6 KB |
| `ios.js` | — | 0.6 KB |

首屏关键路径合计约 **24.6 KB → 15.4 KB**（`site.css` + `app.js` + `device.js` + `ios.js`）。

### 未改动（回归约束下的有意保留）

- `<head>` 中 `device.js` / `ios.js` / 样式表的顺序由 `check-ios-adapt.js`、`check-mobile-perf.js`、`check-legacy-browser.js` 精确断言，未调整。
- 四个首页变体的内联页面脚本（4.6–8.1 KB）差异较大，未合并。
- CSS 源层的 `@media` 重复块（27 块 / 7 种）合并后仅省 1.1%，未采纳。

### 验证

- `npm run check`：六套回归 **1227 项，0 失败**（usability 708、iOS 172、mobile 111、glow 110、online 48、legacy 78）。
- `npm run build` 可重复生成 10 个产物与 manifest。

---
## [11] — 架构重写与全站性能优化

**日期**：2027-01-01
**基线**：`e8bb158`
**发布**：git tag `v11` / GitHub Release `v11`

### 概述

v10.2 之后陆陆续续修了加载停留、主题切换、干净 URL、卡片悬停和首次下滑动效，但这些改动散落在多个提交里，资源引用也还是每个页面单独挂 5～7 个样式表和最多 6 个脚本。v11 把这些收口成一次正式版本：资源改成"分层源码 + 单文件产物"，删掉不再维护的 PPT、PDF、圣诞树页面与旧文档，清理历史功能留下的死样式；页面功能、视觉和兼容范围保持不变。

### 架构：分层源码 + 构建产物

- 源码仍放在 `assets/`（`index*.css`、`online-base.css`、`aesthetic.css`、`polish.css`、`glow-fx.css`、`compat-android7.css`、`mobile-perf.css`、`ios-adapt.css` 及对应 JS），职责不变。
- 新增 `tools/build-assets.js`，按原来的加载顺序合并出 `assets/dist/`：
  - CSS：`site.css`、`site-apple.css`、`site-legacy.css`、`site-ie.css`、`site-online.css`、`site-online-ie.css`
  - JS：`device.js`（兼容探测 + Android 性能档）、`ios.js`、`app.js`（旧引擎回退 + 增强层 + 光效）、`app-lite.js`（不含增强层，供 IE 首页与游戏页使用）
- 11 个页面统一改为 1 个样式包 + 2～3 个脚本包。首页与在线页外部请求从 13 个降到 4 个，`index-ie` 从 10 个降到 4 个。
- 变体组合保持原样：`index-ie` 不加载 `aesthetic.js`，游戏页用 `app-lite.js` + `site-online.css`，在线 IE 页不含 `polish.css`。

### 性能与体验修复（合并自 v10.2 之后）

- 加载页最短停留由 3000 / 2600ms 统一为 1800ms，Logo 入场动画完整播完即退场；退场动画与 1400 / 1200ms 的移除时序未动。
- 标签页隐藏时通过 `html.fx-paused` 暂停装饰动画；回顶光环只在按钮显示时运行，进度条高光只在页面滚动后运行。
- 卡片悬停不再出现紫色高亮、边框、背景或阴影，只保留位移 / 缩放 / 倾斜反馈；首次下滑进入视口的紫色扫光动画移除。
- 完全移除明暗主题切换：页面按钮、主题状态脚本、`data-theme` / `prefers-color-scheme` 规则、`.theme-toggle` / `.theme-ctl` 样式全部删除，只保留白色主题与原有亮色样式。
- 清理干净 URL：`/index.html`、`/index` 统一回到目录路径；Safari / IE / 旧内核分流后用 `history.replaceState` 把地址栏还原为 `/` 或 `/online/`；站内链接改为 `/`、`/#projects`、`/#contact`、`/online/` 这类写法。
- 页脚新增版本徽标与 Release 图标链接，本次更新为 `v11` 并指向 `releases/tag/v11`。

### 清理无用资源与死代码

- 删除 `ppt/`、`pdf/`、`Christmas/` 与 `docs/` 旧版本文档；README 同步更新，只保留 `docs/v11-更新日志.md` 与 CHANGELOG。
- 删除历史功能遗留的样式与脚本：`fx-spot`、`fx-sweep`、`fx-flash`、`fxBorderFlow`、`loader-bar` / `barFill` / `barSheen`，以及 `aesthetic.js` 中创建这些节点、写入 `--fx-mx` / `--fx-sx` 变量的代码。
- 兼容层里对应的 `.fx-spot`、`.fx-sweep`、`.fx-flash`、`.loader-bar` 选择器一并去掉。

### 对比

| 项目 | v10.2 | v11 |
|---|---|---|
| 首页外部请求（CSS / JS） | 7 + 6 = 13 | 1 + 3 = 4 |
| 首页 CSS 体积（gzip） | 16.5 KB | 14.3 KB |
| 首页 JS 体积（gzip） | 10.6 KB | 10.0 KB |
| 仓库清理 | — | ppt/、pdf/、Christmas/、旧 docs/ |

### 验证

- 六套回归共 **1227 项，0 失败**：usability 708、iOS 172、mobile 111、glow 110、online 48、legacy 78。
- 6 个 CSS 产物花括号平衡；页面引用的产物均存在且包含对应源码层（如 `glow-fx.css`、`ios-adapt.css`、`compat-android7.css`），避免改了源码忘打包。
- 11 个页面行内脚本语法检查通过，`aesthetic.js`、`online-compat.js`、`glow-fx.js` 通过 `node --check`。
- 已知限制：修改 `assets/` 源码后需运行 `node tools/build-assets.js` 再提交；`online/game/hanshuqi/` 函数棋本体未改动。

---

## [10.2] — 全站页面统一美化（Skill: UI Optimizer Team）

**日期**：2026-12-11
**发布提交**：`b7158bb`
**基线提交**：`99bedab`（v10.1 圣诞页性能优化）
**类型**：视觉统一化 + 可达性核验（零功能变更）
**发布**：Git tag `v10.2` 与 GitHub Release `v10.2`

### 概述

由 UI 优化专家团按 W3 Deliver 流程执行：设计师产出统一 token 基线与改法清单、质检专员建立可达性基线与增量验收、工程师按精确规格落地。用户要求「统一美化所有页面、保持功能不变、确保每个页面都能正常打开」。

**核心发现**：全站长期存在三套粉色并存——品牌粉 `#c62e6c`、base 层 `#f5a0b8`、aesthetic.css 后置覆盖的荧光粉 `#ff5fa2`。由于共享层加载顺序，全站实际渲染的是荧光粉，品牌色几乎无处可显；同时存在圆角 20px vs 16px、导航高 68px vs 64px、断点 640px vs 720px 的不一致。

### 页面美化（5 个 CSS 文件，16 处插入 / 16 处删除）

| 文件 | 改动 | 收益 |
|---|---|---|
| `assets/aesthetic.css` | `:root` 与 dark 块的 `--accent` / `--accent-strong` / `--accent-soft` / `--accent-wash` / `--accent-line` / `--accent-shadow` / `--accent-glow` 及 `--fx-wash` / `--fx-glow` / `--fx-halo` / `--fx-sweep-color` 荧光粉基 `rgb(255,95,162)` / `rgb(255,60,140)` → 品牌粉 `rgb(198,46,108)`；暗色 `--accent-strong` → `#e8799f` | 一处带动全站 11 个页面强调色归位；暗色对比度提升 |
| `assets/index.css` | `--bg` → `#fdfbfc`、`--text` → `#1f1d1e`、`--text-2` → `#6b6567`、`--border` → `#f0e6e9`、`--surface-2` → `#fff7fa`、`--radius` 20→16px、`--nav-h` 68→64px | 首页与在线枢纽的配色、圆角、导航高统一；`scroll-padding-top` 随变量自动 90→86px，余量恒 22px |
| `assets/polish.css` | 焦点环（`:4/:5`）、`::selection`（`:11/:12`，易漏项）、滚动条（`:42/:45/:46/:47/:48`）全部收敛到品牌粉/暗粉；`@media(max-width:640px)` → `720px`、`body` 内边距 12px → `var(--gutter)` | 焦点反馈同色系；消除 640–720px 区间 12px + 20px = 32px 的双份内边距 |
| `assets/index-ie.css` | 仅 `:1 :root` 与 `:6 [data-theme=dark]` 的 `--accent` / `--accent-strong` / `--accent-glow` token 收敛 | IE 变体不加载 aesthetic.css/polish.css，此为其唯一 token 色源 |
| `assets/glow-fx.css` | `:21 --glow-pink` RGB 分量 `255,95,162` → `198,46,108`（一处带动 9 处 `var(--glow-pink)` 引用）；`:103` dark hover bloom → `rgba(232,121,159,.17)` | 辉光层与品牌色统一；保留原有光晕形态与透明度 |

### 问题修复

**可达性基线验收结果：无缺陷。** 改动前由质检专员完成全量只读核验：

- 17 个基线页面 HTTP 全部 200（含根路径与 Christmas 隐藏页），无失败
- 293 个本地 `src` / `href` 引用 0 缺失
- 20 个同页锚点全有效、跨页锚点失效 0
- 61 个外链中 60 个 `target=_blank` 均带 `rel="noopener noreferrer"`，异常 target 0
- 三个跳转页（pdf/1、ppt/1、ppt/2）目标均 HTTP 200
- Christmas 入口泄露 0（符合「手动输入地址访问」的设计约束）
- 重复 ID、空 href 均为 0
- 11 个 theme-color meta 属浏览器 UI 属性（P2 观感项），不在本次改动范围

因此本次**没有功能性 bug 需要修复**；改动严格限定于视觉 token 的统一化。

### 影响范围

- **改动文件仅 5 个 CSS**：`assets/aesthetic.css`、`assets/index.css`、`assets/polish.css`、`assets/index-ie.css`、`assets/glow-fx.css`
- **零改动**：所有 HTML 文件、所有 JS 文件（分流脚本 / compat-detect.js / legacy-shims.js / aesthetic.js / ios-adapt.js / mobile-perf.js 等）、`Christmas/` 全部文件、`online/game/hanshuqi/` 独立主题、pdf/ppt 跳转地址
- **视觉保持不变**：品牌粉 `#c62e6c` 色值本身未改，仅扩大其使用范围；hero 渐变、光晕形态、图表、插画、字体全部保留
- **功能保持不变**：四变体 UA 分流、iOS 安全区与分档、Android 渲染预算、legacy/IE 静态兜底、v10 旧浏览器兼容层全部未触碰
- **技术约束**：全库 `oklch` / `color-mix` / `oklab` / `lab` / `lch` 出现次数保持 0；IE 与 legacy 共用样式仅使用 hex/rgba

### 验证结果

| 验证项 | 方法 | 结果 |
|---|---|---|
| 六套回归 | 独立复跑 `tools/` 下全部脚本 | **1,271 checks / 0 failures**（audit-usability 781、check-ios-adapt 165、check-mobile-perf 100、check-glow-fx 102、check-online-compat 46、check-legacy-browser 77） |
| 改动边界 | `git diff --stat` + token 级逐项核对 | 仅 5 个 CSS、16 处插入/16 处删除；无 HTML/JS/Christmas 越界 |
| 逐字节回算 | 用 `git show HEAD:文件` 按 30 条替换反向核对 | 5 个文件全部 byte-identical，CRLF 行尾保持原样 |
| 四项 P0 | 专项复核 | Christmas 入口泄露 0；四变体分流未改；legacy/IE 兜底规则未改；pdf/ppt 跳转未改 |
| 断点一致性 | 静态计算 | 720px 断点下 `body` padding = `var(--gutter)` = 20px，原 32px 叠加已消除；`--nav-h` 64px → `scroll-padding-top` 86px，余量恒 22px |
| 对比度（WCAG） | 静态公式计算 | 亮色 `#c62e6c` on `#fdfbfc` = **5.08:1** PASS AA；白字 on `#c62e6c` = **5.24:1** PASS AA；暗色 `#e8799f` on `#14121a` = **6.78:1** PASS AA。旧 `#ff5fa2` on 白 = 2.83:1 FAIL → 本次为可读性净提升 |
| 语法 | `git diff --check` | clean |
| Phase 4 增量验收 | 质检专员独立复核 | 通过率 92%（11/12）、**P0 = 0**、结论「可上线」；唯一 P2（polish.css:42 滚动条字面量残留）已采纳并补改，补改后字面量 neon 归零 |

### 已知遗留

1. **IE 变体视觉未完全统一**：`assets/index-ie.css` 第 4/5/6 行仍有约 70 处硬编码荧光粉（如 `::selection` 背景、`.nav-brand em` 颜色）。按主理人最小改动裁决保留——该文件为 IE 老内核静态兜底，逐处替换风险高于收益；token 层已收敛，主要渲染路径已使用品牌色。
2. **theme-color meta 未统一**：9 个页面 `#f5a0b8`、2 个 IE 变体 `#ff5fa2`、Christmas 页 `#04070a`。前两者属 HTML 属性（浏览器标签/移动端地址栏色，P2 观感项），超出本次纯 CSS 边界；Christmas 的暗色值属正确设计，不应修改。
3. **像素级视口实测未做**：640–720px 断点的 padding 一致性为静态计算结论，未在真实浏览器视口做像素量测。
4. **运行时 JS 异常未捕获**：本轮可达性核验为静态扫描 + HTTP 层 + 回归脚本，未做真实浏览器的 console 异常监听。

### 未纳入本次范围

- `Christmas/index.html`、`Christmas/pink-tree.html`、`.bak`（上一轮遗留的未跟踪用户文件）
- `online/game/hanshuqi/` 独立主题（editor.css 的 `#22c55e` 等）
- 任何 HTML 文案与结构、跳转地址

---

## [v10.1] — 圣诞树页面性能优化

**日期**：2026-11-29　**提交**：`99bedab`

- CDN 预连接：新增 unpkg / jsdelivr 的 `preconnect`，缩短 Three.js r160 与 MediaPipe 的 DNS/TLS 等待
- ES 模块并行预取：新增 7 条 `modulepreload`，把 importmap 裸说明符的串行依赖发现改为并行请求
- 运行时：`mainGroup.updateMatrixWorld()` 改为仅 `FOCUS` 模式执行，其余模式省去每帧一次冗余递归遍历
- 视觉与交互零变更；六套回归 1,271 项 0 失败
- 详见 [docs/v10.1-圣诞页性能优化日志.md](docs/v10.1-圣诞页性能优化日志.md)

## [v10] — 旧浏览器兼容性修复

**日期**：2026-11-27　**提交**：`d78f653`

- 修复 Edge 2019 / 旧 Chrome 排版错误：`compat-android7.css` 把 flex `gap` 与渐变文字保护错误捆绑在 `@supports not(display:grid)` 内，改为 7 组独立条件
- 新增 `assets/compat-detect.js`（ES3）测量真实 flex gap；`inset` 覆盖扩至 12 个选择器
- 六套回归 1,271 项 0 失败
- 详见 [docs/v10-兼容性修复日志.md](docs/v10-兼容性修复日志.md)

## 更早版本

- `v9` — iOS 渲染分档 + 全设备适配总览，见 [docs/v9-设备适配总览.md](docs/v9-设备适配总览.md)
- `v8.8` — iOS 安全区 + ppt/1 跳转更新，见 [docs/v8.8-iOS适配与跳转更新.md](docs/v8.8-iOS适配与跳转更新.md)
- `v8.7` — 移动端性能优化，见 [docs/v8.7-移动端性能优化.md](docs/v8.7-移动端性能优化.md)
- `v8.6` — 标题修复 + 可用性治理 + Android 7 兼容
- `v8.5` — 条件式光效层，见 [docs/v8.5-更新日志.md](docs/v8.5-更新日志.md)
- `v8.4 Fix` — 老内核兜底，见 [docs/v8.4-Fix-更新报告.md](docs/v8.4-Fix-更新报告.md)
