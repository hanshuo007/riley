# RILEY · 个人主页

韩硕（Han Shuo / Riley）的个人主页。纯静态站点，无构建、无框架、无第三方 JS 库。

| 项 | 值 |
|---|---|
| 线上地址 | https://riley.dadaohuifu.cn/ |
| AI 演示页 | https://riley.dadaohuifu.cn/ai/ |
| 仓库 | https://github.com/hanshuo007/riley |
| 分支 | `main` |
| 部署 | GitHub Pages，push 到 `main` 后约 1–2 分钟自动生效 |
| 换行 | LF（`.gitattributes` 已设 `* text=auto eol=lf`） |

> **这份 README 是给"要改这个站的人或 AI"看的。动手前请完整读一遍**，里面有加载顺序、双语机制、
> 版本号规则和实测踩过的坑。不读就改，大概率会改坏。

---

## 1. 绝对不能动的四样东西

1. **`CNAME`** —— 内容是 `riley.dadaohuifu.cn`，删了域名就断。
2. **`.nojekyll`** —— 删了 GitHub Pages 会走 Jekyll 处理，下划线开头的文件会被忽略。
3. **`.gitattributes`** —— 保证 LF 换行。
4. **`img/` 下的所有图片** —— 站主明确要求**不要重新压缩、不要转格式（WebP/AVIF）、不要改尺寸**，
   以免画质下降、发虚、模糊。图片体积偏大是已知且接受的状态。

---

## 2. 目录结构

```
riley-site/
├── index.html          748 行   首页骨架 + 全部 DOM
├── ai/index.html      4723 行   独立的 AI 主题九幕交互演示页（单文件，772 KB，首页未链接）
├── robots.txt                   爬虫规则
├── sitemap.xml                  站点地图（收录 / 和 /ai/）
├── css/
│   ├── style.css      1970 行   主样式（变量、桌面、触控、打印）
│   ├── refine.css      542 行   覆盖层：准星、字形、手机端精修（删掉即可还原）
│   └── motion.css      212 行   覆盖层：轨道与手机视差（删掉即可还原）
├── js/
│   ├── i18n.js         802 行   中英双语词典 + 切换（必须最先加载）
│   ├── main.js         844 行   主交互：导航、⌘K 命令面板、Toast、复制、粒子背景、滚动揭示
│   ├── tracking.js     435 行   PROJECT 02 双轴视觉追踪模拟（Canvas）
│   ├── fx.js           238 行   点击微粒爆裂 + Hero 标题字符解码
│   ├── mobile.js       523 行   手机端（< 768px）：底部胶囊、Bottom Sheet、横向划卡
│   ├── lab.js          401 行   音效、Now Focus、示波器、笔记弹窗、重播、打印
│   ├── reticle.js      256 行   Hero 追踪准星（二阶 PD 动力学追指针 / 闲置锁字母）
│   ├── dock-autohide.js  52 行  手机导航自动收起 + 触屏仿真提示
│   ├── ambient.js       21 行   按北京时间切换五档背景光（dawn/day/dusk/night/late）
│   ├── scanline.js      55 行   栏目标题首次进入视口时的扫描显现
│   ├── project-tags.js  28 行   项目技术标签按可用空间折叠
│   ├── challenge.js    187 行   PROJECT 02 十秒追踪挑战
│   ├── terminal-eggs.js 196 行  ⌘K 里的双语终端彩蛋（精确输入才触发）
│   └── motion.js       203 行   手机动效：触摸光轨、重力视差、卡片反光
├── fonts/              7 个 woff2（Bricolage / Instrument / JBMono / NotoSerifSC 子集）
└── img/                favicon、OG 分享图、头像、项目截图、微信二维码（不要动）
```

---

## 3. 资源加载顺序（不能调换）

三个 CSS 必须按 `style → refine → motion` 顺序，后面两个是**覆盖层**，顺序错了样式会反。

```html
<link rel="stylesheet" href="css/style.css?v=...">
<link rel="stylesheet" href="css/refine.css?v=...">
<script defer src="js/i18n.js?v=..."></script>        <!-- 必须第 1 个：其他脚本都读 HS_I18N -->
<script defer src="js/main.js?v=..."></script>
<script defer src="js/tracking.js?v=..."></script>
<script defer src="js/fx.js?v=..."></script>
<script defer src="js/mobile.js?v=..."></script>
<script defer src="js/lab.js?v=..."></script>
<script defer src="js/reticle.js?v=..."></script>
<script defer src="js/dock-autohide.js?v=..."></script>
<script defer src="js/ambient.js?v=..."></script>
<script defer src="js/scanline.js?v=..."></script>
<script defer src="js/project-tags.js?v=..."></script>
<script defer src="js/challenge.js?v=..."></script>
<script defer src="js/terminal-eggs.js?v=..."></script>
<link rel="stylesheet" href="css/motion.css?v=...">
<script defer src="js/motion.js?v=..."></script>
```

`defer` 脚本按书写顺序执行，后面的依赖前面挂在 `window` 上的对象。

**代码风格**：绝大多数脚本是 ES5 风格（`var` / `function` / IIFE / `'use strict'`）。
`motion.js` 已经用了 `const` 和箭头函数。**新增代码请与所在文件的既有风格保持一致**，
不要把某个文件整体改写成另一种风格。

---

## 4. 跨文件通信：只允许用这些

| 全局对象 | 定义于 | 说明 |
|---|---|---|
| `window.HS_I18N` | i18n.js | `{ t(key), apply(root), set('zh'\|'en'), toggle(), lang, DICT }` |
| `window.HS_TRACK` | tracking.js | `{ setMode, setAlgo, setDamping, setTarget, mode, algo, damping }` |
| `window.HS_SOUND` | lab.js | `{ play(name), toggle() }`，Web Audio 合成；音效名 `tick` / `open` / `close` / `ok` |
| `window.HS_BIO` | lab.js | 复制短简介 |
| `window.HS_REPLAY` | lab.js | 重播开屏动画 |
| `window.HS_REEL` | lab.js | 打开 Promo reel |

**事件总线**：`window` 上的 `hs:langchange`，`detail.lang` 为 `'zh'` 或 `'en'`。语言切换后需要重绘的组件监听它。

新代码必须写在 IIFE 里，不许往 `window` 挂裸变量；确需跨文件通信就沿用 `HS_*` 前缀或 `hs:` 事件。

**localStorage 键**（全部包了 `try/catch`，隐私模式会抛异常，新增存储逻辑也要包）：

| 键 | 用途 |
|---|---|
| `hs_lang` | 语言选择 |
| `hs_loader_seen` | 开屏动画只播一次 |
| `hs_ui_sound` | 音效开关 |
| `hs_challenge_best` | 十秒追踪挑战的个人最佳成绩 |

---

## 5. 双语机制（最容易改错）

- 默认英文；`?lang=zh` / `?lang=en` 强制指定；选择存 `localStorage['hs_lang']`
- HTML 写法：
  - `data-i18n="key"` → 替换 `textContent`
  - `data-i18n-html="key"` → 替换 `innerHTML`
  - `data-i18n-aria-label` / `-title` / `-placeholder` / `-alt` / `-cursor` → 替换对应属性
- 词典在 `js/i18n.js`：`DICT.en` 和 `DICT.zh`
- **加任何可见文案，必须 `en` 和 `zh` 两边同时加同一个 key**，否则中文模式会直接显示 key 原文
- `apply()` 会顺带改 `<title>`、`meta description`、OG / Twitter 元信息、分享图
  （中文 `og-cover.png`，英文 `og-cover-en.png`）
- `<head>` 里的 JSON-LD 结构化数据是静态英文，不要跟着语言切换

---

## 6. 设计令牌（不要改配色和字体）

`css/style.css` 顶部 `:root`：

```css
--bg:#07090e;  --bg-2:#0b0e15;
--line:rgba(255,255,255,.08);  --line-2:rgba(255,255,255,.16);
--ink:#eef1f6;  --ink-2:rgba(238,241,246,.66);  --ink-3:rgba(238,241,246,.4);
--accent:#d4ff5a;      /* 荧光绿主色 */
--accent-2:#5ee6ff;    /* 青色辅色 */
--accent-dim:rgba(212,255,90,.14);
--f-display:"Bricolage","PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",system-ui,sans-serif;
--f-serif-cn:"NotoSerifSCSub","Songti SC","STSong","SimSun",serif;
--f-serif:"Instrument","Times New Roman",serif;
--f-mono:"JBMono",ui-monospace,...;
--pad:clamp(20px,5vw,88px);
--ease:cubic-bezier(.16,1,.3,1);  --ease-io:cubic-bezier(.65,0,.35,1);
```

新增样式一律复用这些变量，不要写死颜色值。改配色、换字体、动整体版式属于"改设计"，必须先跟站主确认。

---

## 7. 响应式断点

| 范围 | 行为 |
|---|---|
| ≥ 1025px | 桌面端。`mobile.js` 在此区间完全不执行 |
| 768 – 1024px | 平板：隐藏 `.rail`，其余沿用桌面逻辑 |
| ≤ 767px | 手机端。所有手机专属 CSS 都写在 `@media (max-width:767px)` 里 |

另有 `(hover:hover) and (pointer:fine)` / `(hover:none),(pointer:coarse)` 区分鼠标与触屏。

**改手机端时桌面端必须零改动** —— 这是硬性约定。

---

## 8. 缓存版本号（改完文件必须做）

`index.html` 里每个 CSS / JS 都带 `?v=YYYYMMDDx`（日期 + 当天第几次改动）。
**改动了某个 CSS / JS 文件，就把它在 `index.html` 里的 `?v=` 改成新日期后缀**，
否则浏览器和 CDN 会继续用旧缓存，线上看不到改动。

只改 HTML 本身不需要动版本号（HTML 缓存只有 10 分钟）。

---

## 9. 已知坑（实测踩出来的）

1. **不能在 `body` 上加 `overflow-x:clip`**。它不会传播到视口，会导致锚点跳转和 `scrollIntoView` 全部失效。横向裁剪必须写在 `main, .footer` 上。
2. **Bottom Sheet 的父元素如果是 `display:none`，高度会算成 0**。手机端要显式恢复 `display:block`。
3. **命令面板在桌面端有 `left:50%` / `opacity:0`**，手机端必须显式覆盖，否则位置错乱。
4. **开屏动画快速掠过后会残留 fixed 遮罩**，挡住滚动和点击。动画结束必须强制隐藏。
5. **打印时 `[data-reveal]` 元素仍是 `opacity:0`**。`@media print` 里已对一批元素强制显示，新增滚动揭示元素时要一并加进去。
6. **Toast 不要同时设 `top` 和 `bottom`**，会被拉伸成巨型绿条（手机端曾出现 726px 高）。手机端用 `bottom:auto`。
7. **技能标签改成 `<button>` 后会丢掉胶囊外观**，需要补 `display:inline-block` 和基础样式。
8. **自动化测试读 smooth-scroll 的中间值会读到 0**，验证脚本里要用 `behavior:'instant'` 并等待。
9. **Canvas 覆盖层必须 `pointer-events:none`**，否则会吃掉整页点击。
10. **`css/refine.css` 和 `css/motion.css` 是覆盖层**，只做覆盖不做新增结构；改这两个文件前先确认是不是该改 `style.css`。
11. **`ai/index.html` 是完全独立的单文件页面**，自带样式和脚本，不引用主站任何资源。首页没有链接到它，改主站时不用管它。

---

## 10. 改动纪律

- **最小改动**：只改任务需要的部分，不重构、不格式化无关代码、不删"看起来没用"的代码。
- **不改现有美学**：配色、字体、间距、动效风格保持原样。
- **不动图片**（见第 1 节）。
- **不加依赖**：不引入构建工具、框架、第三方库、CDN 资源。
- **动效必须尊重 `prefers-reduced-motion`**，新增动效都要有降级分支。
- **文案中英同步**。
- **新功能尽量合并进现有脚本**，不要无节制新增独立 JS 文件（现在已有 14 个）。
- **不要提交** `node_modules/`、截图、验证脚本等临时文件。仓库没有 `.gitignore`，提交前先 `git status` 看清楚。
- **不要 force push，不要改写历史**。`main` 以外的分支是历史备份，不要动。

---

## 11. 部署

```bash
git status                     # 确认只改了该改的文件
git add -A
git commit -m "中文提交说明，说清改了什么、为什么"
git push origin main           # 约 1–2 分钟生效
```

推荐流程：**新分支 → 改动 → 开 Pull Request → 自测通过再合并**，避免直接推 `main` 改坏线上。

---

## 12. 自测清单（仓库里没有测试框架）

改完至少自测这几项：

1. 桌面 1440×900 打开，控制台零报错
2. 手机 390×844 打开，控制台零报错，底部胶囊可点
3. 中 / 英各切一次，确认没有漏翻的 key（漏翻会显示成 `xxx.yyy` 形式）
4. ⌘K 能打开、能搜索、能执行命令
5. 打印预览（Ctrl+P）内容完整
6. 邮箱、微信号、GitHub 链接点击正常
7. `https://riley.dadaohuifu.cn/robots.txt` 和 `/sitemap.xml` 返回 200

---

## 13. 站主信息（改文案时需要）

- 姓名：韩硕 / Han Shuo（Riley），北京科技大学（USTB）自动化专业本科生
- 方向：双轴视觉追踪（SRTP 大创）、机器人算法 / 具身智能，正在学 C、Python、深度学习
- 邮箱：`cryingman67@qq.com`
- 微信：`hs19856872203`（二维码 `img/wechat-qr.png`）
- GitHub：https://github.com/hanshuo007
- 项目站：https://dadaohuifu.cn
