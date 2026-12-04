# 课程源数据

`planning/` 保存课程矩阵、概念台账与内容生成配置；其中 `curriculum.json` 和 `concepts.json` 会直接参与页面渲染，修改后必须重新跑校验与构建。

| 文件 | 用途 |
| --- | --- |
| `curriculum.json` | 10 学院 / 100 章 / 1,000 节的课程矩阵 |
| `concepts.json` | 300 个概念的台账、定义、章节轨迹与学习顺序 |
| `content-profiles.json` | 章节流程、公式与生成模板的配置 |
| `lab-customizations.json` | 30 个重点实验室的定制内容 |

## 修改方式

1. 先改 `curriculum.json`、`concepts.json` 或 `content-profiles.json`，保持章节代码、节 ID、路由唯一。
2. 运行 `node scripts/build-content.mjs` 重新生成 1,000 个 MDX 页面。
3. 运行 `node scripts/audit-content.mjs` 检查结构、长度、重复与前端文案。
4. 运行 `npm run typecheck && npm run build` 验证页面。

`validate-plan.mjs` 是课程矩阵的结构校验脚本；修改 `planning/` 下任何文件后都应运行。
