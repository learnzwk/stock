# 项目上下文（CONTEXT）

## 这是什么

「股票六阶成长体系」是一个中文股票学习知识库，面向零基础到进阶交易者。它不是行情终端，也不是荐股站：所有内容围绕“定义 → 原理 → 用法 → 失效条件 → 陷阱”组织，强调可证伪与风险边界。

线上地址：<https://learnzwk.github.io/stock/>（GitHub Pages，`base=/stock/`）。

## 内容模型

| 层级      | 数量               | 入口                                |
| --------- | ------------------ | ----------------------------------- |
| 阶        | 6                  | `/stage/<n>/`                       |
| 章        | 52                 | `/chapter/<nn>/`                    |
| 节        | 335                | `/chapter/<nn>/<x-y>/`              |
| 术语      | 433（56 个核心页） | `/glossary/`、`/glossary/term/<i>/` |
| 人物/机构 | 15 + 1 个索引      | `/entity/`                          |
| 战法卡    | 10                 | `/appendix/playbook/`               |
| 页面节点  | 498                | `/graph/`                           |

内容源全部在 `scripts/source/`：

- `source.json`：六阶 → 章 → 节正文、433 条术语、结构。
- `static.json`：前言、附录、工具页等静态模块。
- `enrichment.json`：节页的补充信息（比如“一句话记住”“陷阱”）。
- `entities.json`：人物/机构条目的结构化字段。
- `playbook.json`：10 张战法卡。

`scripts/build-content.mjs` 把它们渲染成 `src/content/docs/**/*.mdx`，同时生成 `src/data/structure.json`、`sidebar.json`、`terms.json`、`glossary-meta.json`、`provenance.json` 和 `public/llms.txt`。

## 关键约束

1. **源是唯一事实来源**：不要手改 `src/content/docs/`，下一次生成会覆盖。
2. **链接即图谱**：页面关系只来自 frontmatter `links`；`validate-links` 负责双向索引与死链失败。生成器会转义正文方括号，`[[wiki]]` 只作为手写 MDX 的兼容校验保留。
3. **证据可追溯**：`check-provenance` 校验源文件 SHA-256 与生成文件清单；源变了但没重新生成，构建直接失败。
4. **数据是合成的**：图表 90 根、沙盘 260 根日线均为确定性合成数据；页面必须标注 DEMO，不得暗示真实行情。
5. **教学不是建议**：战法、人物、计算器都只用于研究与教学，必须写明失效条件与“不构成投资建议”。

## 技术栈

Astro 7 + Starlight 0.43 + React 19 islands；`starlight-theme-black` 皮肤；`react-force-graph-2d` 全站图谱；`apexcharts`（直接挂载） / `lightweight-charts` 图表；Pagefind 搜索；GitHub Actions 部署。

## 目录地图

- `src/components/mdx/`：页面级 Astro 组件（Hero、术语卡、战法卡、局部图谱、图表壳）。
- `src/components/islands/`：需要 hydration 的 React 组件（图表、计算器、沙盘、全站/局部图谱）。
- `src/components/overrides/`：Starlight 组件覆盖（Head、PageTitle、PageSidebar、TwoColumnContent）。
- `src/styles/global.css`：设计令牌与所有自定义样式。
- `scripts/`：内容生成、链接校验、溯源校验、postbuild、HTML 审计。
- `public/`：图片、图标、`llms.txt`、robots、manifest。

## 已知边界

- 术语分类沿用旧站，`general` 与 `psych` 数量不均，尚未重做语义归类。
- `mentions` 是生成器的字面命中，不是人工审定的语义关系。
- 沙盘只模拟日线级买卖，不含涨跌停、停牌、滑点与流动性冲击。
- 人物条目只做方法导航，不评价个人；事实以公开资料为准。
