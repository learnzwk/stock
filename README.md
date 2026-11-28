# 股票六阶成长体系 · Astro Starlight

从零基础到顶尖交易者的股票训练知识库：**6 阶 · 52 章 · 335 节 · 433 条术语**。

站点部署在 GitHub Pages 的 `/stock/` 子路径：

- 线上首页：<https://learnzwk.github.io/stock/>
- 知识图谱：<https://learnzwk.github.io/stock/graph/>

## 技术栈

| 层         | 当前版本                                                                           |
| ---------- | ---------------------------------------------------------------------------------- |
| 内容与路由 | Astro **7.4.13** + Starlight **0.43.2**                                            |
| 主题       | `starlight-theme-black` **0.7.2**（深色金融终端皮肤 + 自定义覆盖）                 |
| UI islands | React **19.3.1** + `@astrojs/react` **7.1.9**                                      |
| 图谱       | 自建 `react-force-graph-2d` **1.29.3** + Canvas 绘制                               |
| 弹簧地图   | `@react-spring/web` **10.1.2**                                                     |
| 图表       | ApexCharts **8.9.2** / `react-apexcharts` **2.2.1** / lightweight-charts **5.3.0** |
| 字体       | Geist Variable + Geist Mono Variable（`@fontsource-variable`）                     |
| 类型       | TypeScript **6.0.3**（`astro check` 官方 peer 上限；未强上 TS 7）                  |
| 运行时     | Node **24**（`.nvmrc` / CI 一致，`engines >=24`）                                  |

`package.json` 使用 caret 范围；`package-lock.json` 锁定实际安装版本。Oxc 固定在 `0.156.x`，因为 `@astrojs/react` 与 `@vitejs/plugin-react` 的 peer 范围仍要求 `<0.157`；TS 6 同理，优先保证官方类型检查链路可用。

## 常用命令

```bash
npm ci
npm run dev          # http://localhost:4321/stock/
npm run check        # astro check：.astro/.ts 类型诊断
npm run test         # 严格链接 / 反向链接 / 图谱契约校验
npm run validate:links
npm run build        # prebuild 校验 -> astro build -> postbuild -> HTML 锚点审计
npm run validate:html
npm run preview -- --port 4321
npm run format       # Prettier + prettier-plugin-astro
```

`npm run build` 的产物在 `dist/`。构建前会执行 `scripts/validate-links.mjs`；构建后 `scripts/postbuild.mjs` 生成旧 URL 跳转页与 404，再由 `scripts/validate-html.mjs` 检查 555 个 HTML 的 canonical、description、OG、JSON-LD、h1、重复 id 与页内锚点。

## 内容生成

内容由仓库内的内容源生成，不依赖仓库外文件：

```bash
node scripts/build-content.mjs   # 生成 src/content/docs、src/data、public/fig、public/pattern
node scripts/gen-demo-data.mjs   # 生成合成行情 src/data/ohlc-demo.json
```

生成器输出 480 个 MDX 页面：52 个章导览、335 个节页、6 个阶段页、56 个核心术语页、9 个术语分类页，以及首页、前言、图谱、工具台、附录等。`src/data/structure.json`、`sidebar.json`、`terms.json`、`glossary-meta.json` 同步生成。

> 修改生成器后必须重新执行 `node scripts/build-content.mjs`，否则手写页面会在下一次生成时被覆盖。首页 hero 的 `image.html` 也在生成器模板中维护。

## 图谱与链接契约

`scripts/validate-links.mjs` 是唯一的图谱/反向链接数据源，规则是硬约束：

- frontmatter `links` 与正文 `[[wiki]]` 必须能解析到真实页面；坏链直接让构建失败。
- 每条 A → B 边必须在 `src/data/backlinks.json` 中生成 B → A 反向索引。
- 不通过算法补边；没有真实链接的节点保持孤立，图谱中灰度显示。
- `sequence`（上一节/下一节）单独统计，不再冒充“语义连接”。

当前规模：

- **480** 个页面节点
- **2030** 条显式连接：**1362** 条语义连接（`related` / `mentions`）+ **668** 条阅读顺序（`sequence`）
- **6** 个孤立节点
- 全站契约边共 **3582** 条（含阶段/章/节结构边）

`/graph/` 只渲染非结构边；节点点击、Hover、筛选与孤立节点开关均可用。Canvas 提供 `role="img"` 摘要，并在提示栏给出「阶与章」「术语速查」两个结构化替代入口；图谱动画遵循 `prefers-reduced-motion`。

## 目录速览

```text
./
├─ astro.config.mjs          # site/base、主题、组件覆盖、SEO head
├─ src/
│  ├─ content/docs/          # 生成的 MDX
│  ├─ data/                  # structure/sidebar/terms/glossary-meta/ohlc-demo/graph/backlinks
│  ├─ components/mdx/        # Hero、地图、首页仪表盘、术语卡、图表壳
│  ├─ components/islands/    # 图表、三个计算器、术语搜索、知识图谱、知识地图
│  ├─ components/overrides/  # Head、PageTitle、PageSidebar、TwoColumnContent、ThemeProvider
│  └─ styles/global.css      # 设计令牌、Geist 字体、Black 覆盖、响应式、焦点态
├─ scripts/                  # 内容生成、严格校验、postbuild、HTML 审计、内容源
├─ public/                   # fig、pattern、favicon、PWA 图标、og.png、robots、manifest
├─ .github/workflows/        # Node 24 构建与 Pages 部署
└─ dist/                     # 构建产物（gitignore）
```

## URL 规则

| 类型     | 新路径                              |
| -------- | ----------------------------------- |
| 节       | `/stock/chapter/01/1-1/`            |
| 章       | `/stock/chapter/01/`                |
| 阶       | `/stock/stage/1/`                   |
| 术语分类 | `/stock/glossary/general/#term-<i>` |
| 核心术语 | `/stock/glossary/term/<i>/`         |
| 全站图谱 | `/stock/graph/`                     |
| 工具台   | `/stock/tools/`                     |

旧版 URL（`chapter/01.html#sec-1-1`、`stage/1.html`、`appendix/*.html`、`preface.html`、首页 `#sec-*`）由 `postbuild.mjs` 的跳转 stub 与 `dist/404.html` 兜底，自动落到对应新页。

## SEO、品牌与可访问性

- `Head.astro` 覆盖 Starlight 默认 title 拼接：首页为「股票六阶成长体系 · 从零基础到顶尖交易者」，内页为「页面标题 | 股票六阶成长体系」，消除首页重复标题。
- 每页输出 canonical、`og:title/description/url/site_name`、`og:image`、`twitter:card=summary_large_image` 与 `WebSite` / `WebPage` JSON-LD。
- `public/og.png` 为 1200×630 分享图；`favicon.svg`、`icon-192.png`、`icon-512.png`、`apple-touch-icon.png`、`site.webmanifest` 与深色终端视觉一致。
- 旧 URL 跳转页和 404 已统一为 Black 终端样式，链接触控高度 ≥44px。
- 全站 `:focus-visible` 统一 2px 高对比描边；筛选按钮带 `aria-pressed`；图谱 Hover/流光遵循 reduced-motion。

## 部署

`.github/workflows/deploy.yml` 在 `push` 到 `main` 或手动触发时：

1. `actions/checkout` + `actions/setup-node`（Node 24，npm 缓存）
2. `npm ci`
3. `npm run check`
4. `npm run validate:links`
5. `npm run build`（构建 + postbuild + HTML 审计）
6. `actions/upload-pages-artifact` 上传 `dist`
7. `actions/deploy-pages` 发布到 GitHub Pages

仓库 Settings → Pages → Source 选择 **GitHub Actions**。站点 `site` / `base` 固定为 `https://learnzwk.github.io` 与 `/stock/`。

## 已知边界

- 图表使用 `src/data/ohlc-demo.json` 的**合成** 90 根日 K，仅演示组件接入，不是真实行情。
- 433 条术语中只有 56 个核心术语独立成页并进入页面图谱；其余术语保留在分类页锚点，避免制造无内容节点。
- `mentions` 来自生成器对正文的真实术语命中，不是人工审定的概念关系；如需学术级语义边，应改为显式标注。
- 术语分类词数不均（`general` 118、`psych` 2），沿用旧站分类，尚未重做语义归类。
- 未引入 ESLint / Lighthouse CI；当前质量门为 `astro check`、严格链接校验、HTML 审计与构建回归。
- GitHub Actions 的版本升级通过 Dependabot 维护；大版本升级仍需人工跑完整构建与线上验收。
