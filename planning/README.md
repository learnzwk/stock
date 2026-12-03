# 课程源数据

`planning/` 只保存课程的机器可读源，不参与页面渲染，也不是对外文档。

| 文件 | 用途 |
| --- | --- |
| `curriculum.json` | 10 学院 / 100 章 / 1,000 节的课程矩阵 |
| `concepts.json` | 300 个概念的台账、定义、章节轨迹与学习顺序 |
| `concept-definitions.json` | 概念释义的编辑底稿，便于逐条修订 |

## 修改方式

1. 先改 `curriculum.json` 或 `concepts.json`，保持章节代码、节 ID、路由唯一。
2. 运行 `node scripts/build-content.mjs` 重新生成 1,000 个 MDX 页面。
3. 运行 `node scripts/audit-content.mjs` 检查结构、长度、重复与前端文案。
4. 运行 `npm run typecheck && npm run build` 验证页面。

`validate-plan.mjs` 是课程矩阵的结构校验脚本，只在修改源数据后运行。
