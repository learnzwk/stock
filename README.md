# 股票六阶成长体系 · Astro Starlight

从零基础到顶尖交易者的股票训练知识库：**6 阶 · 52 章 · 335 节 · 433 条术语 · 15 个人物/机构条目 · 10 张战法卡**，共 **498** 个页面节点。

站点部署在 GitHub Pages 的 `/stock/` 子路径：

- 线上首页：<https://learnzwk.github.io/stock/>
- 知识图谱：<https://learnzwk.github.io/stock/graph/>

## 技术栈

| 层         | 当前版本                                                           |
| ---------- | ------------------------------------------------------------------ |
| 内容与路由 | Astro **7.4.13** + Starlight **0.43.2**                            |
| 主题       | `starlight-theme-black` **0.7.2**（深色金融终端皮肤 + 自定义覆盖） |
| UI islands | React **19.3.1** + `@astrojs/react` **7.1.9**                      |
| 图谱       | 自建 `react-force-graph-2d` **1.29.3** + Canvas 绘制               |
| 弹簧地图   | `@react-spring/web` **10.1.2**                                     |
| 图表       | ApexCharts **8.9.2**（直接挂载）/ lightweight-charts **5.3.0**     |
| 字体       | Geist Variable + Geist Mono Variable（`@fontsource-variable`）     |
| 类型       | TypeScript **6.0.3**（`astro check` 官方 peer 上限；未强上 TS 7）  |
| 运行时     | Node **24**（`.nvmrc` / CI 一致，`engines >=24`）                  |

`package.json` 使用 caret 范围；`package-lock.json` 锁定实际安装版本。`@astrojs/markdown-remark` 与 `oxc-transform-react` 由 Astro / React 集成传递，不再作为直接依赖声明；TS 6 与 Astro/Starlight 的类型检查链路保持一致。

## 常用命令

```bash
npm ci
npm run dev          # http://localhost:4321/stock/（predev 自动重新生成内容与合成行情）
npm run gen:content  # 从 scripts/source 重新生成 498 个 MDX 页面
npm run gen:data     # 生成图表与沙盘用的合成行情
npm run check        # astro check：precheck 自动重新生成内容与合成行情
npm run test         # 自动重建内容 -> 链接契约 + 内容/生成器溯源契约
npm run check:provenance
npm run validate:links
npm run build        # prebuild 自动重建内容 -> astro build -> postbuild -> HTML 审计
npm run validate:html
npm run verify       # test + check + build 全链路
npm run preview -- --port 4321
npm run format       # Prettier + prettier-plugin-astro
```

`npm run build` 的产物在 `dist/`。构建前会自动执行 `scripts/build-content.mjs`（从内容源重建全部 498 页）、`scripts/gen-demo-data.mjs`（补生成 `src/data/ohlc-demo.json` 与 `sim-bars.json`，确定性数据）、`scripts/validate-links.mjs` 与 `scripts/check-provenance.mjs`；构建后 `scripts/postbuild.mjs` 生成旧 URL 跳转页与 404，再由 `scripts/validate-html.mjs` 检查全部 HTML 的 canonical、description、OG/Twitter、JSON-LD、`html lang`、h1、重复 id、ARIA 引用、图片 alt、本地资产存在性、标题唯一性与页内锚点。

## 内容生成

内容由仓库内的内容源生成，不依赖仓库外文件：

```bash
node scripts/build-content.mjs   # 生成 src/content/docs、src/data、public/fig、public/llms.txt
node scripts/gen-demo-data.mjs   # 生成合成行情 src/data/ohlc-demo.json + sim-bars.json
```

生成器输出 498 个 MDX 页面：52 个章导览、335 个节页、6 个阶段页、56 个核心术语页、9 个术语分类页、15 个人物/机构页 + 1 个索引、1 个战法卡附录，以及首页、前言、图谱、工具台、模拟沙盘、附录等。`src/data/structure.json`、`sidebar.json`、`terms.json`、`glossary-meta.json`、`provenance.json` 同步生成；`public/llms.txt` 与 `site.webmanifest` 的描述按实际计数同步更新。

> 修改生成器或 `scripts/source/*.json` 后，`npm run test`、`npm run check`、`npm run build`、`npm run dev` 都会先自动重建内容；`check:provenance` 同时校验源文件哈希与 `build-content.mjs` 生成器哈希，生成器改过而未重建时也会直接失败。手写页面会在下一次生成时被覆盖。
>
> `check:provenance` 还会扫描 `scripts/source/*.json`：未注册的源文件会直接报错。新增内容源必须同时接入 `build-content.mjs` 与 `SOURCE_HASHES`，避免出现“有文件但从未被生成器读取”的死源。

## 图谱与链接契约

`scripts/validate-links.mjs` 是唯一的图谱/反向链接数据源，规则是硬约束：

- frontmatter `links` 必须能解析到真实页面；坏链直接让构建失败。生成器只输出 frontmatter 关系，正文 `[[wiki]]` 仅保留给手写 MDX 的兼容校验（source JSON 中的方括号会被转义，不要依赖它）。
- 每条 A → B 边必须在 `src/data/backlinks.json` 中生成 B → A 反向索引。
- 不通过算法补边；没有真实链接的节点保持孤立，图谱中灰度显示。
- `sequence`（上一节/下一节）单独统计，不再冒充“语义连接”。

当前规模：

- **498** 个页面节点
- **1750** 条唯一无向连接：**1416** 条语义连接（`related` / `mentions`）+ **334** 条阅读顺序（`sequence`）；底层保留 **2195** 条有向显式边用于回链与契约校验
- **0** 个孤立节点（第六阶 28 条连接，阶段不再被结构边“藏起来”）
- 全站契约边共 **3643** 条（含阶段/章/节结构边与有向显式边）

`/graph/` 只渲染非结构边；节点点击、Hover、筛选与孤立节点开关均可用。Canvas 提供 `role="img"` 摘要，并在提示栏给出「阶与章」「术语速查」两个结构化替代入口；图谱动画遵循 `prefers-reduced-motion`。每个阶、节、核心术语、人物与战法页底部另有 `LocalGraph`：从 498 个节点里取出当前页的一跳邻居，用 SVG 放射布局渲染，并附带可访问的链接列表。

## 从相似项目融合了什么

| 来源                             | 借鉴的核心                               | 落到本站                                                                                                   |
| -------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `AdvancingStone/stock-learning`  | 中文股票教程的“主题全覆盖 + 实战导向”    | 战法卡覆盖主升浪、二波、箱体、缩量回踩等 10 类；工具台补交易成本计算                                       |
| `yabin01/chan-wiki`              | raw → wiki → site 三层与证据约束         | `scripts/source/*.json` 为唯一源；`check-provenance` 校验源哈希与生成文件；`/appendix/sources/` 公开流水线 |
| `Sphinm/buffett-letters`         | 把课程拆成“信件/概念/公司/人物”实体节点  | 15 个人物/机构实体页，自动关联章节、术语，并作为 `entity` 节点进入图谱                                     |
| `freestylefly/openclaw-stock-kb` | 策略卡统一模板：原理/公式/代码/回测/风控 | `/appendix/playbook/` 每张卡七问同构；新增期望值与凯利计算器                                               |
| `holtwood-genomics/wiki-bioinfo` | Astro/Starlight 中文知识库工程骨架与文档 | `AGENTS.md`、`CONTEXT.md`、`CONTRIBUTING.md`、`llms.txt`、`verify` 全链路                                  |
| `Fevol/starlight-site-graph`     | 每页局部图谱 + 反向链接                  | `LocalGraph` island：一跳邻居、节点着色、点击跳转、链接列表                                                |
| `Fevol/starlight-theme-obsidian` | Obsidian 式阅读关系面板                  | 右侧反向链接 + 页脚局部图谱；保留原 Black 终端皮肤                                                         |
| `ljy969/Stock-simulator`         | 纯前端模拟交易：T+1、手续费、风控统计    | `/tools/simulator/`：260 根合成日线、100 股整手、佣金/印花税/过户费、自动播放、回撤/胜率/成交日志          |

## 目录速览

```text
./
├─ astro.config.mjs          # site/base、主题、组件覆盖、SEO head
├─ src/
│  ├─ content/docs/          # 生成的 MDX
│  ├─ data/                  # structure/sidebar/terms/glossary-meta/ohlc-demo/sim-bars/graph/backlinks/provenance
│  ├─ components/mdx/        # Hero、地图、首页仪表盘、术语卡、战法卡、局部图谱
│  ├─ components/islands/    # 图表、计算器、模拟沙盘、术语搜索、知识图谱、局部图谱
│  ├─ components/overrides/  # Head、PageTitle、PageSidebar、TwoColumnContent、ThemeProvider
│  └─ styles/global.css      # 设计令牌、Geist 字体、Black 覆盖、响应式、焦点态
├─ scripts/                  # 内容生成、严格校验、postbuild、HTML 审计、内容源
├─ public/                   # fig、favicon、PWA 图标、og.png、robots、manifest
├─ .github/workflows/        # Node 24 构建与 Pages 部署
└─ dist/                     # 构建产物（gitignore）
```

## URL 规则

| 类型      | 新路径                              |
| --------- | ----------------------------------- |
| 节        | `/stock/chapter/01/1-1/`            |
| 章        | `/stock/chapter/01/`                |
| 阶        | `/stock/stage/1/`                   |
| 术语分类  | `/stock/glossary/general/#term-<i>` |
| 核心术语  | `/stock/glossary/term/<i>/`         |
| 人物/机构 | `/stock/entity/<slug>/`             |
| 战法卡    | `/stock/appendix/playbook/`         |
| 模拟交易  | `/stock/tools/simulator/`           |
| 全站图谱  | `/stock/graph/`                     |
| 工具台    | `/stock/tools/`                     |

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

仓库 Settings → Pages → Source 选择 **GitHub Actions**。站点默认 `site` / `base` 为 `https://learnzwk.github.io` 与 `/stock/`。

### Cloudflare Workers（静态资源）

项目是纯静态 Astro 站点，**不需要** `@astrojs/cloudflare` 适配器。`wrangler.jsonc` 已声明 `assets.directory = ./dist`，`wrangler deploy` 只会上传静态资源，不会触发自动配置，也不会把项目改成 SSR。

Cloudflare Workers Builds 的构建设置：

- Build command：`npm run build`
- Deploy command：`npx wrangler deploy`

Workers Builds 会注入 `WORKERS_CI=1`，`scripts/build-content.mjs` 检测到后会自动把 `BASE` 切到 `/`，因此 Cloudflare 站点从根路径提供服务，链接、资源和 404 都按根路径生成；GitHub Pages 构建仍保持 `/stock/`。请在 Cloudflare 的 Build variables 中设置 `SITE=https://stock.<你的 workers.dev 子域>`（绑定自定义域名时填自定义域名），让 canonical、sitemap 和 OG URL 指向正式地址。未设置时 `SITE` 仍沿用 `structure.json` 中的 GitHub Pages 地址，只影响 SEO 元数据，不影响页面访问。

## 已知边界

- 图表使用 `src/data/ohlc-demo.json` 的**合成** 90 根日 K，仅演示组件接入，不是真实行情；模拟沙盘使用 `src/data/sim-bars.json` 的**合成** 260 根日线，同样不对应任何真实标的。
- 433 条术语中只有 56 个核心术语独立成页并进入页面图谱；其余术语保留在分类页锚点，避免制造无内容节点。
- 15 个人物/机构条目只做导航与失效条件提示，不构成人物评价或投资建议；生卒、机构沿革等事实以公开资料为准。
- 10 张战法卡是回测假设的模板，不是交易信号；任何胜率/收益都必须用样本外数据自行验证。
- `mentions` 来自生成器对正文的真实术语命中，不是人工审定的概念关系；如需学术级语义边，应改为显式标注。
- 术语分类词数不均（`general` 118、`psych` 2），沿用旧站分类，尚未重做语义归类。
- 未引入 ESLint / Lighthouse CI；当前质量门为 `astro check`、链接契约、内容溯源契约、HTML 审计与构建回归。
- GitHub Actions 的版本升级通过 Dependabot 维护；大版本升级仍需人工跑完整构建与线上验收。
