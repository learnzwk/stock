# 股票六阶成长体系 · 2026

从零基础到顶尖交易者的股票训练教程。**6 阶 · 52 章 · 335 节 · 433 条术语。**

纯静态站点，无运行时框架、无外部 CDN、无构建依赖，可直接托管在 GitHub Pages。

---

## 本地预览

站点使用相对路径，`file://` 下浏览器会拦截搜索索引的 `fetch`，请用本地服务器：

```bash
cd stock
python3 -m http.server 8000
# 打开 http://localhost:8000/
```

## 重新构建

内容与页面分离：页面由 `tools/build.mjs` 从 `tools/*.json` 生成。

```bash
cd stock
node tools/build.mjs      # 输出 77 个 HTML 页面 + search.json + sitemap.xml
node tools/qa.mjs         # 链接、锚点、标题、图片 alt、重复 id 检查
```

无需 `npm install`，只需要 Node.js 18+。

## 目录结构

```
stock/
├── index.html                  总览：六阶阶梯、两条路线、附录入口
├── preface.html                前言与三遍读法
├── 404.html
├── .nojekyll                   GitHub Pages 跳过 Jekyll
├── robots.txt
├── sitemap.xml
├── stage/
│   ├── 1.html … 6.html         六阶总览（目标 / 产出 / 章节 / 任务 / 考核）
├── chapter/
│   ├── 01.html … 52.html       每章：小节、图版、补充、章末深读、复盘、练习
├── appendix/
│   ├── index.html              附录入口
│   ├── glossary.html           433 条术语（即时筛选）
│   ├── indicators.html         56 个指标
│   ├── formulas.html           67 条公式
│   ├── patterns.html           16 种形态图鉴
│   ├── schools.html            28 个流派
│   ├── derivatives.html        28 种衍生品
│   ├── cases.html              20 个教学案例
│   ├── pro-training.html       90 天职业训练计划
│   ├── math.html               数学与统计基础
│   ├── faq.html                127 个高频问题
│   ├── checklist.html          50 条执行清单
│   ├── rules.html              A 股规则速查（2026-11）
│   ├── sources.html            来源、证据等级与核对地图
│   ├── routes.html             短线 / 长线路线对照
│   └── training.html           第 0 篇 · 10 个训练单元
├── assets/
│   ├── css/
│   │   ├── tokens.css          设计变量（纸/墨/六阶色/字号/间距/暗色）
│   │   ├── base.css            重置、排版、可访问性
│   │   ├── layout.css          报头、三栏、侧栏、搜索、抽屉
│   │   ├── components.css      按钮、表格、图版、正文块、导航
│   │   ├── pages.css           首页、阶段、章节、附录、训练
│   │   └── print.css           打印
│   ├── js/
│   │   └── site.js             主题、字号、抽屉、搜索、滚动目录、进度、已读
│   ├── data/
│   │   └── search.json         768 条检索索引（335 节 + 433 术语）
│   └── img/
│       ├── favicon.svg
│       ├── fig/                19 张自绘 SVG 图解
│       └── pattern/            16 张形态图
└── tools/                      仅构建期使用，不参与页面运行
    ├── build.mjs
    ├── qa.mjs
    ├── source.json             全书结构化正文（335 节 + 52 篇深读 + 附录表）
    ├── static.json             第 0 篇与附录 G—M 的正文
    ├── enrichment.json         37 处内容增强（补充框 + 配图）
    ├── figures.mjs             图表生成器
    └── patterns.mjs            形态图生成器
```

## 设计

- **纸本 / 墨色 / 朱砂**：暖纸底、近黑正文、单一信号红；六阶各有矿物色（松绿、靛青、铜金、石墨、橄榄、朱砂）。
- **衬线标题 + 无衬线正文 + 等宽数字**：标题用宋体，正文用系统黑体，编号与数据用等宽。
- **不用大圆角、不用渐变、不用 emoji 图标**：图标全部内联 SVG。
- **三档响应式**：≥1180 三栏（目录 / 正文 / 本章导航）；980–1180 两栏；≤980 抽屉目录；≤720 单栏。
- **暗色模式**：报头月亮按钮切换，偏好保存在本机。
- **图版**：桌面端正文栏向外扩 44px，保证 SVG 内文字可读；移动端图版横向滑动。
- **可访问性**：跳转链接、焦点环、44px 触控目标、`prefers-reduced-motion`、语义化标题层级、图片 alt。

## 部署到 GitHub Pages

仓库：`https://github.com/learnzwk/stock`

```bash
cd stock
git add .
git commit -m "Rebuild: 股票六阶成长体系 2026"
git push origin main
```

在 GitHub 仓库 **Settings → Pages** 中选择：

- Source: **Deploy from a branch**
- Branch: **main** / **/(root)**

访问：`https://learnzwk.github.io/stock/`

说明：

- 所有内部链接均为相对路径，仓库改名后仍可用；只有 `404.html` 的「返回总览」与 `sitemap.xml` 使用了 `/stock/` 前缀，改名时同步修改即可。
- `.nojekyll` 已包含，避免 Jekyll 忽略 `assets` 下的特殊目录。
- 不需要 Node 环境，GitHub Pages 只托管生成后的静态文件。

## 内容维护

- 改正文：编辑 `tools/source.json` 后运行 `node tools/build.mjs`。
- 加补充/配图：编辑 `tools/enrichment.json`，`fig` 填 `assets/img/fig/` 下的文件名（不带扩展名）。
- 加图解：在 `tools/figures.mjs` 里追加绘图并运行 `node tools/figures.mjs`。
- 改形态图：编辑 `tools/patterns.mjs` 后运行 `node tools/patterns.mjs`。
- 每次改完跑 `node tools/qa.mjs`，应为 0 error。

## 免责声明

本书为教学框架，不构成任何投资建议。规则基准日 **2026-11-26**；A 股规则会继续调整，实盘以交易所、券商与最新公告为准。
