# 股票六阶成长体系 · Astro Starlight 版

从零基础到顶尖交易者的股票训练知识库：**6 阶 · 52 章 · 335 节 · 433 条术语**。

旧版是自建 HTML/CSS/JS 仪表盘；本仓库已重构为 Astro + Starlight 站点，部署在 GitHub Pages 的 `/stock/` 子路径。旧版静态页面已从工作树移除，历史版本仍保留在 Git 提交记录中。

## 技术栈

- **Astro 7.4 + Starlight 0.43**（内容层与路由）
- **starlight-theme-nova 0.12**（顶部导航、亮暗主题、Hero）
- **react-force-graph-2d**（`/graph/` 全站页面图谱；节点与连线来自 MDX 真实 `links`）
- **ApexCharts**（`StockChart`）与 **TradingView lightweight-charts**（`CandleChart`）
- **React 19 islands**：图表、估值/仓位/复利计算器、术语搜索、知识图谱；全部按需 hydration
- 字体：Geist（标题/界面）、Source Serif 4 + Noto Serif SC（正文）、JetBrains Mono（数据）

> Node 要求 `>= 22.23.4`；本地建议 Node 24（见 `.nvmrc`），GitHub Actions 已切到 Node 24。

## 常用命令

```bash
npm ci
npm run dev        # http://localhost:4321/stock/
npm run build      # astro build + postbuild（重定向 stub / 404 兜底）
npm run preview -- --port 4321
```

`npm run build` 的产物在 `dist/`，可直接部署到任意静态托管。

## 内容生成

内容不是手写维护的，而是由生成器从仓库内的内容源构建。旧站的原始 JSON 与图解已迁入 `scripts/source/`，不再依赖仓库外的文件：

```bash
node scripts/build-content.mjs   # 生成 src/content/docs、src/data、public/fig、public/pattern
node scripts/gen-demo-data.mjs   # 生成合成行情 src/data/ohlc-demo.json
```

生成器输出 480 个页面：52 个章导览、335 个节页、6 个阶段页、56 个核心术语页、9 个术语分类页、附录/工具/图谱/前言/首页等。`src/data/structure.json`、`sidebar.json`、`terms.json`、`glossary-meta.json` 同步生成。

> 修改生成器后，必须重新执行 `node scripts/build-content.mjs`，否则手写页面会被下一次生成覆盖。首页 hero 的 `image.html` 也在生成器模板中维护。

## 目录速览

```
./
├─ astro.config.mjs          # base/插件/侧边栏/组件覆盖
├─ src/
│  ├─ content/docs/          # 生成的 MDX（chapter/stage/glossary/appendix/tools/graph）
│  ├─ data/                  # structure/sidebar/terms/glossary-meta/ohlc-demo
│  ├─ components/mdx/        # SectionHero、ChapterMap、TermCards、HomeDashboard…
│  ├─ components/islands/    # StockChart、CandleChart、三个计算器、GlossarySearch、KnowledgeGraph
│  ├─ components/overrides/  # PageTitle、TwoColumnContent、PageSidebar（反向链接）
│  ├─ styles/global.css      # 设计令牌、字体、亮暗主题、组件样式
│  └─ pages/                 # 仅 404 等保留路由（内容页全部由 content collection 生成）
├─ scripts/                  # build-content / postbuild / 内容源与图解
├─ public/                   # fig、pattern、hero-panel.svg、.nojekyll
└─ dist/                     # 构建产物
```

## URL 规则

| 类型 | 新路径 |
|---|---|
| 节 | `/stock/chapter/01/1-1/` |
| 章 | `/stock/chapter/01/` |
| 阶 | `/stock/stage/1/` |
| 术语分类 | `/stock/glossary/general/#term-<i>` |
| 核心术语 | `/stock/glossary/term/<i>/` |
| 全站图谱 | `/stock/graph/` |
| 工具台 | `/stock/tools/` |

旧版 URL（`chapter/01.html#sec-1-1`、`stage/1.html`、`appendix/*.html`、`preface.html`）由 `scripts/postbuild.mjs` 生成的跳转 stub 与 `dist/404.html` 兜底，自动落到对应新页。

## 部署

`.github/workflows/deploy.yml` 在 `push` 到 `main` 或手动触发时：

1. `actions/checkout` + `setup-node@24`（npm 缓存）
2. 仓库根目录 `npm ci` + `npm run build`
3. `upload-pages-artifact` 上传 `dist`
4. `deploy-pages` 发布到 GitHub Pages

仓库 Settings → Pages → Source 选择 **GitHub Actions**。站点 `site` / `base` 已固定为 `https://learnzwk.github.io` 与 `/stock/`。

## 已知边界

- 图表使用 `src/data/ohlc-demo.json` 的**合成** 90 根日 K，仅用于演示组件接入，不是真实行情。
- 术语分类词数不均（`general` 118、`psych` 2），来自旧站原始分类，尚未重做语义归类。
- `/graph/` 当前为兼容新版 Starlight 重建的页面图谱：480 个页面、3533 条来自 frontmatter `links` 的显式连线；严格语义校验与知识地图将在下一阶段实现。
- `starlight-site-graph` 与 Starlight 0.43 不兼容（旧集成在 `astro:config:setup` 报 Zod 参数错误），已移除。
