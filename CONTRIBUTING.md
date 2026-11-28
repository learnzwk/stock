# 贡献指南（CONTRIBUTING）

## 最重要的规则

**不要直接编辑 `src/content/docs/` 下的任何文件。** 这些 MDX 由 `scripts/build-content.mjs` 生成，下一次生成会全部覆盖。

要改内容，改这些地方：

- 正文、术语、章节结构：`scripts/source/source.json`
- 前言、附录、工具页：`scripts/source/static.json`
- 节页补充字段：`scripts/source/enrichment.json`
- 人物/机构：`scripts/source/entities.json`
- 战法卡：`scripts/source/playbook.json`
- 版式、组件、样式：`scripts/build-content.mjs`、`src/components/`、`src/styles/global.css`

改完后执行：

```bash
npm run test   # 自动重建内容 -> 链接契约 + 源/生成器溯源契约
npm run check
npm run build
```

`npm run test`、`npm run check`、`npm run build` 与 `npm run dev` 都会先执行生成器；不需要手工记得 `gen:content`。

## 新增一个人物/机构

在 `scripts/source/entities.json` 追加对象，字段必须完整：

```json
{
  "slug": "graham",
  "type": "person",
  "name": "本杰明·格雷厄姆",
  "en": "Benjamin Graham",
  "life": "1894–1976",
  "role": "价值投资之父",
  "one": "一句话核心命题",
  "contributions": ["贡献一", "贡献二"],
  "method": ["关键词"],
  "misread": "最常见的误读",
  "works": ["著作或关键节点"],
  "chapters": [24, 37],
  "terms": ["安全边际"]
}
```

规则：

- `chapters` 必须是真实存在的章号（1–52）；不存在的章号会让生成直接失败（`process.exit(1)`）。
- `terms` 必须是 `source.json` 术语表里的**完整名称**；不存在的术语会让生成直接失败。
- `misread` 必填：只写“他很强”的人物页没有价值，写清“哪里容易被学歪”才有。
- 事实不确定时，宁可写“活跃年代”或“生卒存在争议”，不要编造日期。

## 新增一张战法卡

在 `scripts/source/playbook.json` 追加对象。以下字段缺一不可：

`slug`、`name`、`tag`、`horizon`、`thesis`、`setup[]`、`entry`、`exit`、`risk`、`fail`、`backtest`、`code`、`chapters[]`、`terms[]`。

写作要求：

- **先写失效条件**：写不出“什么情况下这套战法不成立”，就不要加。
- **不承诺收益**：禁止“稳赚”“必涨”“胜率 90%”这类表述；只写条件、流程与验证方法。
- **代码是伪代码**：Python/pandas 片段只作回测思路示范，不保证可直接运行。
- **必须带免责声明**：页面模板已统一加“仅用于教学与研究，不构成投资建议”。

## 加链接与术语

- frontmatter `links` 只能写站内真实路径；坏链会让 `validate-links` 失败。
- 生成器只把 frontmatter `links` 写成页面关系；正文方括号会被转义，`[[术语名]]` 只保留给手写 MDX 的兼容校验，不要写在 `scripts/source/*.json` 里。
- 新增术语直接进 `source.json` 的术语表；只有进入核心术语集合的术语才会独立成页。

## 内容风格

- 每节保持统一结构：一句话定义 → 生活类比 → 底层原理 → 实战用法 → 适用/失效/陷阱 → 一句话记住。
- 少用形容词，多写条件与数字；数字必须给基准日或样本范围。
- 不写“必然”“一定”；写“在什么条件下、概率大概如何、错了怎么办”。

## 提交前检查

```bash
npm run test        # 链接契约 + 溯源契约
npm run check       # astro check
npm run build       # astro build + postbuild + HTML 锚点审计
```

三条全绿再提交。若改了源文件或生成器但没重新生成，`npm run test` 会自动重建；`check:provenance` 会同时报告源哈希或生成器哈希不一致。
