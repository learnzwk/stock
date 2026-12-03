# 股票六阶成长体系

一套按顺序学完的股票课程。10 个学院、100 章、1,000 节，从市场规则、财务数学、会计与估值，走到交易系统、衍生品和实战整合。

站点：<https://stock.stray.fun>

## 技术栈

| 层 | 方案 |
| --- | --- |
| 框架 | Next.js 16 App Router |
| 内容 | MDX（`content/chapters/<章号>/<节>.mdx`） |
| 导图 | `@xyflow/react` + `d3-hierarchy` 四层树 |
| 部署 | `@opennextjs/cloudflare` + Cloudflare Workers |
| 样式 | 原生 CSS，日间纸墨 / 夜间双主题，跟随系统并记忆选择 |
| 数据 | JSON + 浏览器 `localStorage` |
| 类型 | TypeScript 6 |

## 常用命令

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run build
npm run start
npm run gen:content  # 重新生成 1,000 个 MDX 节页
npm run gen:html     # 把 MDX 预渲染成静态 HTML，避免运行时读文件
npm run gen:data     # 生成题库 JSON 与重定向表
npm run gen:practice # 生成 100 个实验室与 300 个案例卡
npm run validate:plan
npm run audit        # 全量结构、长度、重复、题库与案例审计
npm run verify       # 校验 + 内容 + 数据 + 实践资产 + 审计 + 类型 + 构建
npm run cf:build     # OpenNext Cloudflare 构建
npm run cf:preview
npm run cf:deploy
```

## 目录

```text
app/                   Next.js 路由
components/            页面组件、导图、学习工具
content/chapters/       1,000 个 MDX 节页
data/catalog/           术语、预渲染节页 HTML、实验与案例等数据
planning/               课程矩阵、概念台账
public/data/            前端读取的题库 JSON
scripts/                内容、数据生成与审计脚本
```

## 路由

| 类型 | 路径 |
| --- | --- |
| 首页 | `/` |
| 课程目录 | `/learn/` |
| 阶段 | `/stage/s1/` … `/stage/s6/` |
| 章 | `/learn/s1/market-ecosystem-map/` |
| 节 | `/learn/s1/market-ecosystem-map/concept/` |
| 学院 | `/college/market-rules/` |
| 项目 | `/projects/`、`/projects/market-rules-project/`、`/projects/six-stage-capstone/` |
| 实验室 | `/labs/`、`/labs/C1.1/` |
| 案例库 | `/cases/`、`/cases/C1.1/`、`/cases/C1.1/1/` |
| 导图 | `/mindmap/`、`/mindmap/stage/s1/`、`/mindmap/college/...`、`/mindmap/chapter/C1.1/` |
| 术语 | `/glossary/`、`/glossary/term/0/`、`/glossary/concept/c1-1-01/` |
| 学习中心 | `/study/` |
| 工具 | `/tools/` |
| 搜索 | `/search/` |
| 关于 | `/about/` |

## 主题与阅读布局

- 日间主题：`#f7f5ef` 纸面、`#181a1b` 墨色、`#0f766e` 墨青强调；标题使用宋体显示字族，正文使用黑体。
- 夜间主题：`#0c0e0f` 墨底、`#eceff1` 字色、`#7dd3c7` 强调；不再使用大面积玻璃卡片。
- 初始主题跟随系统 `prefers-color-scheme`，手动切换后写入 `localStorage` 的 `stock-theme`。
- 课程节页为三栏：左章节、中正文、右本页目录；`1240px` 以下收起左栏，`1000px` 以下目录折叠为顶部 `details`，正文优先。
- 正文桌面 `18px / 1.95`、移动 `17px / 1.88`；标题由 `lib/content.ts` 注入稳定 ID，供目录和锚点使用。
- 正文按章拆分到 `public/data/sections/<章号>.json`，构建时读文件，Cloudflare 运行时通过 `ASSETS` 读取，避免把 3.4 MB 聚合 JSON 装进 Worker。
- 站内链接使用静态 `<a>`，不触发 Next RSC 预取；Cloudflare Workers Free 的 10 ms CPU 预算下，页面仍可直接打开并稳定跳转。

## 内容状态

- 100 章 × 10 节目录固定，1,000 个 MDX 页面已生成。
- 每节 800–1,100 字，包含角色说明、概念/机制/算账/练习/案例/决策/证据等对应内容。
- 100 个章节实验室：每章一个 60–120 分钟任务，含材料、五步过程、检查点、交付物和评分表；其中 30 个重点实验室已完成二轮定制，交付物、步骤和检查点按章节单独写。
- 300 个案例卡：每章 3 个，分正例、反例与失败链条；其中 15 个以公开市场事件为锚，附监管、交易所或官方报告来源，其余明确标注为教学情景。
- 300 个概念均有定义、章节轨迹与学习顺序；433 张术语卡按主题分类。
- 题库：1,103 道，覆盖术语与章节两类。
- 11 个项目：10 个学院项目 + 1 个六阶毕业项目，含交付物、步骤与评分表。
- 学习进度、计划、考试记录保存在浏览器本机；支持 JSON 导出/导入。

## 部署

Cloudflare Workers + OpenNext：

```bash
npm run cf:build
npx wrangler deploy
```

`cf:build` 在 Windows 上会先运行 `scripts/patch-opennext.mjs`，把 OpenNext 对 pnpm 符号链接的复制改成实体复制；Linux/CI 仍走原逻辑。

`wrangler.jsonc` 已声明：

- Worker 入口：`.open-next/worker.js`
- 静态资源：`.open-next/assets`，绑定 `ASSETS`
- 自定义域名：`stock.stray.fun`
- `nodejs_compat`

## 边界

- 课程是学习材料，不构成投资建议。
- 题库与案例用于练习判断，不保证收益。
- 计算器只做教学估算，实际交易以券商和交易所规则为准。
- 学习数据不上传；换设备需要手动导出/导入。
