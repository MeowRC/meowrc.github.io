<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:FFD1E8,50:FF9ECD,100:FF69B4&height=160&section=header&text=MeowRC%20Blog&fontSize=48&fontColor=ffffff&animation=fadeIn&fontAlignY=40" />
</p>

<p align="center">
  <em>一个小博客，很多小垃圾，和一些认真做的东西。</em>
</p>

<p align="center">
  <a href="https://meowrc.github.io">
    <img src="https://img.shields.io/badge/🌐_Online-meowrc.github.io-FF69B4?style=for-the-badge" />
  </a>
  <a href="https://meowrc.github.io/online/">
    <img src="https://img.shields.io/badge/📂_Online_Hub-online-FF9ECD?style=for-the-badge" />
  </a>
  <img src="https://img.shields.io/badge/Static-HTML%20%2F%20CSS%20%2F%20JS-FFB6D9?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Theme-Pink-FFD1E8?style=for-the-badge" />
</p>

---

### 🍬 这个博客是什么

- 记录技术思考与生活点滴，也放一些自己做的小东西。
- 内容很杂：有 Steam 工具链、Android 内核相关的东西，也有 `online/game` 下面纯粹好玩的小游戏（比如函数棋）。
- 没有框架，没有构建步骤，就是**手写的静态 HTML / CSS / JS**，打开就能跑。

### 🗂️ 里面有什么

| 位置 | 说明 |
|---|---|
| 🏠 **首页** | 博客主入口 · [meowrc.github.io](https://meowrc.github.io) |
| 📂 **`online/`** | 在线枢纽页，进入后分为 **下载 / 音乐 / 游戏** 三个分区 |
| ↳ `online/download/` | 下载与工具合集 |
| ↳ `online/music/` | 音乐相关的在线内容 |
| ↳ `online/game/` | 小游戏合集（如「函数棋」） |
| 🎨 **`assets/`** | 样式与脚本等静态资源（含按页外置的 `index*.css` 与共享的 `online-base.css`） |
| 🧭 **多入口兼容** | `index.html` / `index-apple.html` / `index-legacy.html` / `index-ie.html`，针对不同浏览器做了分流 |

### 🎮 在线分区

访问 [meowrc.github.io/online/](https://meowrc.github.io/online/) 后会看到三个入口，按需进入：

- **下载（Download）**：各类下载与实用工具。
- **音乐（Music）**：音乐相关的在线内容。
- **游戏（Game）**：浏览器里直接玩的小游戏。

### 🎀 关于粉色

最近一次配色升级把主色调成了**更大胆的粉色**，这个 README 的徽章和头图也用了同一套色板（`#FF69B4` / `#FF9ECD` / `#FFD1E8`），和站点视觉保持一致。

### 📑 文档

- 设备适配说明（断点体系、触摸 / 指针适配、减少动态效果、多浏览器变体降级与性能优化）随每次 Release 发布，详见 GitHub Releases 的发布说明。
- [v8.4 Fix 更新报告](docs/v8.4-Fix-更新报告.md)：在线页分项目入口在老版本浏览器上不可见的问题定位、根因分析与分层修复。
- [v8.5 更新日志](docs/v8.5-更新日志.md)：全站条件式光效（仅现代高性能设备启用）与设备门控规则。
- [v8.6 更新日志](docs/v8.6-更新日志.md)：主页 "MeowRc" 标题修复、全站可用性检测（650 项）与 Android 7+ 兼容支持。
- [v8.7 移动端性能优化](docs/v8.7-移动端性能优化.md)：安卓设备的条件式渲染预算、瓶颈分析与实测对比。
- [v8.8 iOS 适配与跳转更新](docs/v8.8-iOS适配与跳转更新.md)：iPhone X+ 安全区适配与 `/ppt/1` 跳转地址更新。
- [v9 全设备适配总览](docs/v9-设备适配总览.md)：iOS 渲染分档（lite/full）与全站设备支持矩阵、历次适配演进。
- [v10 兼容性修复日志](docs/v10-兼容性修复日志.md)：Edge 2019 / 旧 Chrome 排版修复与全站可用性核验。
- [v10.1 圣诞页性能优化日志](docs/v10.1-圣诞页性能优化日志.md)：加载链路、模块预取与渲染开销优化。

### 🙏 致谢

- **@Deepseek**、**@hy4 preview**、**@Atria Dawn Preview**、**@chatgpt** 提供的技术支持。
- 特别鸣谢 B 站 **@神威难藏T7**：[space.bilibili.com/3546825244018692](https://space.bilibili.com/3546825244018692)。

---

<p align="center">
  <img src="https://komarev.com/ghpvc/?username=MeowRC&repo=meowrc.github.io&color=FF69B4&style=flat-square&label=Repo+Views" />
</p>

<p align="center">🩷 随便逛逛，别抱太大期望。</p>
