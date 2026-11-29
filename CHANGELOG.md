# 变更记录

## 2026-11-29 · Cloudflare Workers 静态部署

- 新增 `wrangler.jsonc`，只声明 `assets.directory = ./dist`，不引入 `@astrojs/cloudflare`；避免 Wrangler 自动配置把纯静态 Starlight 站点转成 SSR 后，在 `satteri/browser.js` 解析可选 WASM 包时失败。
- `wrangler.jsonc` 声明 `stock.stray.fun` 的 `custom_domain` 路由，部署时由 Wrangler/Cloudflare 自动创建 DNS 记录和证书，避免面板只填域名却未落 DNS。
- `scripts/build-content.mjs` 支持 `WORKERS_CI=1` / `BASE` / `SITE` 覆盖：Workers 构建使用根路径 `/` 并以 `https://stock.stray.fun` 为默认正式域名，GitHub Pages 构建保持 `/stock/`；根路径下首页链接统一为 `/`。
- 验证：默认 `npm run verify` 通过（498 页 / 573 HTML 审计）；模拟 `WORKERS_CI=1` 构建通过，canonical/OG 指向 `https://stock.stray.fun/`；`wrangler deploy --dry-run` 读取 1717 个静态文件。

## 2026-11-28 · 深度审计修复

本轮按“现存问题 + 潜藏问题”做全链路审计，修复不改变站点信息架构：

### 收尾复验与补充修复

- 图注在 320px 不再因 `white-space: nowrap` 撑出 4 个页面的横向滚动；图注改为可换行，正文与图例宽度保持 310/380。
- 移动菜单在 390px 下高度恢复为 780px：header 的模糊背景移到伪元素，header 不再成为 fixed 菜单的包含块；Esc 关闭、焦点回到触发器、`main-frame` 与 skip-link 进入 inert，全部实测通过。菜单触发器补足 44px 触摸目标，重复的可访问名已移除。
- `validate-html` 增加 `aria-labelledby` / `aria-describedby` / `aria-controls` / `aria-owns` 引用存在性校验；`postbuild` 修正移动导航按钮的 id/aria-controls，498 页全部生效。
- 498 个内容页的 meta description 唯一且长度 76–150；首页 hero 图补 440×440 固有尺寸，避免 CLS。
- `StockChart` 改为直接 `import('apexcharts')` 并手动 `render()` / `destroy()`，移除 `react-apexcharts` 包装层；主题切换、320/390/1440 三档、空数据与加载失败路径均实测。`CandleChart` 的异常路径补上半初始化实例清理。
- 附录 16 页的标题层级按顺序重映射到 h2 起，`cases` 的 20 个案例标题由纯文本改为 h2；`playbook` 补“10 张战法卡”总览 h2，`TradeSim` 组件标题改 h2，全站 498 页 0 处标题跳级。
- 335 个节页右侧新增“本节导航”五项锚点（底层原理、实战用法、适用/失效/陷阱、一句话记住、局部图谱），五个目标在全部节页存在；`Block`、`Bounds`、`Remember`、`TermCards`、`LocalGraph` 补稳定 id。
- 图谱筛选补 `page` 类别，现为 9 个按钮（全部 + 8 类），计数合计 498；图例补“术语分类”“页面”，共 9 项，390/320px 两行内完整可见，不再横向滚动；新增 `.kg-dot--glossary` / `.kg-dot--page`。
- 五个计算器的数值输入统一支持半角/全角逗号、空格与 `%`；`PositionCalculator` 补科创板 200 股说明，`EdgeCalculator` 明确“半凯利风险预算”是风险金额占权益比例，`ValuationCalculator` 修正 PE 倒数表述。
- 章节序号与节页“本节导航”英文注脚改用可读的 `--muted`，移除低对比度透明度；浅色主题同步修正侧栏标题、阶段胶囊、阶段阶梯与 `--amber` 小标签的对比度，并把巨型装饰序号移入 CSS `content`。Axe WCAG 2.1 AA 扫描的首页、章节、节页、图谱、术语、实体、战法、训练与工具模板在深色/浅色两套主题下均为 0 违规。
- 执行 `npm run format`，51 个未格式化文件收口；`npm ci` 冷安装 421 个包后重新 `npm test` / `npm run check` / `npm run build` 全部通过。README、CONTEXT、CONTRIBUTING、AGENTS 与本轮行为同步。
- 左侧目录改为按“阶 / 章”默认收起，只有“开始”组保持展开；点击组标题展开，当前页所在分组不再自动展开。同步修正主题 `.accordion-content { display: flex }` 覆盖原生 `<details>` 折叠的问题，并补上键盘焦点轮廓；1440px 下 6 个阶段标题一屏可见，390px 移动菜单不受影响。

### 图谱与生成契约

- 修正 `validate-links` 的 stage 边分类：stage→chapter/stage 进入非结构图，chapter/section→stage 仍保持结构边；6 个阶段页不再被误判为孤立节点。
- 图谱显式边按唯一 `source-target` 去重（原 2210 条中 15 条重复，含 `entity/chanzhongshuochan → glossary/technical` 三次）；显示层再折叠 A→B / B→A 反向对，当前为 **1750 条唯一无向边（1416 语义 + 334 顺序）**，底层 **2195 条有向显式边**用于回链，契约边 **3643**；节点 `degree` 改为唯一邻居数，第六阶从 29 降为 **28**。
- 校验失败时不再先覆盖 `knowledge-graph.json` / `backlinks.json`，避免失败构建留下半成品图谱数据。
- 保留实体/战法引用校验、重复 route 检测与 `generatedFiles` 磁盘计数校验。

### 生成器与配置一致性

- `provenance.json` 增加 `generatorHash`；`check-provenance` 同时校验源 JSON 与 `build-content.mjs`，生成器改过但未重建会直接失败。`test` / `precheck` / `predev` / `prebuild` 均先自动重建内容，避免生成物落后于代码。
- `astro.config.mjs` 的 `site` / `base` 与生成器统一读取 `src/data/structure.json`；README、CONTRIBUTING、AGENTS 的构建流程同步为“自动重建”。
- 节、章、阶段、核心术语、实体与附录页 description 截断改为按标点收尾并追加省略号，避免 meta description 停在半个句子。
- 章末练习不再对只有 2 节的章重复同一节；生成页补齐 `Aside` / `Case` / `Formula` / `Inset` 导入；`figSize` 对缺失或非法 viewBox 直接失败，不再静默回退 720×400。
- 前言中的章/节/训练单元数与规则基准日由生成器回填，避免 `front.preface` 硬编码与 `structure.json` 漂移。

### 计算器边界

- `PositionCalculator`：账户权益、价格、风险比例全部按非负值处理；风险比例上限 100%；建议手数同时受“风险预算”和“账户现金”约束，避免算出买不起的仓位。
- `ReturnCalculator`：初始资金为 0、持有年数 ≤ 0 时给出明确错误；期末资金为 0 时 CAGR 正确显示 −100%、资金倍数显示 0.00×；回撤限制在 0–100%，0% 回撤显示 +0.0%，100% 回撤显示“无法回本”。
- `ValuationCalculator`：价格/EPS/BVPS/DPS/合理 PE 非负；价格 ≤ 0 时不再输出负 PE；0 值可计算的指标显示 0.00 而不是“—”；目标价与上行空间只在可计算时显示。
- `EdgeCalculator`：零亏损边界的盈亏比/利润因子/盈亏平衡胜率统一显示 ∞ / — / 0.0%，避免 0 值被误显示为缺失。

### 模拟沙盘

- 买入改用自增 `id` 作为成交键，修复同一天同价同量多次买入导致的重复 key。
- T+1 改为按“当日买入数量”锁定：隔日加仓不会把旧持仓一起锁死；部分可卖时只卖出可卖数量，并提示剩余锁定股数。
- 自动播放依赖补全现金/持仓，买入或卖出后计时器使用最新状态；空数据与非法价格均有防护。

### 构建与部署

- `gen-demo-data` 接入 `precheck`、`predev`、`prebuild`：全新的 checkout 不再因缺少未被 git 跟踪的 `sim-bars.json` 在类型检查或构建阶段失败。
- 构建前的数据生成是确定性的；生成的页面、图表和沙盘使用同一份合成行情。
- 移除浏览器已废弃的 `apple-mobile-web-app-capable`，改用标准 `mobile-web-app-capable`，控制台不再出现该弃用警告。
- 清理未接入的 `scripts/source/pattern-index.json` 与从未被页面引用的 `public/pattern` 重复 SVG 副本；形态图鉴继续使用 `source.json` 的内联 SVG。
- `check-provenance` 新增未注册源文件扫描：`scripts/source/*.json` 若未写入生成器和 `SOURCE_HASHES`，构建直接失败，防止再次出现“看似有源、实际未被使用”的死文件。
- 修复 favicon 双 base：Starlight 会给相对 favicon 自动拼接 base，配置改为 `favicon: 'favicon.svg'`，最终输出 `/stock/favicon.svg`，不再出现 `/stock/stock/favicon.svg`。

### 一致性与主题

- 节页页脚、首页入口、术语搜索占位符、工具台文案、`astro.config.mjs` 的站点描述与 `site.webmanifest` 描述改为读取 `structure.json` / 实际源数组，不再手写 6/52/335/433 等总数。
- 主题切换时同步更新 `documentElement.style.colorScheme`，修复从深色切到浅色后原生控件与滚动条仍按深色渲染的问题；显式浅色选择继续优先于默认深色。

### 交互与可访问性

- 移除全部 12 个 React islands 的 `// @ts-nocheck`：`astro check` 现在覆盖交互层，类型错误不再被静默跳过。
- `CandleChart` / `StockChart`：空数据显式提示；图表异步加载失败可显示错误；K 线区间摘要表始终保留（图表就绪后转为 `sr-only`）并通过 `aria-describedby` 关联，屏幕阅读器不再只看到空 Canvas。
- `KnowledgeMap`：折叠章节只在展开时渲染小节链接，关闭状态的链接不再进入 Tab 顺序；`aria-controls` 改用稳定 id。
- `KnowledgeGraph`：`autoPauseRedraw` 不再让 498 个节点持续重绘；Hover 时用 420ms `requestAnimationFrame` 循环主动刷新，移出后落到最终帧；图谱画布尺寸改为测量实际 Canvas 区域（不再用包含工具栏的整卡高度），移动端筛选条改为单行横向滚动，修复 Canvas 内部高度大于可见区域、节点被裁切的问题。图谱图例补人物/机构与附录，主题切换时重读调色板并刷新 Canvas；高亮虚线改用主题墨色，浅色主题下不再出现白线不可见。
- `CostCalculator` 往返保本改为按“实际买入成本”计算，而不是简单除以成交额。
- `TradeSim` 在空仓与全部持仓被 T+1 锁定时都禁用卖出按钮，并显示“空仓”/“T+1 锁定”；不再让人误以为可以卖出。
- 局部图谱按无向端点二次去重（语义边优先于结构边），修复反向边叠线；中心节点颜色跟随当前页类型，SVG 渐变 id 改为 `useId` 唯一值；右侧反向链接在移动端隐藏，避免占满阅读区。
- 移动端图谱图例补入术语分类与页面类型，现为 9 项并允许换行；390px 与 320px 均完整可见，不再依赖横向滚动；图谱筛选合计与 498 个节点一致。Starlight 分页在窄屏允许长标题换行，修复第六阶长标题把页面撑出横向滚动的问题。
- `CandleChart` 主题切换时同步刷新成交量柱颜色；`postbuild` 404 页补 `<main>` 与 favicon，并修复旧路径归一化正则的语法错误；`site.webmanifest` 的 `id` / `start_url` / `scope` / 图标路径改为按 `structure.base` 生成。
- `ChapterGrid` 的 `lead` 保留完整导语，由组件按标点收口到 60 字；生成器不再提前截断，标点收口逻辑真正生效。
- 阶数中文标签统一走 `chineseNumber`，超过六阶不会出现 `第undefined阶`；首页“六阶地图/刻度”与规则基准日改由 `structure.json` 提供。

### 文档与资产

- 移除两个没有直接 import 的顶层依赖（`@astrojs/markdown-remark`、`oxc-transform-react`）：它们仍由 Astro / React 集成按需传递；`package-lock.json` 同步更新。
- README 的图谱计数同步为 **1750 / 1416 / 334 / 3643**（底层有向边 2195）、第六阶 **28** 连接；目录不再写死“五个计算器”。
- `Figure` 读取 SVG 前增加 base 前缀与 `public/` 路径逃逸校验；缺失资源仍然直接失败。
- `PageSidebar`、`HomeDashboard`、`KnowledgeMap`、`LocalGraph`、`StrategyCard` 的 `/stock` 前缀改读 `structure.base`；React 侧改读 `import.meta.env.BASE_URL`。

## 2026-11-28 · 相似项目融合升级

把 GitHub 上 8 个相近项目的可取部分落到本站，页面从 480 增至 498：

### 内容层

- 新增 `scripts/source/entities.json` 与 `/entity/` 索引：12 位投资者/研究者（格雷厄姆、费雪、巴菲特、芒格、林奇、索罗斯、利弗莫尔、江恩、艾略特、缠中说禅、西蒙斯、达利欧）+ 3 家交易所（上交所、深交所、北交所）。
- 每个人物/机构页包含：核心命题、核心贡献、方法关键词、常见误读、著作/节点、关联章节、关联术语，并自动进入图谱（`entity` 类型）。
- 新增 `scripts/source/playbook.json` 与 `/appendix/playbook/`：10 张同构战法卡（主升浪回踩、二波、箱体突破、缩量回踩 MA20、均线多头、MACD 零轴金叉、业绩超预期缺口、行业 ETF 轮动、网格、定投+再平衡），每张含成立条件、入场、出场、风控、失效、回测要点与伪代码。

### 工具层

- 新增 `CostCalculator`：佣金、印花税、过户费、实际收支与往返保本涨幅（双边费用口径）。
- 新增 `EdgeCalculator`：期望值（R）、盈亏比、盈亏平衡胜率、利润因子、半凯利仓位上限。
- 新增 `/tools/simulator/` 模拟交易沙盘：260 根合成日线、100 股整手、T+1、佣金最低 5 元、卖出印花税、自动播放、资产/回撤/胜率统计与成交日志。

### 阅读与图谱

- 新增 `LocalGraph`（Astro 取数 + React SVG 放射布局），嵌入 335 个节页、56 个核心术语页、人物页、战法页与工具页；附可访问链接列表。
- 全站图谱新增 `entity` 节点类型、配色与筛选按钮；节点总数 498、显式连接 2210（1542 语义 + 668 顺序；后续去重为 1750 / 1416 / 334），阶段页不再被结构边隐藏为孤立节点。
- 首页统计改为 6 项（阶/章/节/术语/人物/战法），入口从 4 个扩到 6 个；侧栏新增「人物与机构」「模拟交易」「战法卡」。

### 工程契约

- 新增 `scripts/check-provenance.mjs`：校验源文件 SHA-256、生成文件清单、结构计数与 `llms.txt`。
- 新增 `src/data/provenance.json` 与 `public/llms.txt`；`/appendix/sources/` 公开 raw → generated 流水线。
- `package.json` 新增 `gen:content`、`gen:data`、`check:provenance`、`verify`；`prebuild` 同时执行链接与溯源校验。
- 新增 `CONTEXT.md`、`CONTRIBUTING.md`、`AGENTS.md`、`CHANGELOG.md`。

### 修复

- 实体页 `hideTitle` 导致 Starlight 目录的「概述」指向不存在的 `#_top`；在实体 hero 上补 `id="_top"`，HTML 锚点审计恢复通过。
