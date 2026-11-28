# AGENTS.md

面向在本仓库工作的 AI Agent。先读本文件，再动手。

## 命令

```bash
npm ci
npm run gen:content      # 源 JSON -> 全部 MDX（通常由下面的命令自动调用）
npm run gen:data         # 合成行情
npm run test             # 自动重建内容 -> validate-links + check-provenance
npm run check            # precheck 自动重建内容 -> astro check
npm run build            # prebuild 自动重建内容 -> build -> postbuild -> HTML 审计
npm run verify           # 上面三步的全链路
```

Node 版本不足时 `astro` 会直接拒绝运行。Windows 上若 PATH 里的 Node 太旧，可显式使用 `C:\Program Files\nodejs` 下的 Node。

## 事实来源

- 正文与术语：`scripts/source/source.json`
- 静态页与附录：`scripts/source/static.json`
- 节页补充：`scripts/source/enrichment.json`
- 人物/机构：`scripts/source/entities.json`
- 战法卡：`scripts/source/playbook.json`
- 生成器：`scripts/build-content.mjs`

`src/content/docs/` 是**生成产物**，永远不要手改。任何内容修正都要回到源文件，再 `npm run gen:content`。

## 不可破坏的契约

1. `validate-links`：坏链、缺反向索引、结构数量不符，构建必须失败。
2. `check-provenance`：源文件 SHA-256、生成器哈希与 `provenance.json` 不一致，生成文件缺失或出现未登记页面，构建必须失败。
3. `validate-html`：页内锚点、canonical/OG/JSON-LD 必须存在；`aria-labelledby` / `aria-describedby` / `aria-controls` / `aria-owns` 引用的 id 必须存在；新增 `hideTitle` 页面必须自己提供 `id="_top"`（实体页已内置）。
4. 图谱只使用显式链接，不允许算法补边。
5. 所有行情必须是合成数据并在 UI 标注 `DEMO`；不得暗示真实标的或收益承诺。

## 文件地图

| 路径                        | 作用                                       |
| --------------------------- | ------------------------------------------ |
| `src/components/mdx/`       | 页面级 Astro 组件                          |
| `src/components/islands/`   | React 交互组件（图表、计算器、沙盘、图谱） |
| `src/components/overrides/` | Starlight 覆盖组件                         |
| `src/styles/global.css`     | 设计令牌与自定义样式                       |
| `src/data/`                 | 生成的结构、图谱、反向链接、溯源、合成行情 |
| `scripts/`                  | 生成与校验脚本                             |
| `public/`                   | 图标、OG、`llms.txt`、robots               |

## 修改流程

1. 先跑 `npm run test`，确认基线是绿的。
2. 改源文件 / 生成器 / 组件。
3. `npm run test`（会自动重建内容并校验源/生成器哈希）。
4. `npm run check`。
5. `npm run build`，必须看到 HTML 审计通过。
6. 汇报时写清：改了哪些源、生成了多少页面、三条校验结果。

## 写作边界

- 教学，不构成投资建议；不写“稳赚/必涨/保证收益”。
- 人物页不评价个人，只写方法、贡献与常见误读。
- 战法页必须写失效条件与回测协议；没有失效条件的战法卡不允许合入。
- 引用数字必须给基准日或样本范围；不确定就写“约/区间/公开资料”。
