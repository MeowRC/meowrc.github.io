# CHANGELOG

本文件记录博客项目的页面美化、问题修复与验证结果。按时间倒序排列。

---

## [Unreleased] — 日常性能优化（运行时开销与加载停留）

**日期**：2026-12-31
**基线提交**：`ab6325c`（v10.2）
**类型**：运行时性能优化（视觉与交互不变，零功能变更）

### 改动

| 文件 | 改动 | 收益 |
|---|---|---|
| `index.html` | 加载页最短停留 `HOLD` 3000 → 1800ms | 与 1.6s `fxLogoIn` 入场动画对齐，首屏可见提前约 1.2s，加载层全屏动画与退出动画占用时长同步缩短；退场动画与移除时序未改 |
| `index-apple.html` | 加载页停留 3000 → 1800ms | 同上（`logoIn` 1.25s 完整播完），首屏提前约 1.2s |
| `index-ie.html`、`index-legacy.html` | 加载页停留 2600 → 1800ms | 同上，老旧/IE 变体首屏提前约 0.8s |
| `assets/aesthetic.js` | 新增 `visibilitychange` 监听，切换 `<html class="fx-paused">`；`initScrollFx` 进度条参数改名并在滚动时切换 `is-active` 类 | 标签页隐藏时暂停全部装饰动画；进度条高光仅在离开页面顶部后运行 |
| `assets/aesthetic.css` | 新增 `html.fx-paused *`（含伪元素）`animation-play-state: paused !important`；`.to-top::after` 的 `fxRing` 移至 `.to-top.show::after`；`.fx-progress::after` 的 `fxProgSheen` 移至 `.fx-progress.is-active::after` | 消除回顶按钮隐藏期间、顶部静置期间的常驻无限动画；对未运行 `aesthetic.js` 的移动端 / legacy 页面同样生效（不再空转） |
| `assets/glow-fx.js` | 增加 `data-ios-tier="lite"` 提前返回；`findCard` 从每次 `mousemove` 移至 rAF `flush` 内每帧一次 | 补齐 v9 iOS lite 档门控（避免 lite 机型重新启用 `body::before` / 文字脉冲等持续光效）；高频指针移动时减少 DOM 匹配次数 |

### 影响范围

- 仅涉及根路径 4 个首页变体与共享增强资产（`aesthetic.js/css`、`glow-fx.js`）。
- 未改动 `Christmas/`、`online/game/hanshuqi/`、`online/*` 业务页与 `ppt/1`、`ppt/2`、`pdf/1` 跳转页。
- 现代桌面（`data-glow="on"`）、iOS full 档与 Android 移动端的既有渲染预算策略保持不变。

### 验证

- `node --check`：`aesthetic.js`、`glow-fx.js`、`online-compat.js` 均通过；CSS 花括号平衡。
- 六套回归测试共 **1271 项，0 失败**：`audit-usability`(781)、`check-ios-adapt`(165)、`check-mobile-perf`(100)、`check-glow-fx`(102)、`check-online-compat`(46)、`check-legacy-browser`(77)。
- Edge headless 实测：首页加载完成后 `#loader` 已移除、`data-glow="on"`、`.fx-aurora` / `.fx-progress` 正常创建、无 `fx-paused` 残留；`visibilitychange` 可正确切换 `fx-paused`。
- 计算样式核验：`.fx-progress::after` 默认 `animation-name: none`、加 `is-active` 后为 `fxProgSheen`；`.to-top::after` 默认 `none`、加 `show` 后为 `fxRing`；`html.fx-paused` 下两者与 `.fx-aurora i` 均为 `paused`。
- glow 门控 vm 核验：modern → `on`；iOS lite → 未启用；iOS full → `on`。

### 已知说明

- 加载页最短停留改为 1800ms 属于有意调整（完整保留 Logo 入场动画）；如需更长品牌停留，仅需调整各变体的 `HOLD` / 延时字面量。
- 本轮未新增 git tag 与 GitHub Release。

### 追加：页脚版本号与 Release 入口（2026-12-31）

- 在 10 个页面的 `.footer` 中新增 `.footer-meta`：显示当前发布版本徽标 `v10.2`，旁附圆形标签图标链接，指向 `https://github.com/MeowRC/meowrc.github.io/releases/tag/v10.2`（新窗口打开并带 `rel="noopener noreferrer"`，含 `aria-label` 与 `title` 可访问名称）。
- 覆盖页面：`index.html`、`index-apple.html`、`index-ie.html`、`index-legacy.html`、`online/index.html`、`online/index-apple.html`、`online/index-ie.html`、`online/index-legacy.html`、`online/download/index.html`、`online/music/index.html`。
- 样式写入 `index.css`、`index-apple.css`、`index-legacy.css`、`online-base.css`（跟随主题变量，亮/暗色自动适配）与 `index-ie.css`（IE 不支持 CSS 变量，采用硬编码配色及 `[data-theme=dark]` 覆盖）；仅使用 `inline-block` + `margin`，未引入 flex `gap`/`inset`，无需扩展旧引擎回退。
- 验证：六套回归 **1281 项，0 失败**；Edge headless 渲染 DOM 核验 `index.html`、`online/index.html`、`online/download/index.html` 页脚均包含版本徽标与 Release 链接；亮/暗色截图核验布局居中、徽标与图标对齐正常。
- 未改动 `online/game/`（原有页面无 footer 结构）、`Christmas/` 与跳转页。

### 追加：移除明暗自动切换，全站默认白天模式（2026-12-31）

- 移除全部 11 个页面的按时间（`getHours`）与按系统（`prefers-color-scheme`）自动切换逻辑、`setInterval` 轮询及 `visibilitychange` 复查；页面加载时不再自动变为暗色。
- 默认主题固定为 `light`；各页 `<html data-theme="light">` 保持为初始状态。
- 手动主题按钮保留：用户主动点击切换亮/暗仍可用并持久化，读写键迁移至 `themePref`（旧键 `theme` / `themeAt` 不再读取，避免历史残留导致首次打开即暗色）；移除 6 小时 TTL 过期后的自动回退。
- `online/game/index.html`：删除「自动」模式按钮及自动判定逻辑，主题控件只保留「亮 / 暗」，默认亮色；游戏页手动偏好存储键迁移至 `game-theme-pref`。
- `assets/online-compat.js`（旧引擎回退层）：手动切换写入同步改为 `themePref`。
- 验证：六套回归 **1280 项，0 失败**（usability 790、iOS 165、mobile 100、glow 102、online 46、legacy 77）；11 个页面行内脚本 `node --check` 全部通过；Edge headless 在当前夜间时段（20:00 后）实测 11 页均渲染 `data-theme="light"`；旧键 `theme=dark` 被忽略仍为亮色，`themePref=dark` 手动偏好可保持暗色，游戏页默认仅「亮/暗」两按钮且 `aria-pressed` 正确。

### 追加：清理首页与站内链接的多余 index 后缀（2027-01-01）

**根因**：① 首页/在线枢纽的 UA 分流脚本在目录 URL（`/`、`/online/`）下判断“当前是否为目标变体”失败，执行 `location.replace('index.html')`，把地址栏改写成 `/index.html`、`/online/index.html`；② GitHub Pages 对 `/index`、`/online/index` 也直接返回对应 `index.html`（200），地址栏保留 `/index`；③ 站内导航/返回链接写死了 `index.html`（如 `../index.html#projects`、`/online/index.html`）。

**调整**：
- 8 个枢纽页（4 首页变体 + 4 `online/` 变体）分流脚本：目录 URL 默认命中 `index.html` 变体，不再重写成 `/index.html`；访问 `/index.html`、`/index` 时先 `location.replace` 到目录 URL（保留 query/hash）；Safari/IE/旧内核分流到 `index-apple.html` 等变体后，用 `history.replaceState` 将地址栏还原为 `/` 或 `/online/`（不刷新页面，刷新时重新路由）。
- `online/download/`、`online/music/`、`online/game/` 增加同款 `/index(.html)` → 目录 URL 规范化脚本。
- 站内链接全部改为干净写法：首页用 `/`，锚点用 `/#projects`、`/#contact`，在线枢纽用 `/online/`；移除 `index.html`、`index-apple.html`、`index-ie.html`、`index-legacy.html` 等站内 href。
- 无需修改任何服务器配置：GitHub Pages 静态托管天然支持目录 `index.html`（`/`、`/online/` 直接返回对应 index.html 且不改写地址栏），项目内不存在需调整的反向代理/重写配置。
- `tools/audit-usability.js`：跨页锚点解析支持目录 URL（`/#projects` → `index.html`），并新增「内部链接不得指向 index*.html」「枢纽页须含规范化与 replaceState 掩盖逻辑」回归检查（790 → 820 项）。

**验证**：六套回归合计 **1310 项，0 失败**（usability 820、iOS 165、mobile 100、glow 102、online 46、legacy 77）；11 页 40 段行内脚本语法通过；路由逻辑沙箱单元测试 21 组场景全部通过（现代 `/` 不跳转、`/index.html` 与 `/index` → `/`、`/online/index` → `/online/`、Safari/IE/legacy 分流与回填 `/` `/online/`、query/hash 保留）；本地模拟 GitHub Pages `/index` 行为的服务上抓取 7 个唯一站内链接全部 200 且无 index 后缀。已知限制：不支持 `history.replaceState` 的极老浏览器（如 IE9）在变体分流后地址栏仍显示变体文件名，但页面与链接访问不受影响。

### 追加：移除卡片悬停的紫色高亮 / 边框 / 背景 / 阴影（2027-01-01）

- **路由与光效层**：`assets/glow-fx.css` 删除卡片跟随指针的径向高亮背景（亮/暗两套）与悬停辉光阴影；`glow-fx.js` 移除卡片命中追踪与 `--gx/--gy` 写入，仅保留页面级指针光晕（减少每帧布局读取）。`assets/aesthetic.css` 移除 `[data-fx]:hover>.fx-spot` 紫色径向高亮、`[data-fx]:hover` 流光边框/底色/阴影、悬停图标光晕以及 3D 倾斜时的紫色投影（保留倾斜位移反馈）。
- **基础样式层**：`index.css` / `index-apple.css` / `index-ie.css` / `index-legacy.css` 的 `.card:hover` 仅保留位移（`translateY` / `top`），去除 `border-color` 与 `box-shadow`；移除 `.post:hover::before`、`.project:hover::after`、`.post:hover .post-title` 的悬停紫色强调条与标题变色；`.project:hover .icon-badge/project-icon`、`.contact-row:hover .icon-badge/contact-icon` 仅保留缩放/旋转，去除粉色投影。`online-base.css` 的 `.dl-card:hover`、`.hub-card:hover` 同样仅保留位移，移除 `.dl-card:hover::before`、`.hub-card:hover::after` 强调条、边框与阴影；`hub-go` 箭头位移保留。
- **其他层**：`polish.css` 删除 `article.card:hover,.card:hover` 的大阴影规则；`online/game/index.html` 内联 `.card:hover` 去除阴影与边框。
- **回归**：`tools/audit-usability.js` 新增卡片悬停断言（跨 8 个样式文件与游戏页：`.card/.dl-card/.hub-card` 悬停规则不得出现 `box-shadow/border-color/background/color`，且强调条、标题变色、`fx-spot`、glow 卡片光晕不得回归），检查项 820 → 853。

**验证**：六套回归合计 **1343 项，0 失败**（usability 853、iOS 165、mobile 100、glow 102、online 46、legacy 77）；全部 CSS 花括号平衡、`glow-fx.js` 语法检查通过；静态扫描确认卡片悬停仅剩位移/缩放/旋转与链接下划线等非紫色反馈，默认外观与点击/焦点/光标反馈不变。

### 追加：移除卡片首次下滑进入视口时的紫色扫光动画（2027-01-01）

- 根因：卡片首次滚动进入视口时 `IntersectionObserver` 加上 `.fx-in`，`aesthetic.css` 的 `.fx-on [data-fx].fx-in .fx-sweep` 及其 `::before` 触发 `fxSweepOnce` + `fxSweepMove`——一条紫色渐变高光从左向右斜向扫过卡片。
- 调整：`assets/aesthetic.css` 删除 `fxSweepOnce` / `fxSweepMove` 关键帧、两条扫光动画规则及 `.fx-sweep::before` 渐变层（保留不可见占位规则以兼容缓存旧脚本）；`assets/aesthetic.js` 的 `initSweep` 不再向卡片插入 `.fx-sweep` 节点，仅保留 `data-fx` 属性。
- 保留：卡片默认外观、进入视口的子元素淡入上移（`fxChildIn`）、后续滚动视差、3D 倾斜、点击涟漪、焦点与链接反馈均不变。
- 回归：`tools/audit-usability.js` 新增断言（扫光关键帧、扫光动画规则、渐变层、JS 扫光节点均不得存在），检查项 853 → 857；六套回归合计 **1347 项，0 失败**。

### 追加：完全移除明暗主题切换，仅保留统一白色主题（2027-01-01）

- **页面与按钮**：11 个站点页面移除 `<html data-theme="light">`、导航栏主题切换按钮（`#themeToggle` / `.theme-toggle` 及日/月图标）与在线游戏页的「亮/暗」控件（`.theme-ctl`、`#metaTheme`），同步移除各页内联主题状态脚本与手动切换事件处理、`online/game` 底部主题脚本（保留其旧引擎守卫）。
- **旧引擎回退层**：`assets/online-compat.js` 删除 `initTheme` 主题切换逻辑与调用，仅保留内容可见性、展开卡片、移动菜单、回到顶部等回退功能。
- **增强脚本**：`assets/aesthetic.js` 删除 `initThemeFlash` 主题切换闪光/旋转特效；`glow-fx.js` 等其余脚本无主题状态依赖。
- **样式层**：全部 CSS 通过选择器过滤移除 `[data-theme=dark]` 暗色规则、`[data-theme=dark]` 变量覆写、`.theme-toggle` / `.theme-ctl` / `.icon-sun` / `.icon-moon` 规则（涉及 `index.css`、`index-apple.css`、`index-ie.css`、`index-legacy.css`、`online-base.css`、`aesthetic.css`、`glow-fx.css`、`polish.css`、`mobile-perf.css`、`ios-adapt.css`、`compat-android7.css` 及 `online/game` 内联样式）；删除暗色专用变量 `--pl-ring-dark`，保留亮色基础变量、背景、边框、阴影与交互状态。
- **回归**：`tools/audit-usability.js` 新增主题残留断言（页面 / 样式 / 脚本不得再含 `data-theme`、`theme-toggle`、`theme-ctl`、`themeToggle`、`themePref`、`data-mode`、`prefers-color-scheme` 等），移除已废弃的 `#themeToggle`、`data-mode` 检查；`check-online-compat.js`、`check-mobile-perf.js` 同步清理主题测试元素与日志。检查项 857 → 859。
- **验证**：六套回归合计 **1349 项，0 失败**（usability 859、iOS 165、mobile 100、glow 102、online 46、legacy 77）；11 页 35 段行内脚本及共享脚本语法检查通过；运行时文件扫描主题相关残留为 0；亮色 navbar/card/footer/selection/焦点环等基础样式规则保留。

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
