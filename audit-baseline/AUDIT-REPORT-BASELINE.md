# 股票六阶 · 全项目逐文件审计报告

- 审计对象：`K:\gp\stock`（Git 分支 `fumadocs-migration`，领先 `origin` 2 个提交）
- 审计日期：2026-12-03（Asia/Shanghai）
- 线上域名：`https://stock.stray.fun`
- 审计边界：排除 `node_modules`、`.next`、`.open-next`、`.git`、`.wrangler`
- 基线文件：1,229 个（`audit-files.txt` 的 1,229 行）
- 当前文件：1,231 个（基线 + `audit-files.txt`、`terms-audit.txt` 两个审计工件；`audit-links.cjs` 已在基线内）
- 逐文件结论：`AUDIT-FILES.csv`（1,231 行，每行一个文件；本报告附录 D 为同一份表）

**总判定：不通过。**

这不是“跑完 `audit` 拿到 0/0/0”的通过，而是逐文件、逐段、逐句审查后的不通过。项目“能构建、能打开、结构完整”，但公开内容、术语分类、概念语义、题库覆盖、计算器和学习系统存在大量真实错漏；其中一部分会被学习者直接当成知识或计算结果使用。

---

## 0. 结论摘要

### 0.1 文件级最高严重度

按“一个文件的最高问题级别”统计：

| 级别 | 文件数 | 含义 |
| --- | ---: | --- |
| P0 | 8 | 阻断性：公开页面直接展示内部标记、错误术语分类、错误计算、错误章节机制或最后一章越界 |
| P1 | 239 | 系统性：同一错误跨大量页面，或公开文案与数据直接冲突 |
| P2 | 826 | 局部/模板/维护性：单页硬编码、死代码、陈旧数据、文档漂移、模板体 |
| P3 | 158 | 观察项：命名、排版、防御性代码、构建残留等，不阻断使用 |
| **合计** | **1,231** | 1,229 基线 + 2 个审计工件 |

上面的“文件数”不是“问题数”。一个 `LessonPage.tsx` 可以影响 1,000 个节页；一个 `terms.json` 可以影响 433 个术语页。因此本报告同时给出**问题组**和**逐文件结论**，不把“文件级 P0=8”误读为“只有 8 个错误”。

### 0.2 问题组数量

- **P0：11 组**
- **P1：20 组**
- **P2：18 组**
- **P3：8 组**

每组在下面给出证据文件/行号、影响面、修复方向。

### 0.3 最重要的一句话

**这套站现在是“1,000 个可构建的模板页 + 300 个内部规划概念 + 433 条分类错位的术语 + 670 道覆盖 36/100 章的旧章节题”，不是审计脚本所宣称的“1,000 节逐节课程、433 张可追溯术语卡、100 章章测”。**

---

## 1. 审查方法与覆盖

### 1.1 逐文件覆盖

1. **1,000 个 `.mdx`**：逐个读取 frontmatter、全部 H2、正文；不是抽样。
2. **229 个非 MDX 文件**：包括 121 `.json`、50 `.tsx`、20 `.ts`、9 `.mjs`、11 `.log`、4 `.png`、2 `.md`、1 `.cjs`、1 `.css`、1 `.svg`、1 `.yml`、1 `.tsbuildinfo`、1 `.webmanifest`、1 `.jsonc` 及 `.prettierignore/.gitignore/.editorconfig/.nvmrc/.nojekyll` 等 dotfiles。
3. **数据全量解析**：`planning/*.json`、`data/catalog/*.json`、`public/data/quiz.json`、`public/data/sections/*.json`、`content/manifest.json`、`content/knowledge-audit.json`。
4. **日志全量聚合**：`.wrangler-tail.log`、`.wrangler-tail2.log`、`.cf-preview.err.log`、`.cf-build-final-2.log`。
5. **脚本全量阅读**：`build-content`、`build-data`、`build-practice`、`build-section-html`、`audit-content`、`audit-knowledge`、`validate-plan`、`patch-opennext`。
6. **仓库外残留单独清点**：`K:\gp` 外层 159 个调试/预览文件，不计入 1,229 基线，列在附录 E。

### 1.2 句级扫描（“一个字一个词”的可核验部分）

对 1,000 个 MDX 去 frontmatter、去标签、去代码块后做句级统计：

| 指标 | 结果 |
| --- | ---: |
| 句子出现总次数 | 31,004 |
| 唯一句子类型 | 4,870 |
| 重复出现的句子类型 | 1,096 |
| 重复句子的总出现次数 | 27,230 |
| 出现在 50 个以上文件中的句子类型 | 155 |
| 段落出现总次数 | 12,937 |
| 唯一段落类型 | 4,311 |
| 重复段落类型 | 613 |

出现次数最高的句子包括：

- “读这一节时，别急着记结论，先看清楚：谁在做决定、他拿什么数据、失败时损失落在谁身上”——1,000 次
- “把这一节放回本章”——1,000 次
- “如果概念还说不清，先别急着做后面的算账；公式只会把模糊的判断包装得更精确”——1,000 次
- “学完一节，至少要用自己的话回答一次‘所以呢’，否则这一页就只是看过”——1,000 次
- 每个学院领域的第一句（如“开盘前的集合竞价、盘中的订单撮合、收盘后的结算……”）——各 210 次

这不是“写得相似”，而是**同一套模板句在 1,000 个页面复用**。它直接反驳 `README` 的“每节 800–1,100 字、逐节知识”和 About 的“每节都有明确目标、练习和验收”。

### 1.3 长度实测

去 frontmatter、去标签后：

| 口径 | 最小 | 最大 | 平均 | 超阈值 |
| --- | ---: | ---: | ---: | --- |
| 普通字符 | 811 | 1,288 | 920 | >1,100：12 篇；<800：0 篇 |
| 纯汉字 | 636 | 1,087 | 745 | <800：777 篇；>1,100：0 篇 |

`README` 的“800–1,100 字”无论按普通字符还是纯汉字都不能严格成立；按纯汉字，77.7% 的节不足 800 字。

### 1.4 自动化结果只作为背景

已运行并通过：

- `npm run validate:plan`：PASS，10 学院、100 章、1,000 节、19,000 分钟、300 概念、100 锚点、200 候选、30 定制实验室。
- `npm run audit`：P0=0、P1=0、P2=0；`contentFiles:1000`、`avgChars:920`、最短 811、`quiz:1103`、`terms:433`、`concepts:300`、`sectionHtml:1000`、`labs:100`、`customLabs:30`、`cases:300`、`sourcedCases:15`、`redirects:399`。
- `npm run audit:knowledge`：`checks` 为 chapters 100、sections 1000、mechanismTables 100、formulaMatched 59、formulaOmitted 41、conceptDefinitions 300；`issueCount:0`。
- `npm run typecheck`：通过。
- `npm run build`：Next 16.4.6 Turbopack 构建通过，生成 2,511 个静态页面。

**这些 0 只证明“现有规则没有命中”，不证明“内容正确”。** `audit-content` 只把 P0 设为退出码失败；`audit-knowledge` 的 `expectedRows` 在缺失 `chapterFlows` 时回退到学院级 `collegeFlows`，C9.8 的交易系统链因此被判为“正确”。两个脚本都不检查术语分类语义、概念 `notes`、公式方向、章节流程适配、模板重复、最后节“下一节”、重复 H2、题目来源精度和事实真实性。

---

## 2. P0：阻断性错漏

### P0-01　300 个概念页把内部规划语渲染为“学习提示”

证据：

- `planning/concepts.json`：300 个概念的 `notes` 只有两种值：
  - 100 条：“P1 锚点概念：已定义、已挂轨迹；P2 补术语卡与题。”
  - 200 条：“P1 候选概念：已占位、已挂轨迹；P2 内容评审后转正并补定义。”
- 200 个候选概念的 `definition` 全部非空；其中 `二级市场` 等定义已经完整写出。`notes` 说“补定义”与数据自相矛盾。
- `app/(site)/glossary/concept/[id]/page.tsx` 第 84 行：
  ` <p className="prose">{concept.notes}</p> `
  这段直接渲染在“学习提示”标题下。
- 600 个 `assessment` 引用（如 `q-c1-1-01-01`）与 `public/data/quiz.json` 的 1,103 个题目 id **0 匹配**；概念页第 114 行仍显示“题目标记 {concept.assessment.length}”。

影响：

- 300 个公开概念页出现“P1/P2、锚点/候选、补定义/转正”等内部阶段编号和未完成语义。
- 200 个“候选”概念既有定义，又被文案称为“补定义”，公开页面自相矛盾。
- 600 个题目标记没有任何可点击、可对应的真实题目；用户看到的是数字，不是题。

修复方向：

1. 公开页面停止渲染 `notes`；把编辑备注移到不公开的 `editorNotes` 字段。
2. 候选概念要么补齐后转正，要么从公开 `concepts` 中移除；不能把“占位”发布。
3. 重新生成 `assessment`，直接使用题库真实 id；页面提供可点击的题目入口，或彻底移除“题目标记”。

### P0-02　433 条术语的分类大面积错位

证据：`data/catalog/terms.json` 的 `cat` 实际分布为：

| cat | 数量 |
| --- | ---: |
| general | 118 |
| capital | 60 |
| derivatives | 58 |
| rules | 55 |
| technical | 45 |
| fundamental | 42 |
| macro | 38 |
| system | 15 |
| psych | 2 |

错位样例（已逐条核对原文）：

- `#23 资产负债率` → `derivatives`
- `#22 毛利率` → `macro`
- `#34 北向资金` → `macro`
- `#38 股权激励` → `derivatives`
- `#21 ROE` → `capital`
- `#404 到期收益率（YTM）` → `macro`
- `#247 压力测试` → `derivatives`
- `#423 交割单` → `technical`
- `#155 逆回购` → `rules`

同义/拆分重复 5 组：

- `#7 融资融券` / `#87 两融`
- `#13 内盘 / 外盘` / `#109 内盘`
- `#13 内盘 / 外盘` / `#110 外盘`
- `#14 委比 / 委差` / `#107 委比`
- `#14 委比 / 委差` / `#108 委差`

术语定义事实错误：

- `#0 一手`：“A 股最小交易单位，1 手 = 100 股。”与 `#416 整手` 的“科创板最低申报数量为 200 股”冲突。`#416` 是更准确的补充；`#0` 应改成“沪深主板通常 100 股，科创板最低 200 股，其他板块以交易所/券商规则为准”。
- `#144 GDP`：“衡量经济总量增速。”GDP 衡量的是经济总量/产出，不是增速；增速是 GDP 增长率。
- `#155 逆回购`：“央行短期投放或回笼流动性的公开市场操作。”逆回购只投放流动性；回笼是正回购。
- `#166 公募基金`：“面向公众募集、在交易所销售的基金。”多数公募基金并非场内销售；场内 ETF/LOF 只是其中一部分。
- `#407 强制赎回`：“未转股份额”是病句/用词错误，应为“未转股部分/份额”。

影响：433 个术语页的分类、同分类相关词、搜索关键词和“从课程中学”章节全部被污染。

修复方向：

1. 建立受控分类表（与课程学院/章节能一一解释），逐条重标 433 条；不能按关键词批量猜测。
2. 合并 5 组同义/拆分条目，保留一个规范名 + 别名。
3. 逐条修订 GDP、逆回购、公募基金、交割单、强制赎回等定义；`#11/#41` 的沪深主板 ST/*ST 10% 是当前正确规则，**不要**按旧 5% 改错。

### P0-03　术语详情把“分类”硬映射成“章节”，所有同分类术语指向同一章

证据：`app/(site)/glossary/term/[id]/page.tsx` 第 25–36 行：

```ts
const chapterCode =
  {
    derivatives: 'C7.4',
    macro: 'C8.1',
    psych: 'C9.8',
    system: 'C9.1',
    capital: 'C6.1',
    fundamental: 'C4.1',
    technical: 'C5.2',
    rules: 'C1.1',
    general: 'C1.1',
  }[term.cat] ?? 'C1.1';
```

后果：

- 全部 `psych` 术语都跳到 C9.8“压力测试与尾部风险”——心理学术语被指向压力测试章。
- 全部 `derivatives` 术语都跳到 C7.4“期货、基差与展期”——资产负债率、股权激励等也被指向衍生品章。
- 全部 `macro` 术语都跳到 C8.1“GDP、增长与产出”——毛利率、北向资金也被指向宏观章。
- 全部 `rules`/`general` 术语都跳到 C1.1“证券市场生态与产品地图”。
- “同分类术语”基于错误 `cat`，相关词同样错位；`term.w` 统一叫“常见误读”，但很多 `w` 是风险提示/注意，不是严格反例。
- “来源”只写“股票六阶术语库 · 分类 · 核心术语/术语”，不是可追溯来源。

影响：433 个术语页的“从课程中学”按钮和同分类推荐全部不可信；“每张卡都挂在具体章节”的宣传不成立。

修复方向：

1. 术语数据增加真实 `sectionId` / `chapterCode` 字段，逐条维护；没有映射就不显示“从课程中学”。
2. 不要用 `cat` 推断章节；分类只用于浏览。
3. “来源”改为可追溯的编辑来源/版本，或明确写“站内术语卡，无外部来源”。

### P0-04　1,000 个节页重复同一个 H2，且 TOC 不包含它

证据：

- 1,000/1,000 个 MDX 正文都含 `## 把这一节放回本章`。
- 每个 MDX 有 2–6 个 H2，合计 4,000 个 H2。
- `components/docs/LessonPage.tsx` 第 95–99 行又追加同名 H2：
  ` <h2>把这一节放回本章</h2> `
- 页面实际出现两个同名 H2；`LessonPage` 的 `toc` 只来自 `getSectionContent` 解析的 MDX 标题，不包含追加的 H2。

影响：1,000 个公开节页出现重复标题；右侧目录少了“本章十节”这一块，锚点导航不完整。

修复方向（二选一）：

- 删除 `LessonPage.tsx` 第 95–99 行的追加标题，保留 MDX 里的 H2；或
- 从 MDX 删除该 H2，由组件统一生成，并把生成的标题加入 TOC。

不要两边都留。

### P0-05　C9.8“压力测试”的机制节写成了交易系统流程

证据：`content/chapters/C9.8/mechanism.mdx` 的因果链是：

> 写下假设 → 定义信号 → 分配风险 → 执行与记录 → 复盘与改规则

参与者是“交易者、规则、仓位、市场和自己的情绪”；机制表五行全部是交易系统流程（写下假设/定义信号/分配风险/执行与记录/复盘与改规则），与“压力测试与尾部风险”无关。

根因：

- `planning/content-profiles.json` 的 `chapterFlows` 只有 17/100；C9 全 10 章没有 `chapterFlows`。
- `scripts/build-content.mjs` 在缺失时回退到学院级 `DOMAINS['system-risk-psychology']`，该学院的流程正是交易系统五步。
- `scripts/audit-knowledge.mjs` 的 `expectedRows(chapter)` 在缺失 `chapterFlows` 时回退 `collegeFlows`，于是把同一套交易链判为“机制表与画像一致”，`issueCount:0`。

影响：C9.8 是“压力测试”主章，却教“写假设、定义信号、分配风险”；C9.2 等章节也复用同一链。不是排版问题，是知识错误。

修复方向：

1. 为 C9.8 写真正的压力测试流程：设定情景 → 映射敞口 → 冲击假设 → 重估损失 → 保证金/流动性缺口 → 生存性判断 → 复盘。
2. 为 C9 全 10 章补 `chapterFlows`；缺失时 `audit-knowledge` 应报 P0，不允许回退学院流。

### P0-06　最后一章最后一节仍写“再进入下一章”

证据：`content/chapters/C10.10/evidence.mdx` 第 50 行：

> 做完这一节，回到本章目录，把结果记进学习进度，再进入下一章。

第 58 行：

> 下一节会沿着数据与问题 → 因子构建 → 回测 → 组合构建 → 独立评审继续往下走。

C10.10 是第 100 章最后一章、第 10 节最后一节，没有下一章，也没有下一节。

同时 100/100 个 `evidence` 节都写“再进入下一章”；99 个中间章确实有下一章，不能一概判错；**只有 C10.10 是确定的越界错误**。

影响：毕业项目最后一页把学习者导向不存在的“下一章/下一节”，破坏完成感与导航。

修复方向：最后一节改成“回到毕业项目/学习中心/结课”，并把“下一节会沿着……”改为“回看整门课的证据链”。

### P0-07　41 个无公式章节被要求“套用本章公式算一遍”

证据：

- `planning/content-profiles.json` 的 `formulas` 只有 59/100；41 章无公式。
- 41 个无公式章包括 C1.1、C1.2、C1.3、C1.5、C1.6、C1.7、C1.10、C3.8、C3.9、C4.7、C4.9、C4.10、C5.2、C5.3、C5.6、C5.7、C5.10、C6.1、C6.4、C6.6、C6.7、C6.9、C6.10、C7.6、C7.7、C7.9、C7.10、C8.7、C8.8、C8.9、C8.10、C9.2、C9.9、C9.10、C10.1、C10.2、C10.4、C10.6、C10.7、C10.9、C10.10。
- 100/100 个 `guided-practice` 都含“套用本章公式算一遍”。
- `C1.1/pre-test.mdx` 仍写“第 4 节统一口径，第 5 节完整算一遍”，而 `C1.1/formula.mdx` 写“## 这一章不强行套公式”。

影响：41 个章节的练习指令与公式节直接矛盾；C1.1 的前测/练习把“没有公式”包装成“必须算”。

修复方向：按章节画像生成练习指令；无公式章改为“写口径、列变量、做反例”，不要出现“套公式”。

### P0-08　四个计算器的真实计算错误

证据：`components/tools/CalculatorSuite.tsx`。

`CostTool`：

```ts
const buyCost = b * n * (1 + slip) * commissionRate;
const sellCost = s * n * (1 - slip) * commissionRate + s * n * 0.001;
const gross = (s - b) * n;
const net = gross - buyCost - sellCost;
```

错误：

1. 滑点只乘在佣金计费基数上，毛收益仍用未滑点价格；滑点几乎不生效。
2. 印花税按卖出金额 0.1% 计；A 股自 2023-08-28 起为 0.05%。
3. 未计最低佣金 5 元；未计过户费。
4. 盈亏平衡涨幅只用 `(buyCost + sellCost)/(b*n)`，没有按卖出净额重算，也没有把滑点计入毛收益。
5. 输入 `n` 可为负、佣金/滑点可为负，没有校验。

复算（b=10、s=10.5、n=1000、佣金 0.03%、滑点 0.1%）：

- 工具净收益：483.35 元；滑点改成 0 仍是 483.35 元，证明滑点几乎无效。
- 按滑点后成交价 10.01/10.4895、印花税 0.05% 复算：真实净收益约 468.11 元。
- 工具高估约 15.24 元；印花税按 0.1% 多收约 5.25 元。

`PositionTool`：

- “一手取整”只按 100 股，未覆盖科创板最低 200 股等差异。
- `perShare = max(0, entry - stop)` 只支持多头，未声明。
- “持仓金额”用未取整股数，与“一手取整”结果不一致。
- “最大亏损”显示的是风险预算 `risk`，不是实际股数 × 每股风险。

`ReturnTool`：初始资金为 0 时，`(f / i || 0)` 中 `Infinity` 是真值，显示 `Infinityx`。

`EdgeTool`：胜率 120%、负数、平均盈利为负等异常输入没有限制，会输出无意义结果。

影响：`/tools/` 公开宣称“结果可以手算复核”，但成本、仓位、复利、期望值四个工具均有错误或未声明边界。

修复方向：

1. 用实际成交价重算买入/卖出金额、佣金、印花税、过户费、最低佣金；滑点进入现金流，不只进入佣金基数。
2. 盈亏平衡按卖出净额解方程。
3. 仓位按板块最小申报单位取整；区分多空；最大亏损用实际股数 × 每股风险。
4. 初始资金 0 显示“—”而不是 Infinity；EdgeTool 校验 0–100% 胜率与非负盈亏。

### P0-09　1,000 节正文是模板体，不是逐节知识

证据（不只是“相似”，而是同一批句子在大量文件中复用）：

- 31,004 个句子中只有 4,870 个唯一类型；1,096 个句子类型重复出现，累计 27,230 次；155 个句子类型出现在 50 个以上文件。
- 1,000/1,000 含“这是「”“本章的主概念是”“同时要带上”“读这一节时，别急着记结论”“下一节会沿着”。
- 1,000/1,000 含 `## 把这一节放回本章`。
- 100/100 个 `worked-example` 共用 `期初基准 | 100`、`结果/不利波动 | 1.36` 等同一组数字。
- 100/100 个 `case` 节都写“正例：方法在哪里起了作用 / 反例 / 失败案例”，但 `roleBody` 的 `case` 不使用 `practice.json` 的 3 个真实/教学案例；`decision` 只给通用清单；`evidence` 只给通用证据包要求。
- `C8.1/concept.mdx` 声称“你需要知道它包含什么、不包含什么”，正文没有列出任何 GDP 包含/排除项。
- `C3.1/concept.mdx` 只重复“资产 = 负债 + 所有者权益”，没有三表勾稽的具体关系。
- `C1.9/formula.mdx` 只有“交易成本率 =（佣金 + 税费 + 价差 + 冲击成本）÷ 成交金额”，没有印花税/佣金/过户费具体费率。
- `C4.5/formula.mdx` 的 DCF 公式含终值项，但没有 WACC 构建、FCF 口径、终值增长率推导。

影响：1,000 个页面“能读”，但大量页面不能支撑“逐节学习目标、800–1,100 字、案例/决策/证据按章定制”的宣传。案例、决策、证据三节尤其明显：它们给的是写作框架，不是本章材料。

修复方向：这不是改几句话能解决的；需要按 100 章重新写 1,000 节的逐节内容，至少先重写 41 个无公式章和 5 个公开事件章，再逐步替换模板。`scripts/build-content.mjs` 的 `roleBody` 必须接收并使用 `practice.json` 的本章案例、决策、证据标准，不能只用学院级 `DOMAINS`。

### P0-10　题库第一题 `q-0` 复制错误“一手”定义

证据：`public/data/quiz.json` 的 `q-0` 直接使用 `#0 一手` 的错误定义“1 手 = 100 股”，没有覆盖科创板 200 股例外。术语题和章节题都可能把它传播给学习者。

影响：题库是考试/练习入口，错误事实会被反复强化。

修复方向：与 `#416 整手` 统一口径；题目改为“沪深主板通常 100 股，科创板最低 200 股”，并增加板块例外题。

### P0-11　670 道章节题只覆盖 36/100 章，却被写成“每章 10 题章测”

证据：

- `public/data/quiz.json`：1,103 题 = 670 章节题 + 433 术语题。
- 670 道章节题来自旧站 52 个章组。
- `scripts/build-data.mjs` 第 18–22 行用 `if (!chapterByLegacyRef.has(ref))` 做 first-wins 映射；52 个旧章号中有 30 个同时映射到 2–3 个当前章。
- 按 first-wins 统计：当前只有 36 章有章节题、64 章为 0 道；如果只接受唯一映射，只有 15 章有题、85 章为 0。
- `planning/curriculum.json` 给全部 100 章写 `assessments.chapterTest: 10`；`assessments` 除类型定义外没有 UI 使用。
- `ChapterPage` 第 105 行写“每节末尾有检查，章末有测验”，但全站没有按章测试入口；`ExamCenter` 只有全部/术语/章节三个范围，没有按章/按节入口。

影响：100 章“每章 10 题章测”的语义与实际题库不一致；64 章（唯一映射口径 85 章）没有章节题；用户看不到章测入口。

修复方向：

1. 改为显式 `legacyRef → currentChapter` 映射表，禁止 first-wins 静默归属；多重映射必须人工裁决。
2. 为 100 章补章节题，或把 `assessments.chapterTest` 改为真实覆盖数，并在 UI 提供按章测试。
3. `source` 拼到节页，`sectionId` 改为当前 `C1.1.01` 格式，而不是旧 `chapter/01/1-1`。

---

## 3. P1：系统性错误

### P1-01　`getPrevNext` 在 9 个学院边界跨阶回跳

`lib/curriculum.ts` 的 `getPrevNext` 按 `allChapters` 数组顺序取相邻；`curriculum.json` 的章节按学院分组（C1.1–C1.10、C2.1–C2.10……），不是按 S1→S6 排序。

实测 9 个边界：

- C1.10（S5）→ C2.1（S1）
- C2.10（S5）→ C3.1（S1）
- C3.10（S6）→ C4.1（S1）
- C4.10（S6）→ C5.1（S1）
- C5.10（S6）→ C6.1（S1）
- C6.10（S6）→ C7.1（S1）
- C7.10（S6）→ C8.1（S2）
- C8.10（S6）→ C9.1（S3）
- C9.10（S6）→ C10.1（S1）

反向 `prev` 同样跨学院回跳。影响 18 个边界方向；用户按“下一节”走会在学院边界被送回低阶。

修复：先按 `stage` 排序，再按章内 `order` 排序，生成全局学习顺序；或按 `curriculum.stageSummary` 显式建立 `next/prev` 映射。

### P1-02　`DocsShell.stageFromPath` 用学院号当阶段号，88/100 章开错阶段

`components/docs/DocsShell.tsx` 第 25–30 行：

```ts
const chapterMap = pathname.match(/^\/mindmap\/chapter\/C(\d+)\./);
if (chapterMap) return Number(chapterMap[1]);
```

例子：

- `/mindmap/chapter/C2.1/` 返回 `2`，但 C2.1 实际是 S1。
- `/mindmap/chapter/C1.4/` 返回 `1`，但 C1.4 实际是 S2。
- `/mindmap/chapter/C9.8/` 返回 `9`，不存在 S9。

实测 88/100 章的“学院号”不等于“阶段号”。影响所有章级地图的侧栏展开。

修复：从 `getChapterByCode` 读取真实 `stage`，不要从 URL 的 `C` 后数字推断。

### P1-03　S1 阶段目标写进了 S1 没有的宏观/系统内容，并在 6 处传播

`lib/curriculum.ts` 的 S1 `goal`：

> 建立市场、产品、规则、数学、财报、图表、资金、宏观、系统的第一张地图。

实际 S1 只有 12 章：C1.1–C1.3、C2.1–C2.3、C3.1、C4.1、C5.1、C6.1、C7.1、C10.1。没有 C8 宏观章，也没有 C9 系统心理章。

传播面（5 处）：

1. `StageCard` 第 19 行直接渲染 `stage.goal`；
2. `lib/fumadocs.ts` 第 33 行 `description: stage.goal`，进入 Docs 侧栏的阶段描述；
3. `app/(docs)/stage/[stage]/page.tsx` 第 27/58 行 metadata 与正文；
4. `app/(docs)/mindmap/stage/[stage]/page.tsx` 第 49 行；
5. `app/(docs)/learn/page.tsx` 第 74 行。

（`StageRail` 只显示阶段名和章节/节数，不渲染 `goal`，不计入传播面。）

修复：S1 goal 只写实际有的市场、产品、规则、数学、会计、公司、图表、资金、债券入门、研究入门；宏观/系统留给 S2/S3。

### P1-04　首页/课程矩阵“每个学院 S1–S6”与实际阶段分布冲突

证据：

- `app/(site)/page.tsx` 第 84 行：“每个学院从 S1 一路排到 S6。”
- `app/(docs)/learn/page.tsx` 第 41 行：“每一个学院都从 S1 到 S6 逐级上升。”
- 同页第 91 行：“同一学院纵向看，能看到一个主题从入门到实战的完整上升。”
- 但 `CollegeCard` 第 66–72 行真实渲染 `stageCounts`，`app/(docs)/college/[college]/page.tsx` 第 53–59 行也显示真实分布。

实际学院阶段分布：

| 学院 | S1 | S2 | S3 | S4 | S5 | S6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| market-rules | 3 | 2 | 2 | 2 | 1 | 0 |
| financial-math | 3 | 2 | 2 | 2 | 1 | 0 |
| accounting | 1 | 2 | 2 | 2 | 2 | 1 |
| company-valuation | 1 | 2 | 2 | 2 | 2 | 1 |
| technical-analysis | 1 | 2 | 2 | 2 | 2 | 1 |
| capital-sentiment | 1 | 2 | 2 | 2 | 2 | 1 |
| fixed-income-derivatives | 1 | 2 | 2 | 2 | 2 | 1 |
| macro-cycle | 0 | 2 | 2 | 2 | 2 | 2 |
| system-risk-psychology | 0 | 0 | 2 | 2 | 2 | 4 |
| quant-research-capstone | 1 | 0 | 0 | 0 | 4 | 5 |

`market-rules`、`financial-math` 只到 S5；`system-risk-psychology` 从 S3 起；`quant-research-capstone` 没有 S2–S4。首页/learn 的“每院 S1–S6”是可直接被同页卡片反证的事实错误。

同一首页第 135 行又说“S1 讲市场、产品、规则、数学和财报”，与第 84 行的“每院含宏观/系统”也不一致。

修复：文案改为“多数学院跨多个阶段；market-rules/financial-math 到 S5，quant 从 S1 直接进入 S5”；或调整课程矩阵使宣传成立。

### P1-05　About 的规模、路径、环节、验收多处不成立

`app/(site)/about/page.tsx`：

- 第 36 行：“每一节都有明确的学习目标、练习和验收方式。”实际 1,000 个 `purpose` 只有 10 种固定描述；每节没有独立的验收 UI。
- 第 65 行：“从提问、概念、机制、公式，到算账、练习、案例、决策和复盘。”41 章没有公式，仍被套进“公式”流程。
- 第 73 行：“按‘提问、概念、机制、公式、算账、练习、案例、决策、证据’展开。”只列 9 个名称；实际 10 个 role（三种练习被合并成“练习”）。
- 第 75 行：“每节 10–25 分钟。”实际最短 15 分钟；分钟分布为 15 分钟 300 节、20 分钟 600 节、25 分钟 100 节。
- 第 81 行：“300 个案例卡用正例、反例和失败链条检验同一套方法。”15 个公开事件卡是 `真实事件`，不属于这三类。
- 第 104 行：“只有一条主路径。阶段 → 学院 → 章 → 节。每个页面只指向上一节、下一节和所属章节。”实际有首页/课程/地图/实验室/案例/术语/学习中心/工具/搜索等大量导航；Atlas 还有阶段/学院/章/节多模式；路由是 stage→chapter→section，不经过 college。
- 第 105 行：“每节都有验收。”没有对应 UI；`SectionProgress` 只是自标记“已掌握”。

修复：逐条改成真实数据/功能；无法兑现的“每节验收/单一路径”删除，不要用宣传语替代功能。

### P1-06　章页承诺“每节检查、章末测验、公式必算、3 个案例”，与实际不符

`app/(docs)/learn/[stage]/[chapter]/page.tsx`：

- 第 73 行：所有章都写“先暴露问题，再给定义、机制、公式……”，41 个无公式章仍出现“公式”。
- 第 105 行：“每节末尾有检查，章末有测验。”没有节检查 UI，也没有章测入口；`SectionProgress` 是自标记，不是检查。
- 第 127 行：“公式节必须动手算一遍。”41 个无公式章无法执行。
- 第 145 行：“{n} 个案例：正例、反例与失败链条。”C1.10、C3.9、C7.9、C9.8、C10.9 共 5 章 ×3 =15 个公开事件卡，不是正例/反例/失败链条。

修复：按章节画像条件渲染；无公式章隐藏“公式”；事件章改成“3 个公开事件”；章测要么实现，要么删掉承诺。

### P1-07　300 个概念的分类是机械赋值，公开页显示错误标签

实测概念分类：

| 分类 | 数量 |
| --- | ---: |
| fundamental-valuation | 70 |
| system-risk | 40 |
| data-research | 40 |
| macro-cycle | 30 |
| volume-microstructure | 20 |
| derivatives-volatility | 20 |
| market-rules | 20 |
| capital-sentiment | 20 |
| technical | 10 |
| price-chart | 10 |
| psychology-execution | 10 |
| products-participants | 10 |

典型错位：

- `比率`、`终值口径`、`年金`、`历史波动率`、`数学期望` → `system-risk`（实际是 financial-math）。
- `会计恒等式`、`资产负债表`、`利润表`、`毛利率` → `fundamental-valuation`（实际是 accounting）。
- `证券`/`市场` 相关概念被塞进 12 个类目，而不是课程的 10 个学院。

`app/(site)/glossary/concept/[id]/page.tsx` 第 111 行把 `concept.category` 直接显示为“分类”，没有解释。用户会看到“年金”的分类是“系统与风险”。

修复：恢复 `financial-math`、`accounting`、`company-valuation`、`trading-system`、`quant-research` 等课程类目；按概念语义逐条重标，不能按 homeChapter 批量赋值。

### P1-08　术语库 20 类与 10 学院“大致对应”不成立，且存在同名/近重复

`lib/glossary.ts` 的 `CATEGORY_META` 18 个 key + 旧 `glossary-meta.cats` 9 个 key + 概念 12 个 key，合并过滤后实际 **20 类**。

同名/近重复：

- `fundamental` 与 `fundamental-valuation` 显示名完全相同：“基本面与估值”。
- `derivatives` 与 `derivatives-volatility` 显示名完全相同：“衍生品与波动率”。
- `macro`“宏观、利率与周期” vs `macro-cycle`“宏观与周期”。
- `capital`“资金、筹码与参与者” vs `capital-sentiment`“资金、情绪与参与者”。
- `system`“交易系统与风控” vs `system-risk`“系统与风险” vs `trading-system`“交易系统、风控与心理”。
- `psych`“心理与行为金融” vs `psychology-execution`“心理与执行”。
- `rules`“交易规则与市场结构” vs `market-rules`“市场与制度”。

`app/(site)/glossary/page.tsx` 第 52 行写“20 个分类，和课程里的学院大致对应”——课程只有 10 个学院，20 类对 10 学院不是“大致对应”，而是两套 taxonomy 混在一起。

`technical` 同时承载 45 条旧术语和 10 个概念，是唯一的“双肩挑”类目。

修复：统一为一套 taxonomy；术语与概念共享类目；删除旧 9 类或映射到新类目；同名类目必须合并。

### P1-09　概念详情页显示英文内部 key、内部 id，并宣称“不跨章”但展示跨章轨迹

`app/(site)/glossary/concept/[id]/page.tsx`：

- 第 58 行 `Object.entries(concept.progression).map(([key, value]) => ...)`，把 `seed/formal/apply/integrate` 原样显示为标签。
- 第 62–63 行显示 `value.chapter`（如 `C1.1`）和 `value.section`（如 `pre-test`），不是章标题/节标题。
- 第 75 行 `prerequisites` 直接显示 `c1-1-01` 等内部 id，而不是概念名称。
- 第 84 行渲染内部 `notes`（见 P0-01）。
- 第 120 行写“每个概念只归属一章，不跨章连线”，但 300 个概念全部有 4 条 `progression`，其中 100 个概念跨章；页面自己就展示了跨章轨迹。
- 第 114 行“题目标记”600 个引用与题库 0 匹配。

修复：把 key 映射为“首次出现/正式定义/应用/整合”；显示章标题、节标题和概念名称；删除“不跨章”宣；题目标记改为真实可点击题。

### P1-10　学习计划的日期按 UTC、每日分钟不参与计算、18 与 30 分钟文案矛盾

`components/study/StudyPlanForm.tsx`：

- 第 8–11 行 `defaultDate()` 用 `toISOString().slice(0,10)`；本地凌晨 0–8 点会得到前一天。
- 第 38 行 `new Date(targetDate)` 按 UTC 解析；剩余天数可能差一天。
- 第 41 行 `dailyCapacity = Math.floor(dailyMinutes / 18)`；第 107 行文案写“建议按 30 分钟/节估算”，18 与 30 矛盾。
- 更关键：`dailyMinutes` 从未参与 `perDay` 计算；选 15 分钟和 120 分钟会得到同样的每日节数，只是页面展示不同。
- `message` 里的 `${perDay} 节/天` 也不考虑每日分钟。

`StudyDashboard` 第 49 行同样用 `new Date(plan.targetDate)` 按 UTC；第 59 行导出文件名用 `toISOString().slice(0,10)`。

修复：统一用本地日期构造（`new Date(y,m-1,d)`）或纯日期库；`perDay = ceil(remaining / max(1, floor(dailyMinutes / avgMinutesPerSection)))`，并以章节实际分钟数计算；18/30 文案选一个真实口径。

### P1-11　学习中心同页刷新断裂：Dashboard 不订阅平台事件，导入不刷新考试历史

`components/study/StudyDashboard.tsx`：

- 只 `subscribeStudy`（第 33 行），没有 `subscribePlatform`。
- `savePlan`、`saveExamRecords`、`studyImport`、`studyReset` 都会 `emitPlatform`（`lib/study-store.ts` 第 147、204、340、354 行），但 Dashboard 没有监听。
- 第 71 行导入后只 `setPlan(loadPlan())`，没有重新加载考试历史；`ExamCenter` 仍显示旧记录。
- 第 121 行“开始”硬编码 `/learn/s1/market-ecosystem-map/pre-test/`。
- 第 172 行 `perDay` 只用剩余节数/天数，没有使用 `dailyMinutes`。

修复：Dashboard/ExamCenter 同时订阅 `subscribePlatform`；导入后 `setHistory(loadExamRecords())`；起始节从课程数据取第一节，不要硬编码。

### P1-12　`SectionProgress` 打开页面就写“学习中”，并增加连续学习天数

`components/study/SectionProgress.tsx`：

- 第 15–17 行：如果该节没有记录，`updateStudyPage(sectionId, { status: 'learning' })`。只是打开页面，就把该节写成“学习中”，并 `updateStudyPage` 每次把当天加入 `activeDays`。
- 第 29 行：已完成时点击按钮，`done ? 'learning' : 'done'`，按钮仍显示“已掌握”，实际是取消完成。
- 第 34–41 行：点“加入复习”后，完成按钮消失，无法直接恢复完成。

影响：总进度/“已接触节”/连续天数被抬高；用户误以为打开过=学习过；完成状态语义危险。

修复：只在用户主动操作时写状态；打开页面最多记录 `lastPage`，不写 `learning`、不增加 `activeDays`；已完成按钮改成明确“取消完成”，或拆成两个动作。

### P1-13　学习中心“按章节补/后续补充”与实际功能不符

`app/(site)/study/page.tsx`：

- 第 57 行：“先按范围练，再按章节补。”`ExamCenter` 只有 `all/term/section` 三个范围，没有按章/按节入口。
- 第 58 行：“题库覆盖术语和章节两类；后续会按每节检查与章测继续补充。”1,103 题已经存在，但“后续会补充”是未完成语义；且每节检查/章测并不存在。

修复：删掉“后续会补充”；要么实现按章/节筛选和章测，要么改成“当前只有术语与章节题，无章测”。

### P1-14　`build-data` 的 first-wins 与 categoryName 改写，让题库结构失真

`scripts/build-data.mjs`：

- 第 18–22 行：`if (!chapterByLegacyRef.has(ref))` 先到先得；30 个旧章号多重归属被静默取第一个。
- 第 48 行：把所有有章节映射的题目 `categoryName` 统一改成“第${stage}阶 · ${stageNames[stage]}`”；章节题分类变成“按阶”，不再“按主题”。
- `sourceFor` 对章节题只返回 `/learn/s${stage}/${slug}/` 章页，不拼 `sectionId`；`sectionId` 原样保留旧格式 `chapter/01/1-1`，与当前 `C1.1.01` 不一致。

影响：题库的“分类表现”对 670 道章节题按阶段分组；题目来源只到章页；用户无法从题跳到具体节。

修复：显式映射、保留主题分类、source 拼节、sectionId 迁移到新格式。

### P1-15　实验室“1 份交付物”与 100/100 多项交付不符

`data/catalog/practice.json`：

- 100 个实验室的 `deliverable` 100/100 含“、”分隔的多项交付。
- `app/(site)/labs/[chapter]/page.tsx` 第 52 行却写“1 份交付物”；第 107 行又把整个 `deliverable` 字符串当作一份交付展示。
- `hardPart` 只有 30 个定制实验室有值，70 个默认实验室无 `hardPart`；第 69 行只对 `lab.custom` 展示。
- `LabPage` 第 150 行“看本章 3 个案例”、第 182 行“全部 100 个实验室”硬编码。

修复：把 `deliverable` 拆成数组，页面显示“n 项交付”；默认实验室也补 `hardPart` 或明确不展示；计数从数据读取。

### P1-16　项目索引“四件事 vs 5 维评分”、“学完一章”与项目粒度不符

`app/(site)/projects/page.tsx`：

- 第 18 行：“学完一章，留下一个能交出去的东西。”实际是 10 个学院项目 + 1 个毕业项目，不是每章一个项目。
- 第 20 行：“项目不看字数，看四件事。”第 25 行又写“5 维评分”，第 89 行评分表是 5 行（问题、数据与口径、分析与算账、反方、复盘）。
- 第 40 行 `S{project.stage}` 是学院项目的**最小阶段**，容易被读成“项目属于该阶段”。

`lib/projects.ts` 的 `buildProject` 对每个学院项目写“先读完成本学院的 10 章”，当前每院 10 章成立；但 `project.stage=Math.min` 不是项目所属阶段。

`app/(site)/projects/[project]/page.tsx`：

- 毕业项目 `chapterCodes` 是全部 16 个 S6 章；“前置章节/做完这些章”语义过宽。
- 第 112 行“返回学院”对 capstone 指向 `/stage/s6/`，标签错误。

修复：项目索引改成“10 个学院项目 + 1 个毕业项目”；“四件事”改为“五维”；项目卡显示“起始阶段”或“覆盖阶段”；capstone 返回 `/projects/` 或 `/stage/s6/` 并改标签“返回 S6”。

### P1-17　Learning Atlas 的章节数、环节数、学院跨度、搜索范围四处不符

`components/mindmap/LearningAtlas.tsx`：

- 第 264 行：“点一个阶段查看它的 10–12 章。”实际每阶 12–20 章（S1 12、S2 16、S3 18、S4 18、S5 20、S6 16）。
- 第 268 行：“10 节固定顺序：前测 → 概念 → 机制 → 公式 → 练习 → 案例 → 决策 → 证据。”只列 8 个名称；实际 10 个 role（三种练习被合并）。
- 第 269 行：“同一学院的章节跨六个阶段。”`market-rules`/`financial-math` 只到 S5，`quant-research-capstone` 无 S2–S4，不成立。
- 第 225 行根模式搜索占位“阶段、章、节”，但第 157 行只在 `stage/chapter/college` 模式索引节；root 模式不索引节。

修复：用 `stage.chapters.length` 动态写“12–20 章”；列出 10 个 role；按学院真实阶段分布改文案；root 搜索占位改为“阶段、章”，或把节加入 root 索引。

### P1-18　`LessonPage` 的学习目标只有 10 种固定描述

`components/docs/LessonPage.tsx` 第 51 行 `DocsDescription` 用 `current.purpose`；`planning/curriculum.json` 的 1,000 个 `purpose` 只有 10 种值，每种重复 100 次：

- “把知识转成清单、模型或决策树。”
- “提交可核验的证据并完成复盘。”
- “正例、反例、失败案例各一。”
- “用真实/模拟数据完整算一遍。”
- “用问题暴露先验知识，建立本章要解决的真实决策。”
- “给出步骤与检查点的半独立练习。”
- “解释因果链、参与者和市场流程。”
- “只给目标与验收标准的独立任务。”
- “给出定义、边界、同义词与常见误区。”
- “给出可计算的口径、公式与数据来源。”

影响：1,000 个节页的副标题不是“本节学习目标”，而是角色模板。用户无法从副标题知道这一节具体学什么。

修复：为每节写真正的 `purpose`；至少按“章主题 + 本节角色”生成 1,000 条不同的目标，不能只换角色名。

### P1-19　部署运行日志显示跨请求 Promise 错误与 CPU 超限，但只能作为历史证据

证据：

- `.wrangler-tail.log`：385 个请求对象；14 个对象含 `level:error`、共 28 条错误；URL 包括 `/`、`/?_rsc=...`、`/cases?_rsc=...`、`/labs?_rsc=...`、`/learn?_rsc=...`、`/projects?_rsc=...`、`/stage/s3?_rsc=...`、`/study?_rsc=...`；`outcome` 仍为 `ok`。
- `.wrangler-tail2.log`：258 个对象；11 个对象含同类错误、共 22 条；另有 14 个对象 `outcome=exceededCpu`，含 `/`、`/tools`、`/learn/s5/...`、`/study`、`/labs`、`/glossary`、`/stage/s1`、`/search`。
- 两份合计 643 个请求对象：`ok=602`、`exceededCpu=37`、`canceled=4`。
- 错误文本：“This promise was created by a request that has since ended, so it can never settle...” 堆栈落在 Next `ResponseCache.get`（`rF.get`），不是业务代码。
- CPU 超限集中在旧版本 `6e15eb58`（222 请求）与 `9763752e`（19 请求）；当前最新 `b6be86d5...` 不在日志；`c1ce8e48` 仅 6 个请求，其中 `/` 有 1 个对象、2 条 cross-request promise error。

**不能把旧版本 CPU 超限直接归到当前线上。** 但 `lib/content.ts` 的 `chapterCache` 是全局 `Map<string, Promise>`，同样有跨请求 Promise 风险；应改为请求内缓存或禁用跨请求缓存，并在最新版本复测。

### P1-20　审计脚本的 0/0/0 是规则盲区，不是内容通过

`scripts/audit-content.mjs`：

- 第 298 行只把 P0 设为退出码失败；P1/P2 只打印。
- 不检查术语 `cat` 语义、概念 `notes`、公式方向、章节流程缺失、生成模板重复、最后节“下一节”、重复 H2、题目 `sectionId`/`source` 精度、来源真实性。
- `content.duplicate` 只比较正文前 24 个字符的归一化 hash；同模板换标题不会被识别。

`scripts/audit-knowledge.mjs`：

- 第 28–35 行 `expectedRows` 对缺失 `chapterFlows` 回退 `collegeFlows`；第 60–69 行用回退行做 P0 校验，C9.8 的交易链因此通过。
- 只抽查 6 个概念定义关键词；不校验事实、公式方向、章节流程适配、练习指令矛盾。

`scripts/validate-plan.mjs`：

- 只校验结构：不查 `concepts.notes`、分类语义、公式覆盖/方向、章节流程覆盖、章节顺序、`assessments`、节标题/`purpose` 重复、术语分类。

修复：审计脚本必须把“内容语义”变成可失败规则；至少新增 P0：`notes` 公开、术语 cat 与白名单不符、无公式章出现“套公式”、最后节“下一章”、重复 H2、C9.8 chapterFlow 缺失、assessment 引用 0 匹配。

---

## 4. P2：局部错误、陈旧数据与维护性问题

### P2-01　案例页/案例详情硬编码 3 与 300

- `app/(site)/cases/page.tsx` 第 39 行 `stageChapters.length * 3` 硬编码每章 3 个。
- `app/(site)/cases/[chapter]/page.tsx` 第 51 行 H1“3 个案例”、第 58 行 pill“3 个案例”；`eventChapter` 只用于描述，H1 不改。
- `app/(site)/cases/[chapter]/[case]/page.tsx` 第 130 行“序号 /3”、第 159 行“全部 300 个案例”。

当前数据确实是 300/每章 3，但数据一变就错；事件章 H1 仍是“3 个案例”，与 15 个公开事件语义不匹配。

### P2-02　实验室页硬编码 100/3，70 个默认实验室无 `hardPart`

- `app/(site)/labs/[chapter]/page.tsx` 第 150 行“看本章 3 个案例”、第 182 行“全部 100 个实验室”。
- 第 69 行 `hardPart` 只对 `lab.custom` 展示；70 个默认实验室没有 `hardPart`，页面不会提示“最容易失真的地方”。
- `app/(site)/labs/page.tsx` 第 21 行“其中 30 个已完成二轮定制，交付物、步骤和检查点按章节单独写”容易被读成 100 个都定制；实际 70 个仍是学院模板。

### P2-03　项目卡 `S{project.stage}` 是学院最小阶段

`app/(site)/projects/page.tsx` 第 40 行、`app/(site)/projects/[project]/page.tsx` 第 36 行显示 `S{project.stage}`；对学院项目这是 `Math.min(...stages)`，不是项目所属阶段。用户会把“S1”读成“这个项目属于 S1”。

### P2-04　技术分析学院的图标回退成 `Landmark`

`components/curriculum/CollegeCard.tsx` 的 `ICONS` 没有 `ChartNoAxesCombined`；`COLLEGE_META['technical-analysis'].icon = 'ChartNoAxesCombined'`，所以 `ICONS[...] ?? Landmark` 回退成 Landmark。技术分析学院图标错误。

### P2-05　学院/阶段/课程矩阵页未传 `activeChapter`，侧栏不高亮

`components/docs/DocsPageFrame.tsx` 只在传入 `chapter` 时构造 `activeChapter`；`CollegePage`、`StagePage`、`LearnPage` 未传，`DocsShell.withActiveChapter` 不生效。

### P2-06　资源链接叫“术语表”，站点统一叫“术语库”

`lib/fumadocs.ts` 第 8 行 `name: '术语表'`；首页/导航/术语页都用“术语库”。命名不一致。

### P2-07　搜索索引的死导出与硬编码 metadata

`lib/search-index.ts`：

- `emptySearchIndex` 定义未使用。
- `allSections`、`collegeHref` 在文件末尾重新导出，但页面未从该文件使用；`allSections` 仅在此处 import 后 re-export。
- `app/(site)/search/page.tsx` metadata 硬编码“100 章、1,000 节、100 个实验室、300 个案例、300 个概念、433 张术语卡”；当前数值正确，但不可维护。

### P2-08　`README` 技术栈、主题色、长度、ID、案例、概念描述陈旧

`README.md`：

- 第 13 行“`@xyflow/react` + `d3-hierarchy` 四层树”；`package.json` 没有这两个依赖，Atlas 是三级/多模式。
- 第 73–74 行主题色 `#f7f5ef` / `#181a1b` / `#0f766e`、夜间 `#0c0e0f` / `#eceff1` / `#7dd3c7`；`app/globals.css` 实际 `#f7f7f7` / `#2563eb`、夜间 `#0a0a0a` / `#60a5fa`。
- 第 77 行“标题由 `lib/content.ts` 注入稳定 ID”；实际 `prepareSectionHtml` 用 `section-heading-N` 顺序 ID，新增标题会移动后续锚点。
- 第 84 行“每节 800–1,100 字”；实测普通字符 811–1,288、纯汉字 636–1,087。
- 第 86 行“300 个案例分正例、反例与失败链条”；15 个公开事件卡是 `真实事件`。
- 第 87 行“300 概念均有定义、章节轨迹与学习顺序”；`notes` 内部标记、200 个候选定义矛盾、分类机械赋值。
- 第 79 行“10 ms CPU 预算下页面仍可稳定跳转”；旧日志有 `exceededCpu=37`，最新版本需复测。

### P2-09　`planning/README.md` 说 planning 不参与页面渲染

第 3 行：“`planning/` 只保存课程的机器可读源，不参与页面渲染。”但 `lib/curriculum.ts` 第 1–2 行直接 `import curriculumData from '@/planning/curriculum.json'`、`conceptsData from '@/planning/concepts.json'`；`lib/glossary.ts` 也 import `planning/concepts.json`。

第 7–9 行只列 `curriculum.json`、`concepts.json`、`concept-definitions.json`，未列 `content-profiles.json`、`lab-customizations.json`。

### P2-10　Prettier 配置残留 Astro

`.prettierrc.json` 第 6 行 `"plugins": ["prettier-plugin-astro"]`，第 7–14 行 `*.astro` override；`package.json` 没有 `prettier` 或 `prettier-plugin-astro`。`.prettierignore` 仍忽略 `src/content/docs/`、`src/data/`、`public/fig/`、`scripts/source/` 等 Astro 旧路径。

### P2-11　`tsconfig` 不覆盖 scripts，`verify` 会重生成 1,000 MDX

`tsconfig.json` include 只有 `app/**/*.ts(x)`、`components/**/*.ts(x)`、`lib/**/*.ts(x)`、`.next/types`；9 个 `.mjs` 脚本不在类型检查范围。

`package.json` 的 `verify` 顺序是 validate → gen:content → gen:html → gen:data → gen:practice → audit → audit:knowledge → typecheck → build；`verify` 会重写 1,000 个 MDX，不能当只读验收。

### P2-12　旧站数据残留：`structure.json`、`study-knowledge.json`、`study-manifest.json`

- `data/catalog/structure.json`：`base:/stock/`、`site:https://learnzwk.github.io`、counts `{chapters:52, sections:335}`、阶段名“零基础筑基/实战入门……”。
- `data/catalog/study-knowledge.json`：counts `{sections:335, stages:6, terms:433}`，含旧节 id `chapter/01/1-1`、旧路径 `/stock/chapter/01/1-1/`、旧“一手”错误定义。
- `data/catalog/study-manifest.json`：counts `{chapters:52, sections:335}`，含旧 52 章清单。

三者与当前 100 章/1,000 节体系严重不一致，属于死数据/旧站残留。

### P2-13　`concept-definitions.json` 是 212 个定义的死数据

`planning/concept-definitions.json`：

- 212 个定义键，不是 300 个。
- 300 个概念中 88 个没有定义条目。
- 17 个同名定义与 `concepts.json` 不一致（IPO、集合竞价、印花税、情绪周期、龙头、龙虎榜、久期、信用利差、偏斜、GDP、CPI、信贷脉冲、仓位、回测、压力测试、VaR、因子）。
- 全仓库无引用；GDP 定义仍是“衡量经济总量增速”，与 `terms.json` 同错。

### P2-14　`section-content.json` 是 3.43 MB 的死导入，标题 ID 不稳定

`lib/content.ts` 第 1 行 `import sectionContentData from '@/data/catalog/section-content.json'` 从未使用；该文件 3,431,058 B，是 1,000 节 HTML 聚合，进入 Worker/构建负担。

`prepareSectionHtml` 用 `section-heading-${headingIndex}` 顺序 ID；新增/删除标题会移动后续锚点，与 README“稳定 ID”不符。只匹配无属性 `<h2>/<h3>`，带属性的标题不处理；TOC 不含 `LessonPage` 追加 H2。

`chapterCache` 缓存 Promise；若第一次读取失败，后续请求会复用失败的 Promise，不重试。

### P2-15　死代码与未引用组件

已确认未使用：

- `lib/curriculum.ts`：`getSectionLocation`、`getAnchorConcept`、`collegeStageCount`、`formatMinutes`、`sectionFamilyLabel`。
- `lib/practice.ts`：`getCaseById`、`casesByStage`（`getPracticeCase`、`labsByStage` 有引用，不能列为死代码）。
- `components/curriculum/LessonToc.tsx`：全仓库无导入。
- `components/mdx/MdxComponents.tsx`：`mdxComponents` 全仓库无导入。
- `components/curriculum/SectionArc.tsx`：`SectionArcCompact` 无引用。
- `lib/search-index.ts`：`emptySearchIndex`、`allSections`/`collegeHref` 的 re-export。
- `lib/quiz.ts`：`quizData` 导出未被使用（`quizCounts` 被 About 使用）。
- `lib/study-store.ts`：`noteCount` 无 UI 使用。

注意：`stageChapterCount`/`stageSectionCount` 被 `StageCard`/`StageRail` 使用，不能列为死代码。

### P2-16　学习数据导出/导入与计划校验的边界问题

- `studyExport` 已包含 `plan`、`exams`、`srs`、`wrong`；`studyImport` 合并这些数据，但 Dashboard 导入后不刷新考试历史（见 P1-11）。
- `normalizePlan` 只校验 `YYYY-MM-DD` 格式和 15–240 分钟，不校验目标日期是否已过去；过期计划仍可保存。
- `StudyDashboard` 导出文件名用 UTC 日期；凌晨会导出前一天。
- `studyStreak` 用本地日期正确；`noteCount` 未用。

### P2-17　`return null` 是防御性代码，不是 200 空页

节页、章页、实验室页、案例页、项目页、术语/概念页、分类页、学院页、章地图、学院地图等都有 `return null`。但这些页面均设置 `export const dynamicParams = false`；未知参数在路由层 404，当前数据下不会出现“200 空页”。

应改为 `notFound()` 或明确错误页，属于 P3，不应作为 P0 线上空白页。

### P2-18　历史构建/日志残留与陈旧 manifest

- 根目录 `tsconfig.tsbuildinfo` 171,059 B；11 个 `.log` 合计约 3.49 MB（`.wrangler-tail.log` 2,048,245、`.wrangler-tail2.log` 1,341,521、`.cf-preview.err.log` 82,089 等）。
- `.cf-preview.err.log` 有 277 个错误命中，主要是旧构建 `Could not resolve "./.build/durable-objects/queue.js"`、`sharded-tag-cache.js`、`bucket-cache-purge.js` 等；当前 `cf:build` 已成功。
- `content/manifest.json` 的 `note` 仍写“1,000 节课程正文初版；案例、数据和题目会继续按章补充”，是未完成语义。
- `data/catalog/glossary-meta.json` 的 `counts` 仍是旧站 `{stages:6, chapters:52, sections:335, terms:433, entities:15, playbook:10}`；`core` 56。

---

## 5. P3：观察项/低风险

1. **命名/排版**：`docs · 10 学院 / 100 章`、`案例 3`、metadata “的三个公开事件”等中英混排/空格/量词不统一；不影响功能。
2. **组件命名**：`app/(site)/search/page.tsx` 的函数名 `搜索Page`、`app/(site)/tools/page.tsx` 的 `工具Page` 使用中文标识符；TypeScript 可编译，但不符合常规命名。
3. **搜索框 `autoFocus`**：`SearchClient` 搜索页自动聚焦，移动端可能弹键盘；属体验观察。
4. **`Link` 是纯 `<a>`**：全站站内导航整页刷新，不是 Next 客户端路由；注释说明是为 Cloudflare 10ms CPU 预算避免 RSC prefetch。不是错误，但影响滚动位置/交互流畅度。
5. **品牌资源**：`site.webmanifest` 的 `background_color/theme_color` 是 `#070b10`，站点日间主题 `#f7f7f7`、强调 `#2563eb`；品牌资产与主题色不统一。4 张 PNG 尺寸正确（180/192/512/1200×630）。
6. **`robots`/`not-found`/`postcss`/`wrangler`/`open-next`**：未发现高置信错误；`wrangler` 自定义域名、兼容日期、`nodejs_compat` 与部署脚本一致。
7. **`.github/dependabot.yml`**：只做 npm/github-actions 周更；不影响正确性。
8. **根目录构建残留**：`tsconfig.tsbuildinfo`、11 个 `.log` 应清理；`K:\gp` 外层 159 个调试/预览文件不属于运行时源，应单独归档。

---

## 6. 运行与部署证据

### 6.1 构建/类型/审计

| 命令 | 结果 | 能证明什么 |
| --- | --- | --- |
| `npm run validate:plan` | PASS | 结构数量、角色数量、URL 唯一、概念/实验室数量 |
| `npm run audit` | P0=0/P1=0/P2=0 | 现有规则未命中；不证明事实正确 |
| `npm run audit:knowledge` | issueCount=0 | 生成模板与画像一致；不证明章节流程适配 |
| `npm run typecheck` | 通过 | app/components/lib 类型正确；不覆盖 scripts |
| `npm run build` | 通过，2,511 页 | 静态路由可生成；不证明内容正确 |
| `node audit-links.cjs` | 1,200 文件，bad 12 | 12 个均为静态资源/动态模板误报；routes 只加 9 个旧分类，不是完整链接审计 |

### 6.2 Cloudflare 日志

见 P1-19。结论：历史版本存在 37 次 `exceededCpu`、50 条 cross-request promise 错误；当前最新 `b6be86d5...` 未出现在日志，必须在最新版本复测后才能判断是否仍复现。

### 6.3 数据库/内容统计

| 项 | 实测 |
| --- | ---: |
| 章 | 100 |
| 节 | 1,000 |
| 节分钟 | 15 分钟 300 / 20 分钟 600 / 25 分钟 100；合计 19,000 |
| 概念 | 300（100 锚点 / 200 候选） |
| 术语 | 433 |
| 题库 | 1,103（670 章节 + 433 术语） |
| 实验室 | 100（30 定制 / 70 默认） |
| 案例 | 300（285 教学情景 / 15 公开事件；95 正例 / 95 反例 / 95 失败 / 15 真实事件） |
| 案例问题唯一值 | 6（285 个教学情景共用一句） |
| 15 个公开事件实际不同事件 | 13（2010 闪崩、2022 LME 镍各重复一次） |
| 概念 assessment 引用 | 600，与题库 0 匹配 |
| 概念 progression | 1,200 条（300×4）；100 个跨章；90 个 homeChapter 与 seed.chapter 不同 |
| 术语分类 | 9 类；概念分类 12 类；合并展示 20 类 |
| 章测覆盖（first-wins） | 36/100 章有题，64 章 0 题 |
| 章测覆盖（唯一映射） | 15/100 章有题，85 章 0 题 |

---

## 7. 建议修复顺序

### 第一优先级（先止血，1–2 天）

1. 停止公开 `concept.notes`；把 200 个候选概念从公开数据移除或补齐后转正。
2. 重标 433 条术语分类；删除/合并 5 组同义重复；修 GDP、逆回购、公募基金、交割单、强制赎回。
3. 删除 `LessonPage` 追加的同名 H2，或从 1,000 个 MDX 删除；把生成的 H2 加进 TOC。
4. 修 C9.8 chapterFlow、C10.10 最后一节文案；让 `audit-knowledge` 缺失 flow 时报 P0。
5. 修 41 个无公式章的 guided-practice/pre-test 指令。
6. 修 CostTool/PositionTool/ReturnTool/EdgeTool 的计算与校验。

### 第二优先级（结构与题库，3–5 天）

7. 建立 `legacyRef → currentChapter` 显式映射；补 100 章章节题或修正 assessments；实现按章/节考试入口。
8. `getPrevNext` 按阶段排序；`stageFromPath` 读真实 stage；修 S1 goal 与首页/learn/About 的规模文案。
9. 修 `SectionProgress` 自动写 learning / activeDays；Dashboard 订阅 platform；StudyPlan 日期与每日分钟计算。
10. 修概念分类、glossary 20 类合并、术语→章节映射、概念页英文 key/内部 id。
11. 修实验室/案例/项目硬编码与“1 份交付物/四件事/学完一章”等文案。

### 第三优先级（内容重写，最大工作量）

12. 按 100 章重写 1,000 节正文，优先 41 个无公式章、5 个公开事件章、C9.8、C10.10。
13. 每节写真实 `purpose`；`case/decision/evidence` 使用本章 `practice.json` 材料；`worked-example` 用本章数字。
14. 统一术语/概念 taxonomy；清理旧站数据、死导入、死代码、旧日志。
15. 更新 README/planning README/Prettier 配置；补 scripts 类型检查或明确不检查。

---

## 8. 审计边界与未验证项

### 8.1 已做

- 1,229 个基线文件的逐文件读取/解析/统计；1,231 个当前文件写入 CSV。
- 1,000 个 MDX 的 frontmatter、H2、正文、模板句、长度、角色矛盾全量扫描。
- 433 条术语、300 个概念、1,103 道题、100 个实验室、300 个案例全量数据统计。
- 9 个脚本、50 个 TSX、20 个 TS、121 个 JSON、11 个日志逐文件阅读/聚合。
- `validate:plan`、`audit`、`audit:knowledge`、`typecheck`、`build` 结果复核。

### 8.2 未做/不能声称

- **没有修改任何源码**；本报告只审计，不修复。`git status` 仍只有 3 个未跟踪审计文件（`audit-files.txt`、`audit-links.cjs`、`terms-audit.txt`），本轮新增 `AUDIT-REPORT.md` / `AUDIT-FILES.csv` 后也会是未跟踪状态。
- **没有在最新 Cloudflare 版本做浏览器 E2E/截图回归**；日志只覆盖旧版本，不能断言当前线上 CPU/跨请求错误已消失。
- **没有逐条打开 15 个公开事件的来源 URL 做 HTTP 200 验证**；此前只确认部分 SEC/LME/IMF 链接可打开，部分 HEAD 403 是反爬，不等于坏链。
- **没有对 4 张 PNG 做像素级视觉审查**；只核对尺寸/引用与品牌用途。
- **没有做移动端 390px/1050px 实机回归**；历史截图存在，但不是本轮新证据。
- **没有把 1,000 个 MDX 每句话与外部教材逐条对照**；本报告能证明模板重复、事实错误样例、公式/流程错配，不能证明“每一个句子在金融学上都正确”。这需要按章逐节人工重写/审校，而不是再跑一个结构脚本。

### 8.3 明确纠正的误判

1. **主板 ST/*ST 5% 是旧规则**：`#11/#41` 的“沪深主板 ST/*ST 10%”当前正确；不能按旧 5% 报错。
2. **`return null` 不等于 200 空页**：受审动态页均 `dynamicParams=false`，未知参数由路由层 404；`return null` 是防御性代码，列 P3。
3. **`patch-opennext.mjs` 的 `cpSync` 不是 bug**：目标 `node_modules/@opennextjs/aws/dist/build/copyTracedFiles.js` 第 2 行已 `import { ..., cpSync, ... } from "node:fs"`，补丁可工作；当前 `cf:build` 成功。
4. **旧日志的 CPU 超限不能归到当前版本**：最新 `b6be86d5...` 不在日志；必须最新版本复测。
5. **`stageChapterCount`/`stageSectionCount` 不是死代码**：被 `StageCard`/`StageRail` 使用。
6. **`getPracticeCase`/`labsByStage` 不是死代码**：被案例详情/实验室索引使用；只有 `getCaseById`/`casesByStage` 未使用。
7. **`macro-cycle` 不是未使用课程 key**：30 个概念使用；实际未使用的是 `financial-math`、`accounting`、`company-valuation`、`fixed-income-derivatives`、`trading-system`、`quant-research`。
8. **`#416 整手` 是正确补充**：它明确科创板最低 200 股；应修 `#0`，不是把 `#416` 改错。

---

## 9. 逐文件结论

完整逐文件表见同目录 `AUDIT-FILES.csv`（1,231 行，UTF-8，含路径、类型、字节、字符数、汉字数、H2 数、模板标志、最高级别、结论）。本报告附录 D 是同一份表的 Markdown 版。

CSV 的 1,231 行 = 1,229 个基线文件 + `audit-files.txt` + `terms-audit.txt`。`audit-links.cjs` 已在 1,229 基线内。`AUDIT-REPORT.md` 与 `AUDIT-FILES.csv` 是本次审计产物，不计入受审快照。

---

## 附录 A：1,000 个 MDX 的模板标志统计

| 标志 | 命中 |
| --- | ---: |
| 含 `## 把这一节放回本章` | 1,000/1,000 |
| 含“这是「” | 1,000/1,000 |
| 含“本章的主概念是” | 1,000/1,000 |
| 含“同时要带上” | 1,000/1,000 |
| 含“读这一节时，别急着记结论” | 1,000/1,000 |
| 含“下一节会沿着” | 1,000/1,000 |
| `evidence` 含“再进入下一章” | 100/100 |
| `guided-practice` 含“套用本章公式算一遍” | 100/100 |
| 含“这一章不强行套公式” | 41/1,000 |
| `worked-example` 含“期初基准 \| 100” | 100/100 |
| `pre-test` 含“前 3 节建立概念和机制” | 100/100 |
| `case` 含正例/反例/失败框架 | 100/100 |

## 附录 B：无公式的 41 章

C1.1、C1.2、C1.3、C1.5、C1.6、C1.7、C1.10、C3.8、C3.9、C4.7、C4.9、C4.10、C5.2、C5.3、C5.6、C5.7、C5.10、C6.1、C6.4、C6.6、C6.7、C6.9、C6.10、C7.6、C7.7、C7.9、C7.10、C8.7、C8.8、C8.9、C8.10、C9.2、C9.9、C9.10、C10.1、C10.2、C10.4、C10.6、C10.7、C10.9、C10.10。

## 附录 C：9 个 `getPrevNext` 边界

C1.10→C2.1、C2.10→C3.1、C3.10→C4.1、C4.10→C5.1、C5.10→C6.1、C6.10→C7.1、C7.10→C8.1、C8.10→C9.1、C9.10→C10.1；反向同样跨学院。

## 附录 D：1,231 行逐文件结论表

见下页表格；同一份数据也在 `AUDIT-FILES.csv`。

## 附录 E：`K:\gp` 外层 159 个调试/预览残留（非仓库基线）

按扩展名：148 `.png`、3 `.html`、3 `.txt`、1 `.err`、1 `.js`、1 `.log`、1 `.mjs`、1 `.tsv`。

示例：`股票六阶成长体系.html`（1,146,821 B）、`fumadocs-preview.html`、`preview-data.js`（301,762 B）、`concepts-audit.tsv`（28,357 B）、`audit-case*.png`、`audit-cases*.png`、`theme-*.png`、`online-*.png`。

这些文件不属于 `stock` 仓库，也不在 1,229 基线；不建议提交，建议归档到独立目录或删除。它们可能包含旧站截图/旧内容，不能作为当前线上证据。


<details>
<summary>展开 1,231 行逐文件结论表（按路径排序）</summary>

| 文件 | 类型 | 字节 | 字符/汉字 | H2 | 最高级别 | 结论 |
| --- | --- | ---: | ---: | ---: | --- | --- |
| `.cf-build-final-2.log` | .log | 5476 | 0/0 | 0 | **P3** | 当前 cf:build 成功，OpenNext build complete；仅 Windows 符号链接警告 |
| `.cf-preview.err.log` | .log | 82089 | 0/0 | 0 | **P2** | 277 个错误命中，主要是旧构建 Could not resolve .build/durable-objects/queue.js 等；当前 cf:build 已成功，属旧构建残留 |
| `.cf-preview.log` | .log | 8732 | 0/0 | 0 | **P3** | 历史构建/运行日志，非源码；不参与功能正确性判定 |
| `.editorconfig` | noext | 188 | 0/0 | 0 | **P3** | 配置/资源文件；未发现高置信错误 |
| `.github/dependabot.yml` | .yml | 481 | 0/0 | 0 | **P3** | Dependabot 周更；不影响正确性 |
| `.gitignore` | noext | 165 | 0/0 | 0 | **P3** | 忽略 *.log、*.tsbuildinfo、content/knowledge-audit.json；当前仓库仍留有未跟踪日志/构建产物，应清理 |
| `.nvmrc` | noext | 4 | 0/0 | 0 | **P3** | 配置/资源文件；未发现高置信错误 |
| `.prettierignore` | noext | 148 | 0/0 | 0 | **P2** | 仍忽略 src/content/docs、src/data、public/fig、scripts/source 等 Astro 旧路径 |
| `.prettierrc.json` | .json | 242 | 0/0 | 0 | **P2** | 引用 prettier-plugin-astro，但 package.json 无 prettier 依赖 |
| `.preview-theme.err.log` | .log | 0 | 0/0 | 0 | **P3** | 历史构建/运行日志，非源码；不参与功能正确性判定 |
| `.preview-theme.log` | .log | 199 | 0/0 | 0 | **P3** | 历史构建/运行日志，非源码；不参与功能正确性判定 |
| `.preview.log` | .log | 207 | 0/0 | 0 | **P3** | 历史构建/运行日志，非源码；不参与功能正确性判定 |
| `.verify-final-2.log` | .log | 5269 | 0/0 | 0 | **P3** | 历史构建/运行日志，非源码；不参与功能正确性判定 |
| `.wrangler-tail.err.log` | .log | 118 | 0/0 | 0 | **P3** | 历史构建/运行日志，非源码；不参与功能正确性判定 |
| `.wrangler-tail.log` | .log | 2048245 | 0/0 | 0 | **P1** | 385 请求对象；14 个含 level:error、28 条 cross-request promise 错误；错误 URL 含 /、/?_rsc、/cases、/labs、/learn、/projects、/stage/s3、/study；outcome 仍 ok；堆栈在 Next ResponseCache.get，不是业务代码 |
| `.wrangler-tail2.err.log` | .log | 118 | 0/0 | 0 | **P3** | 历史构建/运行日志，非源码；不参与功能正确性判定 |
| `.wrangler-tail2.log` | .log | 1341521 | 0/0 | 0 | **P1** | 258 对象；11 个含同类错误 22 条；14 个 exceededCpu，含 /、/tools、/learn/s5/...、/study、/labs、/glossary、/stage/s1、/search；当前最新 b6be... 不在日志，不能把旧版本 CPU 超限直接归到当前线上 |
| `README.md` | .md | 5168 | 0/0 | 0 | **P2** | line 13 旧技术栈 @xyflow/react + d3-hierarchy 四层树；line 77 稳定 ID 不成立；line 84 800–1,100 字不成立；line 86 案例分类不成立；line 87 概念完整性不成立；line 73–76 主题色与 CSS 不一致 |
| `app/(docs)/college/[college]/page.tsx` | .tsx | 4567 | 0/0 | 0 | **P2** | line 30 未知学院 return null（dynamicParams=false 下路由 404）；line 53–59 真实 stageCounts 与首页/learn 的“每院 S1–S6”直接矛盾；未传 activeChapter，侧栏不高亮 |
| `app/(docs)/learn/[stage]/[chapter]/[section]/page.tsx` | .tsx | 1869 | 0/0 | 0 | **P3** | 配置/资源文件；未发现高置信错误 |
| `app/(docs)/learn/[stage]/[chapter]/page.tsx` | .tsx | 6364 | 0/0 | 0 | **P3** | 配置/资源文件；未发现高置信错误 |
| `app/(docs)/learn/page.tsx` | .tsx | 4318 | 0/0 | 0 | **P1** | line 41 “每一个学院都从 S1 到 S6 逐级上升”与 CollegeCard stageCounts 冲突；line 91 “同一学院纵向看完整上升”对 market-rules/financial-math 只到 S5、quant-research 无 S2–S4 不成立；line 74 直接展示 S1 错误 goal |
| `app/(docs)/mindmap/chapter/[chapter]/page.tsx` | .tsx | 2175 | 0/0 | 0 | **P3** | line 24 未知章 return null（dynamicParams=false 下 404）；章页自身正确 |
| `app/(docs)/mindmap/college/[college]/page.tsx` | .tsx | 2141 | 0/0 | 0 | **P3** | line 24/26 两处 return null；dynamicParams=false 下 404；学院地图本身正确 |
| `app/(docs)/mindmap/page.tsx` | .tsx | 1476 | 0/0 | 0 | **P2** | line 10 “四层学习地图：阶段→章→节”实际画布是根/阶段/章三级；描述只列 3 层；与 Atlas 四模式不一致 |
| `app/(docs)/mindmap/stage/[stage]/page.tsx` | .tsx | 2037 | 0/0 | 0 | **P2** | line 49 DocsDescription 直接 S1 错误 goal；其余正确 |
| `app/(docs)/stage/[stage]/page.tsx` | .tsx | 4059 | 0/0 | 0 | **P1** | metadata/line 58 使用 S1 错误 goal“含宏观/系统”；line 95 下一阶段 goal 也传播错误；未传 activeChapter |
| `app/(site)/about/page.tsx` | .tsx | 7920 | 0/0 | 0 | **P1** | line 36 每节都有目标/练习/验收不成立；line 65/73 只列 8–9 个环节，实际 10 role；line 75 每节 10–25 分钟实际 15–25；line 81 300 案例都分正例/反例/失败不成立；line 104 单一路径/每页只指上一节下一节不成立；line 105 每节验收无 UI |
| `app/(site)/cases/[chapter]/[case]/page.tsx` | .tsx | 7115 | 0/0 | 0 | **P2** | line 130 序号 /3 硬编码；line 159 全部 300 个案例硬编码 |
| `app/(site)/cases/[chapter]/page.tsx` | .tsx | 5005 | 0/0 | 0 | **P2** | line 51/58 H1 与 pill 硬编码“3 个案例”；line 23/24 metadata 对事件章写“三个公开事件”，正文 H1 仍 3 个案例；eventChapter 判断只用于描述 |
| `app/(site)/cases/page.tsx` | .tsx | 3977 | 0/0 | 0 | **P2** | line 39 stageChapters.length * 3 硬编码每章 3 个；当前数据正确但数据变化即错 |
| `app/(site)/glossary/[category]/page.tsx` | .tsx | 3545 | 0/0 | 0 | **P2** | line 28 未知分类 return null（dynamicParams=false 下由路由 404）；概念卡只显示 homeChapter 与核心/延伸，未解释分类依据；术语 w 统一标“误读”，很多其实是风险/注意 |
| `app/(site)/glossary/concept/[id]/page.tsx` | .tsx | 5684 | 0/0 | 0 | **P0** | line 58 progression 显示英文 seed/formal/apply/integrate 与内部 code；line 75 prerequisites 显示内部 id；line 84 把 notes 内部规划语渲染为“学习提示”；line 120 “每个概念只归属一章，不跨章连线”与 100 个跨章轨迹矛盾；line 114 题目标记 600 引用 0 匹配 |
| `app/(site)/glossary/page.tsx` | .tsx | 4717 | 0/0 | 0 | **P1** | line 19/35 每条术语都挂具体章节不成立；line 52 20 类与 10 学院“大致对应”不成立；line 109–112 300 概念都有定义/轨迹/学习顺序、核心有题目标记与 0 匹配冲突 |
| `app/(site)/glossary/term/[id]/page.tsx` | .tsx | 4142 | 0/0 | 0 | **P0** | line 25–36 固定 cat→章节映射：所有 psych→C9.8、derivatives→C7.4、macro→C8.1、capital→C6.1、fundamental→C4.1、technical→C5.2、rules/general→C1.1；术语卡被错误导向同一章；“来源”不可追溯 |
| `app/(site)/labs/[chapter]/page.tsx` | .tsx | 8134 | 0/0 | 0 | **P1** | line 52 “1 份交付物”与 100/100 实验室多项 deliverable 不符；line 150 “看本章 3 个案例”硬编码；line 182 “全部 100 个实验室”硬编码；70 个默认实验室无 hardPart |
| `app/(site)/labs/page.tsx` | .tsx | 4221 | 0/0 | 0 | **P2** | line 21 “100 个实验室…其中 30 个…交付物、步骤和检查点按章节单独写”容易被读成 100 个都定制；实际 70 个仍用学院模板 |
| `app/(site)/layout.tsx` | .tsx | 196 | 0/0 | 0 | **P3** | 配置/资源文件；未发现高置信错误 |
| `app/(site)/page.tsx` | .tsx | 7854 | 0/0 | 0 | **P1** | line 84 “每个学院从 S1 一路排到 S6”与实际 stageCounts 冲突；line 135 又说 S1 只讲市场/产品/规则/数学/财报，同页自相矛盾；line 141 “12 章·120 节”硬编码 |
| `app/(site)/projects/[project]/page.tsx` | .tsx | 5678 | 0/0 | 0 | **P2** | capstone chapterCodes 是全部 16 个 S6 章，“前置章节/做完这些章”语义过宽；line 112 “返回学院”对 capstone 指向 /stage/s6/，标签错误；line 119 缺章 return null |
| `app/(site)/projects/page.tsx` | .tsx | 2550 | 0/0 | 0 | **P1** | line 18 “学完一章”与 10 学院项目+1 毕业项目粒度不符；line 20 “四件事”与 5 维评分表直接矛盾；line 40 S{project.stage} 是学院最小阶段，易被误读为项目所属阶段 |
| `app/(site)/search/page.tsx` | .tsx | 1069 | 0/0 | 0 | **P3** | 配置/资源文件；未发现高置信错误 |
| `app/(site)/study/page.tsx` | .tsx | 2679 | 0/0 | 0 | **P1** | line 57 “先按范围练，再按章节补”没有按章入口；line 58 “后续会按每节检查与章测继续补充”是未完成语义，与 1,103 题已完整矛盾 |
| `app/(site)/tools/page.tsx` | .tsx | 1225 | 0/0 | 0 | **P1** | line 18 “结果可以手算复核”与 CostTool 错误公式冲突；四个计算器并非都可复核 |
| `app/globals.css` | .css | 75603 | 0/0 | 0 | **P2** | 实际主题 #f7f7f7 / #2563eb；README 写 #f7f5ef / #0f766e；夜间 #0a0a0a / #60a5fa；文档漂移 |
| `app/layout.tsx` | .tsx | 1966 | 0/0 | 0 | **P3** | metadata 与 OG 完整；skip-link #main 对应根 div；未见错误 |
| `app/not-found.tsx` | .tsx | 1050 | 0/0 | 0 | **P3** | 404 页面存在；未见错误 |
| `app/providers.tsx` | .tsx | 406 | 0/0 | 0 | **P3** | RootProvider 主题 system、搜索关闭；未见错误 |
| `app/robots.ts` | .ts | 253 | 0/0 | 0 | **P3** | 允许抓取并指向 sitemap；未见错误 |
| `app/sitemap.ts` | .ts | 3743 | 0/0 | 0 | **P2** | lastModified 固定 2026-12-02，所有页面共用，会随时间陈旧 |
| `audit-links.cjs` | .cjs | 1955 | 0/0 | 0 | **P3** | 扫描 1,200 文件，bad 12 均为静态资源/动态模板误报；routes 只加 glossary-meta 9 个旧分类，未加概念 20 类，不能作完整链接审计 |
| `components/curriculum/ChapterRow.tsx` | .tsx | 742 | 0/0 | 0 | **P3** | 只显示前 3 个概念，当前每章恰好 3 个；概念多于 3 会静默截断 |
| `components/curriculum/CollegeCard.tsx` | .tsx | 1930 | 0/0 | 0 | **P2** | ICONS 缺 ChartNoAxesCombined，技术分析学院 icon 回退 Landmark；stageCounts 真实显示与首页/learn 文案冲突 |
| `components/curriculum/LessonToc.tsx` | .tsx | 2029 | 0/0 | 0 | **P3** | 组件存在但全仓库无导入，死代码；若启用，章节 ID 依赖 prepareSectionHtml 的顺序 ID |
| `components/curriculum/SectionArc.tsx` | .tsx | 925 | 0/0 | 0 | **P3** | SectionArcCompact 无引用；SectionArc 章页未传 currentId 时无当前高亮 |
| `components/curriculum/StageCard.tsx` | .tsx | 950 | 0/0 | 0 | **P1** | 直接渲染 stage.goal，S1 错误目标进入首页/阶段页/侧栏 |
| `components/curriculum/StageRail.tsx` | .tsx | 796 | 0/0 | 0 | **P2** | 直接使用 stage.goal 之外的计数；未见错误；但阶段名称/计数与数据一致 |
| `components/docs/DocsPageFrame.tsx` | .tsx | 893 | 0/0 | 0 | **P2** | 只对传入 chapter 的页面构造 activeChapter；CollegePage/StagePage/LearnPage 未传，侧栏不高亮 |
| `components/docs/DocsShell.tsx` | .tsx | 3048 | 0/0 | 0 | **P1** | line 25–30 stageFromPath 用 C 后学院号当阶段号；实测 88/100 章学院号≠阶段号：C2.1→S2（实际 S1）、C1.4→S1（实际 S2）、C9.8→S9（不存在）；学院/阶段/learn 页未传 activeChapter，侧栏不高亮 |
| `components/docs/LessonPage.tsx` | .tsx | 4471 | 0/0 | 0 | **P0** | line 51 DocsDescription 用 current.purpose，1,000 节只有 10 种固定描述；line 95–99 追加同名 H2「把这一节放回本章」，1,000 个 MDX 已含同名 H2，公开页重复标题 1,000 次；TOC 只含 MDX 标题，不含追加标题；line 68 SectionProgress 挂载即写 learning |
| `components/mdx/MdxComponents.tsx` | .tsx | 1050 | 0/0 | 0 | **P3** | 导出 mdxComponents 但全仓库无导入，死代码 |
| `components/mindmap/LearningAtlas.tsx` | .tsx | 23598 | 0/0 | 0 | **P1** | line 264 根文案“10–12 章”实际 12–20；line 268 章文案只列 8 个环节，实际 10 role；line 269 学院文案“跨六个阶段”对 3 个学院不成立；line 225 根搜索占位“阶段、章、节”但 root 不索引节；line 170 依赖缺 sections 不重算的依赖项（实际依赖 allStages/college/focusChapter/mode，sections 不参与，当前数据静态无碍） |
| `components/search/SearchClient.tsx` | .tsx | 3704 | 0/0 | 0 | **P3** | 搜索实现按 token AND 过滤、最多 60 条；空查询只显示 12 章；未见高置信错误 |
| `components/site/SiteFooter.tsx` | .tsx | 1129 | 0/0 | 0 | **P3** | 页脚统计动态读取 totals；未见错误 |
| `components/site/SiteShell.tsx` | .tsx | 1114 | 0/0 | 0 | **P3** | 主导航 8 项；未见错误；搜索入口单独 /search/ |
| `components/study/ExamCenter.tsx` | .tsx | 13990 | 0/0 | 0 | **P1** | line 65–68 只按 all/term/section 过滤，无按章/节入口；line 113 按 categoryName 分组，章节题被 build-data 改成阶段名；line 288 只回 source（章页/术语页）；line 299 异常 return null；无 subscribePlatform，导入后历史不刷新 |
| `components/study/SectionProgress.tsx` | .tsx | 1584 | 0/0 | 0 | **P1** | line 15–17 挂载即 updateStudyPage(status learning)，打开页面就增加已接触节与 activeDays；line 29 已完成点击退回 learning，但按钮仍显示“已掌握”；加入复习后无法直接恢复完成 |
| `components/study/StudyDashboard.tsx` | .tsx | 8660 | 0/0 | 0 | **P1** | line 49 new Date(plan.targetDate) 按 UTC，剩余天数可能差一天；line 59 导出文件名 toISOString 日期可能前一天；line 71 导入后只 setPlan(loadPlan())，不刷新考试历史；只 subscribeStudy 不 subscribePlatform；line 172 perDay 只用剩余节数/天数，未用 dailyMinutes；line 121 起始节硬编码 |
| `components/study/StudyPlanForm.tsx` | .tsx | 4062 | 0/0 | 0 | **P1** | line 8–11 defaultDate 用 toISOString，凌晨 0–8 点得到前一天；line 38 new Date 按 UTC；line 41 dailyCapacity=floor(dailyMinutes/18)，line 107 文案写 30 分钟/节，矛盾；dailyMinutes 不进入 perDay，选 15 与 120 分钟每日节数相同 |
| `components/tools/CalculatorSuite.tsx` | .tsx | 8995 | 0/0 | 0 | **P0** | CostTool 滑点只乘佣金基数、毛收益不减滑点；印花税 0.1%（应 0.05%）；未计最低佣金 5 元与过户费；盈亏平衡只用成本/买入额，未按卖出净额重算；PositionTool 一手只按 100 股、持仓金额用未取整股数、最大亏损显示风险预算；ReturnTool 初始资金 0 显示 Infinityx；EdgeTool 未限制胜率/盈亏异常值 |
| `components/ui/Breadcrumbs.tsx` | .tsx | 558 | 0/0 | 0 | **P3** | 面包屑实现正确；key 用 label+index 足够 |
| `components/ui/Link.tsx` | .tsx | 586 | 0/0 | 0 | **P3** | 纯 <a> 导致站内导航整页刷新，不是 Next 客户端路由；注释称 Cloudflare 10ms CPU 预算；与 README line 79 的“稳定跳转”表述需限定 |
| `content/chapters/C1.1/case.mdx` | .mdx | 3212 | 918/761 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C1.1 S1 |
| `content/chapters/C1.1/concept.mdx` | .mdx | 3490 | 1007/852 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.1 S1 |
| `content/chapters/C1.1/decision.mdx` | .mdx | 3115 | 891/713 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C1.1 S1 |
| `content/chapters/C1.1/evidence.mdx` | .mdx | 3188 | 912/748 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C1.1 S1 |
| `content/chapters/C1.1/formula.mdx` | .mdx | 3827 | 1120/942 | 5 | **P1** | 写“这一章不强行套公式”，与 pre-test/guided-practice 的公式指令矛盾；C1.1 S1 |
| `content/chapters/C1.1/guided-practice.mdx` | .mdx | 3244 | 912/767 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C1.1 S1 |
| `content/chapters/C1.1/independent-practice.mdx` | .mdx | 3170 | 928/723 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.1 S1 |
| `content/chapters/C1.1/mechanism.mdx` | .mdx | 4358 | 1288/1087 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.1 S1 |
| `content/chapters/C1.1/pre-test.mdx` | .mdx | 3690 | 1107/910 | 4 | **P1** | C1.1 是无公式章，pre-test 仍要求“第 5 节完整算一遍”；C1.1 S1 |
| `content/chapters/C1.1/worked-example.mdx` | .mdx | 3607 | 1070/850 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C1.1 S1 |
| `content/chapters/C1.10/case.mdx` | .mdx | 3026 | 876/725 | 3 | **P1** | 只给正例/反例/失败框架，未使用本章 3 个公开事件；C1.10 S5 |
| `content/chapters/C1.10/concept.mdx` | .mdx | 3244 | 945/798 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.10 S5 |
| `content/chapters/C1.10/decision.mdx` | .mdx | 2920 | 846/674 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C1.10 S5 |
| `content/chapters/C1.10/evidence.mdx` | .mdx | 2993 | 867/709 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C1.10 S5 |
| `content/chapters/C1.10/formula.mdx` | .mdx | 3623 | 1072/900 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C1.10 S5 |
| `content/chapters/C1.10/guided-practice.mdx` | .mdx | 3049 | 867/728 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C1.10 S5 |
| `content/chapters/C1.10/independent-practice.mdx` | .mdx | 2975 | 883/684 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.10 S5 |
| `content/chapters/C1.10/mechanism.mdx` | .mdx | 3541 | 1035/865 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.10 S5 |
| `content/chapters/C1.10/pre-test.mdx` | .mdx | 3406 | 1031/845 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C1.10 S5 |
| `content/chapters/C1.10/worked-example.mdx` | .mdx | 3403 | 1022/808 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C1.10 S5 |
| `content/chapters/C1.2/case.mdx` | .mdx | 3087 | 896/724 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C1.2 S1 |
| `content/chapters/C1.2/concept.mdx` | .mdx | 3347 | 987/793 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.2 S1 |
| `content/chapters/C1.2/decision.mdx` | .mdx | 2999 | 874/674 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C1.2 S1 |
| `content/chapters/C1.2/evidence.mdx` | .mdx | 3072 | 895/709 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C1.2 S1 |
| `content/chapters/C1.2/formula.mdx` | .mdx | 3720 | 1108/901 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C1.2 S1 |
| `content/chapters/C1.2/guided-practice.mdx` | .mdx | 3128 | 895/728 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C1.2 S1 |
| `content/chapters/C1.2/independent-practice.mdx` | .mdx | 3054 | 911/684 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.2 S1 |
| `content/chapters/C1.2/mechanism.mdx` | .mdx | 3914 | 1163/943 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.2 S1 |
| `content/chapters/C1.2/pre-test.mdx` | .mdx | 3524 | 1078/845 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C1.2 S1 |
| `content/chapters/C1.2/worked-example.mdx` | .mdx | 3500 | 1058/809 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C1.2 S1 |
| `content/chapters/C1.3/case.mdx` | .mdx | 3125 | 902/736 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C1.3 S1 |
| `content/chapters/C1.3/concept.mdx` | .mdx | 3416 | 1000/822 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.3 S1 |
| `content/chapters/C1.3/decision.mdx` | .mdx | 3034 | 877/688 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C1.3 S1 |
| `content/chapters/C1.3/evidence.mdx` | .mdx | 3107 | 898/723 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C1.3 S1 |
| `content/chapters/C1.3/formula.mdx` | .mdx | 3752 | 1108/917 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C1.3 S1 |
| `content/chapters/C1.3/guided-practice.mdx` | .mdx | 3163 | 898/742 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C1.3 S1 |
| `content/chapters/C1.3/independent-practice.mdx` | .mdx | 3089 | 914/698 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.3 S1 |
| `content/chapters/C1.3/mechanism.mdx` | .mdx | 3892 | 1145/944 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.3 S1 |
| `content/chapters/C1.3/pre-test.mdx` | .mdx | 3596 | 1092/875 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C1.3 S1 |
| `content/chapters/C1.3/worked-example.mdx` | .mdx | 3532 | 1058/825 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C1.3 S1 |
| `content/chapters/C1.4/case.mdx` | .mdx | 3189 | 908/754 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C1.4 S2 |
| `content/chapters/C1.4/concept.mdx` | .mdx | 3511 | 1019/853 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.4 S2 |
| `content/chapters/C1.4/decision.mdx` | .mdx | 3095 | 882/706 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C1.4 S2 |
| `content/chapters/C1.4/evidence.mdx` | .mdx | 3168 | 903/741 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C1.4 S2 |
| `content/chapters/C1.4/formula.mdx` | .mdx | 3356 | 965/812 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.4 S2 |
| `content/chapters/C1.4/guided-practice.mdx` | .mdx | 3224 | 903/760 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C1.4 S2 |
| `content/chapters/C1.4/independent-practice.mdx` | .mdx | 3150 | 919/716 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.4 S2 |
| `content/chapters/C1.4/mechanism.mdx` | .mdx | 3902 | 1133/952 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.4 S2 |
| `content/chapters/C1.4/pre-test.mdx` | .mdx | 3688 | 1110/905 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C1.4 S2 |
| `content/chapters/C1.4/worked-example.mdx` | .mdx | 3590 | 1062/843 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C1.4 S2 |
| `content/chapters/C1.5/case.mdx` | .mdx | 3051 | 883/728 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C1.5 S2 |
| `content/chapters/C1.5/concept.mdx` | .mdx | 3293 | 960/802 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.5 S2 |
| `content/chapters/C1.5/decision.mdx` | .mdx | 2957 | 857/679 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C1.5 S2 |
| `content/chapters/C1.5/evidence.mdx` | .mdx | 3030 | 878/714 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C1.5 S2 |
| `content/chapters/C1.5/formula.mdx` | .mdx | 3672 | 1087/907 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C1.5 S2 |
| `content/chapters/C1.5/guided-practice.mdx` | .mdx | 3086 | 878/733 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C1.5 S2 |
| `content/chapters/C1.5/independent-practice.mdx` | .mdx | 3012 | 894/689 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.5 S2 |
| `content/chapters/C1.5/mechanism.mdx` | .mdx | 3641 | 1067/890 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.5 S2 |
| `content/chapters/C1.5/pre-test.mdx` | .mdx | 3473 | 1052/855 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C1.5 S2 |
| `content/chapters/C1.5/worked-example.mdx` | .mdx | 3452 | 1037/815 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C1.5 S2 |
| `content/chapters/C1.6/case.mdx` | .mdx | 3123 | 893/734 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C1.6 S3 |
| `content/chapters/C1.6/concept.mdx` | .mdx | 3395 | 980/811 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.6 S3 |
| `content/chapters/C1.6/decision.mdx` | .mdx | 3041 | 871/687 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C1.6 S3 |
| `content/chapters/C1.6/evidence.mdx` | .mdx | 3114 | 892/722 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C1.6 S3 |
| `content/chapters/C1.6/formula.mdx` | .mdx | 3768 | 1105/917 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C1.6 S3 |
| `content/chapters/C1.6/guided-practice.mdx` | .mdx | 3170 | 892/741 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C1.6 S3 |
| `content/chapters/C1.6/independent-practice.mdx` | .mdx | 3096 | 908/697 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.6 S3 |
| `content/chapters/C1.6/mechanism.mdx` | .mdx | 3656 | 1058/871 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.6 S3 |
| `content/chapters/C1.6/pre-test.mdx` | .mdx | 3554 | 1065/857 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C1.6 S3 |
| `content/chapters/C1.6/worked-example.mdx` | .mdx | 3548 | 1055/825 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C1.6 S3 |
| `content/chapters/C1.7/case.mdx` | .mdx | 3036 | 879/726 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C1.7 S3 |
| `content/chapters/C1.7/concept.mdx` | .mdx | 3248 | 946/794 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.7 S3 |
| `content/chapters/C1.7/decision.mdx` | .mdx | 2930 | 849/674 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C1.7 S3 |
| `content/chapters/C1.7/evidence.mdx` | .mdx | 3003 | 870/709 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C1.7 S3 |
| `content/chapters/C1.7/formula.mdx` | .mdx | 3633 | 1075/899 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C1.7 S3 |
| `content/chapters/C1.7/guided-practice.mdx` | .mdx | 3059 | 870/728 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C1.7 S3 |
| `content/chapters/C1.7/independent-practice.mdx` | .mdx | 2985 | 886/684 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.7 S3 |
| `content/chapters/C1.7/mechanism.mdx` | .mdx | 3569 | 1044/870 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.7 S3 |
| `content/chapters/C1.7/pre-test.mdx` | .mdx | 3410 | 1032/841 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C1.7 S3 |
| `content/chapters/C1.7/worked-example.mdx` | .mdx | 3413 | 1025/807 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C1.7 S3 |
| `content/chapters/C1.8/case.mdx` | .mdx | 3027 | 875/724 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C1.8 S4 |
| `content/chapters/C1.8/concept.mdx` | .mdx | 3254 | 947/801 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.8 S4 |
| `content/chapters/C1.8/decision.mdx` | .mdx | 2924 | 846/674 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C1.8 S4 |
| `content/chapters/C1.8/evidence.mdx` | .mdx | 2997 | 867/709 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C1.8 S4 |
| `content/chapters/C1.8/formula.mdx` | .mdx | 3193 | 932/781 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.8 S4 |
| `content/chapters/C1.8/guided-practice.mdx` | .mdx | 3053 | 867/728 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C1.8 S4 |
| `content/chapters/C1.8/independent-practice.mdx` | .mdx | 2979 | 883/684 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.8 S4 |
| `content/chapters/C1.8/mechanism.mdx` | .mdx | 3468 | 1012/842 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.8 S4 |
| `content/chapters/C1.8/pre-test.mdx` | .mdx | 3395 | 1026/841 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C1.8 S4 |
| `content/chapters/C1.8/worked-example.mdx` | .mdx | 3410 | 1023/809 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C1.8 S4 |
| `content/chapters/C1.9/case.mdx` | .mdx | 2988 | 869/717 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C1.9 S4 |
| `content/chapters/C1.9/concept.mdx` | .mdx | 3247 | 953/800 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.9 S4 |
| `content/chapters/C1.9/decision.mdx` | .mdx | 2888 | 841/667 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C1.9 S4 |
| `content/chapters/C1.9/evidence.mdx` | .mdx | 2961 | 862/702 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C1.9 S4 |
| `content/chapters/C1.9/formula.mdx` | .mdx | 3198 | 945/786 | 5 | **P1** | 只给成本率定义，没有印花税/佣金/过户费的具体费率；C1.9 S4 |
| `content/chapters/C1.9/guided-practice.mdx` | .mdx | 3017 | 862/721 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C1.9 S4 |
| `content/chapters/C1.9/independent-practice.mdx` | .mdx | 2943 | 878/677 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.9 S4 |
| `content/chapters/C1.9/mechanism.mdx` | .mdx | 3461 | 1014/843 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C1.9 S4 |
| `content/chapters/C1.9/pre-test.mdx` | .mdx | 3394 | 1034/842 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C1.9 S4 |
| `content/chapters/C1.9/worked-example.mdx` | .mdx | 3377 | 1019/802 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C1.9 S4 |
| `content/chapters/C10.1/case.mdx` | .mdx | 3002 | 863/713 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C10.1 S1 |
| `content/chapters/C10.1/concept.mdx` | .mdx | 3202 | 926/777 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.1 S1 |
| `content/chapters/C10.1/decision.mdx` | .mdx | 2935 | 846/673 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C10.1 S1 |
| `content/chapters/C10.1/evidence.mdx` | .mdx | 2981 | 858/700 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C10.1 S1 |
| `content/chapters/C10.1/formula.mdx` | .mdx | 3638 | 1072/897 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C10.1 S1 |
| `content/chapters/C10.1/guided-practice.mdx` | .mdx | 3052 | 863/722 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C10.1 S1 |
| `content/chapters/C10.1/independent-practice.mdx` | .mdx | 2963 | 874/675 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.1 S1 |
| `content/chapters/C10.1/mechanism.mdx` | .mdx | 3367 | 972/804 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.1 S1 |
| `content/chapters/C10.1/pre-test.mdx` | .mdx | 3361 | 1011/823 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C10.1 S1 |
| `content/chapters/C10.1/worked-example.mdx` | .mdx | 3391 | 1013/797 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C10.1 S1 |
| `content/chapters/C10.10/case.mdx` | .mdx | 2920 | 848/700 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C10.10 S6 |
| `content/chapters/C10.10/concept.mdx` | .mdx | 3075 | 896/751 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.10 S6 |
| `content/chapters/C10.10/decision.mdx` | .mdx | 2838 | 826/656 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C10.10 S6 |
| `content/chapters/C10.10/evidence.mdx` | .mdx | 2884 | 838/683 | 4 | **P0** | 最后一章最后一节仍写“再进入下一章”，并列出并不存在的下一节路径；C10.10 S6 |
| `content/chapters/C10.10/formula.mdx` | .mdx | 3526 | 1047/876 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C10.10 S6 |
| `content/chapters/C10.10/guided-practice.mdx` | .mdx | 2955 | 843/705 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C10.10 S6 |
| `content/chapters/C10.10/independent-practice.mdx` | .mdx | 2866 | 854/658 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.10 S6 |
| `content/chapters/C10.10/mechanism.mdx` | .mdx | 3255 | 947/783 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.10 S6 |
| `content/chapters/C10.10/pre-test.mdx` | .mdx | 3234 | 981/797 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C10.10 S6 |
| `content/chapters/C10.10/worked-example.mdx` | .mdx | 3279 | 988/776 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C10.10 S6 |
| `content/chapters/C10.2/case.mdx` | .mdx | 2942 | 851/699 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C10.2 S5 |
| `content/chapters/C10.2/concept.mdx` | .mdx | 3133 | 911/755 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.2 S5 |
| `content/chapters/C10.2/decision.mdx` | .mdx | 2863 | 830/655 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C10.2 S5 |
| `content/chapters/C10.2/evidence.mdx` | .mdx | 2909 | 842/682 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C10.2 S5 |
| `content/chapters/C10.2/formula.mdx` | .mdx | 3554 | 1052/875 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C10.2 S5 |
| `content/chapters/C10.2/guided-practice.mdx` | .mdx | 2980 | 847/704 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C10.2 S5 |
| `content/chapters/C10.2/independent-practice.mdx` | .mdx | 2891 | 858/657 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.2 S5 |
| `content/chapters/C10.2/mechanism.mdx` | .mdx | 3283 | 952/782 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.2 S5 |
| `content/chapters/C10.2/pre-test.mdx` | .mdx | 3292 | 996/801 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C10.2 S5 |
| `content/chapters/C10.2/worked-example.mdx` | .mdx | 3307 | 993/775 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C10.2 S5 |
| `content/chapters/C10.3/case.mdx` | .mdx | 2885 | 843/696 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C10.3 S5 |
| `content/chapters/C10.3/concept.mdx` | .mdx | 3001 | 878/738 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.3 S5 |
| `content/chapters/C10.3/decision.mdx` | .mdx | 2800 | 820/651 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C10.3 S5 |
| `content/chapters/C10.3/evidence.mdx` | .mdx | 2846 | 832/678 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C10.3 S5 |
| `content/chapters/C10.3/formula.mdx` | .mdx | 3038 | 897/749 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.3 S5 |
| `content/chapters/C10.3/guided-practice.mdx` | .mdx | 2917 | 837/700 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C10.3 S5 |
| `content/chapters/C10.3/independent-practice.mdx` | .mdx | 2828 | 848/653 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.3 S5 |
| `content/chapters/C10.3/mechanism.mdx` | .mdx | 3214 | 940/777 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.3 S5 |
| `content/chapters/C10.3/pre-test.mdx` | .mdx | 3160 | 963/784 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C10.3 S5 |
| `content/chapters/C10.3/worked-example.mdx` | .mdx | 3238 | 981/770 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C10.3 S5 |
| `content/chapters/C10.4/case.mdx` | .mdx | 2996 | 863/714 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C10.4 S5 |
| `content/chapters/C10.4/concept.mdx` | .mdx | 3187 | 923/776 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.4 S5 |
| `content/chapters/C10.4/decision.mdx` | .mdx | 2920 | 843/672 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C10.4 S5 |
| `content/chapters/C10.4/evidence.mdx` | .mdx | 2966 | 855/699 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C10.4 S5 |
| `content/chapters/C10.4/formula.mdx` | .mdx | 3614 | 1066/894 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C10.4 S5 |
| `content/chapters/C10.4/guided-practice.mdx` | .mdx | 3037 | 860/721 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C10.4 S5 |
| `content/chapters/C10.4/independent-practice.mdx` | .mdx | 2948 | 871/674 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.4 S5 |
| `content/chapters/C10.4/mechanism.mdx` | .mdx | 3343 | 966/801 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.4 S5 |
| `content/chapters/C10.4/pre-test.mdx` | .mdx | 3346 | 1008/822 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C10.4 S5 |
| `content/chapters/C10.4/worked-example.mdx` | .mdx | 3367 | 1007/794 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C10.4 S5 |
| `content/chapters/C10.5/case.mdx` | .mdx | 2981 | 864/717 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C10.5 S5 |
| `content/chapters/C10.5/concept.mdx` | .mdx | 3166 | 922/781 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.5 S5 |
| `content/chapters/C10.5/decision.mdx` | .mdx | 2905 | 844/675 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C10.5 S5 |
| `content/chapters/C10.5/evidence.mdx` | .mdx | 2951 | 856/702 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C10.5 S5 |
| `content/chapters/C10.5/formula.mdx` | .mdx | 3121 | 914/765 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.5 S5 |
| `content/chapters/C10.5/guided-practice.mdx` | .mdx | 3022 | 861/724 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C10.5 S5 |
| `content/chapters/C10.5/independent-practice.mdx` | .mdx | 2933 | 872/677 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.5 S5 |
| `content/chapters/C10.5/mechanism.mdx` | .mdx | 3328 | 967/804 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.5 S5 |
| `content/chapters/C10.5/pre-test.mdx` | .mdx | 3325 | 1007/827 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C10.5 S5 |
| `content/chapters/C10.5/worked-example.mdx` | .mdx | 3352 | 1008/797 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C10.5 S5 |
| `content/chapters/C10.6/case.mdx` | .mdx | 2960 | 856/707 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C10.6 S6 |
| `content/chapters/C10.6/concept.mdx` | .mdx | 3133 | 910/764 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.6 S6 |
| `content/chapters/C10.6/decision.mdx` | .mdx | 2881 | 835/664 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C10.6 S6 |
| `content/chapters/C10.6/evidence.mdx` | .mdx | 2927 | 847/691 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C10.6 S6 |
| `content/chapters/C10.6/formula.mdx` | .mdx | 3572 | 1057/885 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C10.6 S6 |
| `content/chapters/C10.6/guided-practice.mdx` | .mdx | 2998 | 852/713 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C10.6 S6 |
| `content/chapters/C10.6/independent-practice.mdx` | .mdx | 2909 | 863/666 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.6 S6 |
| `content/chapters/C10.6/mechanism.mdx` | .mdx | 3301 | 957/792 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.6 S6 |
| `content/chapters/C10.6/pre-test.mdx` | .mdx | 3292 | 995/810 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C10.6 S6 |
| `content/chapters/C10.6/worked-example.mdx` | .mdx | 3325 | 998/785 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C10.6 S6 |
| `content/chapters/C10.7/case.mdx` | .mdx | 2960 | 856/708 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C10.7 S6 |
| `content/chapters/C10.7/concept.mdx` | .mdx | 3142 | 913/769 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.7 S6 |
| `content/chapters/C10.7/decision.mdx` | .mdx | 2884 | 836/666 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C10.7 S6 |
| `content/chapters/C10.7/evidence.mdx` | .mdx | 2930 | 848/693 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C10.7 S6 |
| `content/chapters/C10.7/formula.mdx` | .mdx | 3578 | 1059/888 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C10.7 S6 |
| `content/chapters/C10.7/guided-practice.mdx` | .mdx | 3001 | 853/715 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C10.7 S6 |
| `content/chapters/C10.7/independent-practice.mdx` | .mdx | 2912 | 864/668 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.7 S6 |
| `content/chapters/C10.7/mechanism.mdx` | .mdx | 3307 | 959/795 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.7 S6 |
| `content/chapters/C10.7/pre-test.mdx` | .mdx | 3301 | 998/815 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C10.7 S6 |
| `content/chapters/C10.7/worked-example.mdx` | .mdx | 3331 | 1000/788 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C10.7 S6 |
| `content/chapters/C10.8/case.mdx` | .mdx | 2951 | 855/707 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C10.8 S6 |
| `content/chapters/C10.8/concept.mdx` | .mdx | 3097 | 900/758 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.8 S6 |
| `content/chapters/C10.8/decision.mdx` | .mdx | 2872 | 834/664 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C10.8 S6 |
| `content/chapters/C10.8/evidence.mdx` | .mdx | 2918 | 846/691 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C10.8 S6 |
| `content/chapters/C10.8/formula.mdx` | .mdx | 3115 | 911/764 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.8 S6 |
| `content/chapters/C10.8/guided-practice.mdx` | .mdx | 2989 | 851/713 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C10.8 S6 |
| `content/chapters/C10.8/independent-practice.mdx` | .mdx | 2900 | 862/666 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.8 S6 |
| `content/chapters/C10.8/mechanism.mdx` | .mdx | 3292 | 956/792 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.8 S6 |
| `content/chapters/C10.8/pre-test.mdx` | .mdx | 3256 | 985/804 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C10.8 S6 |
| `content/chapters/C10.8/worked-example.mdx` | .mdx | 3316 | 997/785 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C10.8 S6 |
| `content/chapters/C10.9/case.mdx` | .mdx | 2942 | 855/707 | 3 | **P1** | 只给通用案例框架，未使用本章 3 个公开事件；C10.9 S6 |
| `content/chapters/C10.9/concept.mdx` | .mdx | 3109 | 907/763 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.9 S6 |
| `content/chapters/C10.9/decision.mdx` | .mdx | 2857 | 832/662 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C10.9 S6 |
| `content/chapters/C10.9/evidence.mdx` | .mdx | 2903 | 844/689 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C10.9 S6 |
| `content/chapters/C10.9/formula.mdx` | .mdx | 3542 | 1052/881 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C10.9 S6 |
| `content/chapters/C10.9/guided-practice.mdx` | .mdx | 2974 | 849/711 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C10.9 S6 |
| `content/chapters/C10.9/independent-practice.mdx` | .mdx | 2885 | 860/664 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.9 S6 |
| `content/chapters/C10.9/mechanism.mdx` | .mdx | 3271 | 952/788 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C10.9 S6 |
| `content/chapters/C10.9/pre-test.mdx` | .mdx | 3268 | 992/809 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C10.9 S6 |
| `content/chapters/C10.9/worked-example.mdx` | .mdx | 3295 | 993/781 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C10.9 S6 |
| `content/chapters/C2.1/case.mdx` | .mdx | 2899 | 847/692 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C2.1 S1 |
| `content/chapters/C2.1/concept.mdx` | .mdx | 3107 | 916/757 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.1 S1 |
| `content/chapters/C2.1/decision.mdx` | .mdx | 2811 | 823/646 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C2.1 S1 |
| `content/chapters/C2.1/evidence.mdx` | .mdx | 2869 | 839/676 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C2.1 S1 |
| `content/chapters/C2.1/formula.mdx` | .mdx | 3080 | 920/746 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.1 S1 |
| `content/chapters/C2.1/guided-practice.mdx` | .mdx | 2937 | 843/699 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C2.1 S1 |
| `content/chapters/C2.1/independent-practice.mdx` | .mdx | 2851 | 855/651 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.1 S1 |
| `content/chapters/C2.1/mechanism.mdx` | .mdx | 3426 | 1010/834 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.1 S1 |
| `content/chapters/C2.1/pre-test.mdx` | .mdx | 3275 | 1004/806 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C2.1 S1 |
| `content/chapters/C2.1/worked-example.mdx` | .mdx | 3279 | 994/774 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C2.1 S1 |
| `content/chapters/C2.10/case.mdx` | .mdx | 3005 | 865/715 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C2.10 S5 |
| `content/chapters/C2.10/concept.mdx` | .mdx | 3211 | 930/783 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.10 S5 |
| `content/chapters/C2.10/decision.mdx` | .mdx | 2914 | 840/669 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C2.10 S5 |
| `content/chapters/C2.10/evidence.mdx` | .mdx | 2972 | 856/699 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C2.10 S5 |
| `content/chapters/C2.10/formula.mdx` | .mdx | 3200 | 935/780 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.10 S5 |
| `content/chapters/C2.10/guided-practice.mdx` | .mdx | 3040 | 860/722 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C2.10 S5 |
| `content/chapters/C2.10/independent-practice.mdx` | .mdx | 2954 | 872/674 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.10 S5 |
| `content/chapters/C2.10/mechanism.mdx` | .mdx | 3526 | 1026/857 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.10 S5 |
| `content/chapters/C2.10/pre-test.mdx` | .mdx | 3379 | 1018/832 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C2.10 S5 |
| `content/chapters/C2.10/worked-example.mdx` | .mdx | 3379 | 1010/797 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C2.10 S5 |
| `content/chapters/C2.2/case.mdx` | .mdx | 2883 | 843/695 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C2.2 S1 |
| `content/chapters/C2.2/concept.mdx` | .mdx | 3080 | 905/763 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.2 S1 |
| `content/chapters/C2.2/decision.mdx` | .mdx | 2786 | 816/647 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C2.2 S1 |
| `content/chapters/C2.2/evidence.mdx` | .mdx | 2844 | 832/677 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C2.2 S1 |
| `content/chapters/C2.2/formula.mdx` | .mdx | 3043 | 901/748 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.2 S1 |
| `content/chapters/C2.2/guided-practice.mdx` | .mdx | 2912 | 836/700 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C2.2 S1 |
| `content/chapters/C2.2/independent-practice.mdx` | .mdx | 2826 | 848/652 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.2 S1 |
| `content/chapters/C2.2/mechanism.mdx` | .mdx | 3392 | 1000/833 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.2 S1 |
| `content/chapters/C2.2/pre-test.mdx` | .mdx | 3248 | 993/812 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C2.2 S1 |
| `content/chapters/C2.2/worked-example.mdx` | .mdx | 3245 | 984/773 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C2.2 S1 |
| `content/chapters/C2.3/case.mdx` | .mdx | 2907 | 845/695 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C2.3 S1 |
| `content/chapters/C2.3/concept.mdx` | .mdx | 3095 | 904/757 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.3 S1 |
| `content/chapters/C2.3/decision.mdx` | .mdx | 2816 | 820/648 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C2.3 S1 |
| `content/chapters/C2.3/evidence.mdx` | .mdx | 2874 | 836/678 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C2.3 S1 |
| `content/chapters/C2.3/formula.mdx` | .mdx | 3087 | 906/758 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.3 S1 |
| `content/chapters/C2.3/guided-practice.mdx` | .mdx | 2942 | 840/701 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C2.3 S1 |
| `content/chapters/C2.3/independent-practice.mdx` | .mdx | 2856 | 852/653 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.3 S1 |
| `content/chapters/C2.3/mechanism.mdx` | .mdx | 3428 | 1006/835 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.3 S1 |
| `content/chapters/C2.3/pre-test.mdx` | .mdx | 3263 | 992/806 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C2.3 S1 |
| `content/chapters/C2.3/worked-example.mdx` | .mdx | 3281 | 990/775 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C2.3 S1 |
| `content/chapters/C2.4/case.mdx` | .mdx | 3000 | 864/713 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C2.4 S2 |
| `content/chapters/C2.4/concept.mdx` | .mdx | 3227 | 936/787 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.4 S2 |
| `content/chapters/C2.4/decision.mdx` | .mdx | 2909 | 839/666 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C2.4 S2 |
| `content/chapters/C2.4/evidence.mdx` | .mdx | 2967 | 855/696 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C2.4 S2 |
| `content/chapters/C2.4/formula.mdx` | .mdx | 3206 | 936/781 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.4 S2 |
| `content/chapters/C2.4/guided-practice.mdx` | .mdx | 3035 | 859/719 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C2.4 S2 |
| `content/chapters/C2.4/independent-practice.mdx` | .mdx | 2949 | 871/671 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.4 S2 |
| `content/chapters/C2.4/mechanism.mdx` | .mdx | 3521 | 1025/853 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.4 S2 |
| `content/chapters/C2.4/pre-test.mdx` | .mdx | 3395 | 1024/836 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C2.4 S2 |
| `content/chapters/C2.4/worked-example.mdx` | .mdx | 3374 | 1009/793 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C2.4 S2 |
| `content/chapters/C2.5/case.mdx` | .mdx | 2949 | 855/706 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C2.5 S2 |
| `content/chapters/C2.5/concept.mdx` | .mdx | 3152 | 919/776 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.5 S2 |
| `content/chapters/C2.5/decision.mdx` | .mdx | 2852 | 828/658 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C2.5 S2 |
| `content/chapters/C2.5/evidence.mdx` | .mdx | 2910 | 844/688 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C2.5 S2 |
| `content/chapters/C2.5/formula.mdx` | .mdx | 3096 | 907/756 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.5 S2 |
| `content/chapters/C2.5/guided-practice.mdx` | .mdx | 2978 | 848/711 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C2.5 S2 |
| `content/chapters/C2.5/independent-practice.mdx` | .mdx | 2892 | 860/663 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.5 S2 |
| `content/chapters/C2.5/mechanism.mdx` | .mdx | 3458 | 1012/844 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.5 S2 |
| `content/chapters/C2.5/pre-test.mdx` | .mdx | 3320 | 1007/825 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C2.5 S2 |
| `content/chapters/C2.5/worked-example.mdx` | .mdx | 3311 | 996/784 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C2.5 S2 |
| `content/chapters/C2.6/case.mdx` | .mdx | 2907 | 845/695 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C2.6 S3 |
| `content/chapters/C2.6/concept.mdx` | .mdx | 3110 | 909/761 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.6 S3 |
| `content/chapters/C2.6/decision.mdx` | .mdx | 2813 | 819/648 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C2.6 S3 |
| `content/chapters/C2.6/evidence.mdx` | .mdx | 2871 | 835/678 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C2.6 S3 |
| `content/chapters/C2.6/formula.mdx` | .mdx | 3100 | 927/745 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.6 S3 |
| `content/chapters/C2.6/guided-practice.mdx` | .mdx | 2939 | 839/701 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C2.6 S3 |
| `content/chapters/C2.6/independent-practice.mdx` | .mdx | 2853 | 851/653 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.6 S3 |
| `content/chapters/C2.6/mechanism.mdx` | .mdx | 3422 | 1004/835 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.6 S3 |
| `content/chapters/C2.6/pre-test.mdx` | .mdx | 3278 | 997/810 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C2.6 S3 |
| `content/chapters/C2.6/worked-example.mdx` | .mdx | 3275 | 988/775 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C2.6 S3 |
| `content/chapters/C2.7/case.mdx` | .mdx | 2955 | 855/704 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C2.7 S3 |
| `content/chapters/C2.7/concept.mdx` | .mdx | 3191 | 930/779 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.7 S3 |
| `content/chapters/C2.7/decision.mdx` | .mdx | 2867 | 831/658 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C2.7 S3 |
| `content/chapters/C2.7/evidence.mdx` | .mdx | 2925 | 847/688 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C2.7 S3 |
| `content/chapters/C2.7/formula.mdx` | .mdx | 3128 | 915/762 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.7 S3 |
| `content/chapters/C2.7/guided-practice.mdx` | .mdx | 2993 | 851/711 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C2.7 S3 |
| `content/chapters/C2.7/independent-practice.mdx` | .mdx | 2907 | 863/663 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.7 S3 |
| `content/chapters/C2.7/mechanism.mdx` | .mdx | 3482 | 1018/846 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.7 S3 |
| `content/chapters/C2.7/pre-test.mdx` | .mdx | 3359 | 1018/828 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C2.7 S3 |
| `content/chapters/C2.7/worked-example.mdx` | .mdx | 3335 | 1002/786 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C2.7 S3 |
| `content/chapters/C2.8/case.mdx` | .mdx | 2910 | 847/699 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C2.8 S4 |
| `content/chapters/C2.8/concept.mdx` | .mdx | 3071 | 897/756 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.8 S4 |
| `content/chapters/C2.8/decision.mdx` | .mdx | 2816 | 821/652 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C2.8 S4 |
| `content/chapters/C2.8/evidence.mdx` | .mdx | 2874 | 837/682 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C2.8 S4 |
| `content/chapters/C2.8/formula.mdx` | .mdx | 3045 | 903/742 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.8 S4 |
| `content/chapters/C2.8/guided-practice.mdx` | .mdx | 2942 | 841/705 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C2.8 S4 |
| `content/chapters/C2.8/independent-practice.mdx` | .mdx | 2856 | 853/657 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.8 S4 |
| `content/chapters/C2.8/mechanism.mdx` | .mdx | 3425 | 1006/839 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.8 S4 |
| `content/chapters/C2.8/pre-test.mdx` | .mdx | 3239 | 985/805 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C2.8 S4 |
| `content/chapters/C2.8/worked-example.mdx` | .mdx | 3278 | 990/779 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C2.8 S4 |
| `content/chapters/C2.9/case.mdx` | .mdx | 3024 | 870/719 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C2.9 S4 |
| `content/chapters/C2.9/concept.mdx` | .mdx | 3263 | 946/797 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.9 S4 |
| `content/chapters/C2.9/decision.mdx` | .mdx | 2939 | 847/674 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C2.9 S4 |
| `content/chapters/C2.9/evidence.mdx` | .mdx | 2997 | 863/704 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C2.9 S4 |
| `content/chapters/C2.9/formula.mdx` | .mdx | 3216 | 937/782 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.9 S4 |
| `content/chapters/C2.9/guided-practice.mdx` | .mdx | 3065 | 867/727 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C2.9 S4 |
| `content/chapters/C2.9/independent-practice.mdx` | .mdx | 2979 | 879/679 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.9 S4 |
| `content/chapters/C2.9/mechanism.mdx` | .mdx | 3557 | 1035/863 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C2.9 S4 |
| `content/chapters/C2.9/pre-test.mdx` | .mdx | 3431 | 1034/846 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C2.9 S4 |
| `content/chapters/C2.9/worked-example.mdx` | .mdx | 3410 | 1019/803 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C2.9 S4 |
| `content/chapters/C3.1/case.mdx` | .mdx | 2964 | 861/706 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C3.1 S1 |
| `content/chapters/C3.1/concept.mdx` | .mdx | 3167 | 929/771 | 6 | **P1** | 只重复会计恒等式，没有三表勾稽的具体关系；C3.1 S1 |
| `content/chapters/C3.1/decision.mdx` | .mdx | 2876 | 837/660 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C3.1 S1 |
| `content/chapters/C3.1/evidence.mdx` | .mdx | 2931 | 852/690 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C3.1 S1 |
| `content/chapters/C3.1/formula.mdx` | .mdx | 3121 | 915/762 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.1 S1 |
| `content/chapters/C3.1/guided-practice.mdx` | .mdx | 2993 | 854/710 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C3.1 S1 |
| `content/chapters/C3.1/independent-practice.mdx` | .mdx | 2913 | 868/665 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.1 S1 |
| `content/chapters/C3.1/mechanism.mdx` | .mdx | 3548 | 1043/868 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.1 S1 |
| `content/chapters/C3.1/pre-test.mdx` | .mdx | 3332 | 1016/819 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C3.1 S1 |
| `content/chapters/C3.1/worked-example.mdx` | .mdx | 3329 | 1003/785 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C3.1 S1 |
| `content/chapters/C3.10/case.mdx` | .mdx | 2963 | 858/709 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C3.10 S6 |
| `content/chapters/C3.10/concept.mdx` | .mdx | 3187 | 929/781 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.10 S6 |
| `content/chapters/C3.10/decision.mdx` | .mdx | 2869 | 832/661 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C3.10 S6 |
| `content/chapters/C3.10/evidence.mdx` | .mdx | 2924 | 847/691 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C3.10 S6 |
| `content/chapters/C3.10/formula.mdx` | .mdx | 3120 | 918/760 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.10 S6 |
| `content/chapters/C3.10/guided-practice.mdx` | .mdx | 2986 | 849/711 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C3.10 S6 |
| `content/chapters/C3.10/independent-practice.mdx` | .mdx | 2906 | 863/666 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.10 S6 |
| `content/chapters/C3.10/mechanism.mdx` | .mdx | 3535 | 1036/867 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.10 S6 |
| `content/chapters/C3.10/pre-test.mdx` | .mdx | 3352 | 1016/829 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C3.10 S6 |
| `content/chapters/C3.10/worked-example.mdx` | .mdx | 3316 | 996/784 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C3.10 S6 |
| `content/chapters/C3.2/case.mdx` | .mdx | 2991 | 861/712 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C3.2 S2 |
| `content/chapters/C3.2/concept.mdx` | .mdx | 3161 | 914/770 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.2 S2 |
| `content/chapters/C3.2/decision.mdx` | .mdx | 2906 | 838/667 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C3.2 S2 |
| `content/chapters/C3.2/evidence.mdx` | .mdx | 2961 | 853/697 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C3.2 S2 |
| `content/chapters/C3.2/formula.mdx` | .mdx | 3285 | 964/809 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.2 S2 |
| `content/chapters/C3.2/guided-practice.mdx` | .mdx | 3023 | 855/717 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C3.2 S2 |
| `content/chapters/C3.2/independent-practice.mdx` | .mdx | 2943 | 869/672 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.2 S2 |
| `content/chapters/C3.2/mechanism.mdx` | .mdx | 3581 | 1045/876 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.2 S2 |
| `content/chapters/C3.2/pre-test.mdx` | .mdx | 3326 | 1001/818 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C3.2 S2 |
| `content/chapters/C3.2/worked-example.mdx` | .mdx | 3362 | 1005/793 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C3.2 S2 |
| `content/chapters/C3.3/case.mdx` | .mdx | 2928 | 849/698 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C3.3 S2 |
| `content/chapters/C3.3/concept.mdx` | .mdx | 3124 | 913/756 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.3 S2 |
| `content/chapters/C3.3/decision.mdx` | .mdx | 2840 | 825/651 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C3.3 S2 |
| `content/chapters/C3.3/evidence.mdx` | .mdx | 2895 | 840/681 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C3.3 S2 |
| `content/chapters/C3.3/formula.mdx` | .mdx | 3101 | 908/755 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.3 S2 |
| `content/chapters/C3.3/guided-practice.mdx` | .mdx | 2957 | 842/701 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C3.3 S2 |
| `content/chapters/C3.3/independent-practice.mdx` | .mdx | 2877 | 856/656 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.3 S2 |
| `content/chapters/C3.3/mechanism.mdx` | .mdx | 3512 | 1031/858 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.3 S2 |
| `content/chapters/C3.3/pre-test.mdx` | .mdx | 3289 | 1000/804 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C3.3 S2 |
| `content/chapters/C3.3/worked-example.mdx` | .mdx | 3293 | 991/775 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C3.3 S2 |
| `content/chapters/C3.4/case.mdx` | .mdx | 3003 | 862/712 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C3.4 S3 |
| `content/chapters/C3.4/concept.mdx` | .mdx | 3227 | 933/785 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.4 S3 |
| `content/chapters/C3.4/decision.mdx` | .mdx | 2927 | 842/669 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C3.4 S3 |
| `content/chapters/C3.4/evidence.mdx` | .mdx | 2982 | 857/699 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C3.4 S3 |
| `content/chapters/C3.4/formula.mdx` | .mdx | 3191 | 926/774 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.4 S3 |
| `content/chapters/C3.4/guided-practice.mdx` | .mdx | 3044 | 859/719 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C3.4 S3 |
| `content/chapters/C3.4/independent-practice.mdx` | .mdx | 2964 | 873/674 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.4 S3 |
| `content/chapters/C3.4/mechanism.mdx` | .mdx | 3611 | 1052/880 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.4 S3 |
| `content/chapters/C3.4/pre-test.mdx` | .mdx | 3392 | 1020/833 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C3.4 S3 |
| `content/chapters/C3.4/worked-example.mdx` | .mdx | 3392 | 1012/797 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C3.4 S3 |
| `content/chapters/C3.5/case.mdx` | .mdx | 2973 | 857/707 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C3.5 S3 |
| `content/chapters/C3.5/concept.mdx` | .mdx | 3191 | 926/779 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.5 S3 |
| `content/chapters/C3.5/decision.mdx` | .mdx | 2891 | 835/662 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C3.5 S3 |
| `content/chapters/C3.5/evidence.mdx` | .mdx | 2946 | 850/692 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C3.5 S3 |
| `content/chapters/C3.5/formula.mdx` | .mdx | 3136 | 911/765 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.5 S3 |
| `content/chapters/C3.5/guided-practice.mdx` | .mdx | 3008 | 852/712 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C3.5 S3 |
| `content/chapters/C3.5/independent-practice.mdx` | .mdx | 2928 | 866/667 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.5 S3 |
| `content/chapters/C3.5/mechanism.mdx` | .mdx | 3569 | 1043/871 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.5 S3 |
| `content/chapters/C3.5/pre-test.mdx` | .mdx | 3356 | 1013/827 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C3.5 S3 |
| `content/chapters/C3.5/worked-example.mdx` | .mdx | 3350 | 1003/788 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C3.5 S3 |
| `content/chapters/C3.6/case.mdx` | .mdx | 3021 | 867/719 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C3.6 S4 |
| `content/chapters/C3.6/concept.mdx` | .mdx | 3266 | 945/802 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.6 S4 |
| `content/chapters/C3.6/decision.mdx` | .mdx | 2939 | 845/675 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C3.6 S4 |
| `content/chapters/C3.6/evidence.mdx` | .mdx | 2994 | 860/705 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C3.6 S4 |
| `content/chapters/C3.6/formula.mdx` | .mdx | 3204 | 931/782 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.6 S4 |
| `content/chapters/C3.6/guided-practice.mdx` | .mdx | 3056 | 862/725 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C3.6 S4 |
| `content/chapters/C3.6/independent-practice.mdx` | .mdx | 2976 | 876/680 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.6 S4 |
| `content/chapters/C3.6/mechanism.mdx` | .mdx | 3617 | 1053/885 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.6 S4 |
| `content/chapters/C3.6/pre-test.mdx` | .mdx | 3431 | 1032/850 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C3.6 S4 |
| `content/chapters/C3.6/worked-example.mdx` | .mdx | 3398 | 1013/802 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C3.6 S4 |
| `content/chapters/C3.7/case.mdx` | .mdx | 2937 | 853/705 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C3.7 S4 |
| `content/chapters/C3.7/concept.mdx` | .mdx | 3122 | 911/768 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.7 S4 |
| `content/chapters/C3.7/decision.mdx` | .mdx | 2846 | 828/658 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C3.7 S4 |
| `content/chapters/C3.7/evidence.mdx` | .mdx | 2901 | 843/688 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C3.7 S4 |
| `content/chapters/C3.7/formula.mdx` | .mdx | 3081 | 902/757 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.7 S4 |
| `content/chapters/C3.7/guided-practice.mdx` | .mdx | 2963 | 845/708 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C3.7 S4 |
| `content/chapters/C3.7/independent-practice.mdx` | .mdx | 2883 | 859/663 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.7 S4 |
| `content/chapters/C3.7/mechanism.mdx` | .mdx | 3515 | 1033/865 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.7 S4 |
| `content/chapters/C3.7/pre-test.mdx` | .mdx | 3287 | 998/816 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C3.7 S4 |
| `content/chapters/C3.7/worked-example.mdx` | .mdx | 3296 | 993/782 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C3.7 S4 |
| `content/chapters/C3.8/case.mdx` | .mdx | 2958 | 855/705 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C3.8 S5 |
| `content/chapters/C3.8/concept.mdx` | .mdx | 3134 | 910/763 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.8 S5 |
| `content/chapters/C3.8/decision.mdx` | .mdx | 2870 | 831/658 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C3.8 S5 |
| `content/chapters/C3.8/evidence.mdx` | .mdx | 2925 | 846/688 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C3.8 S5 |
| `content/chapters/C3.8/formula.mdx` | .mdx | 3561 | 1053/879 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C3.8 S5 |
| `content/chapters/C3.8/guided-practice.mdx` | .mdx | 2987 | 848/708 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C3.8 S5 |
| `content/chapters/C3.8/independent-practice.mdx` | .mdx | 2907 | 862/663 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.8 S5 |
| `content/chapters/C3.8/mechanism.mdx` | .mdx | 3542 | 1037/865 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.8 S5 |
| `content/chapters/C3.8/pre-test.mdx` | .mdx | 3299 | 997/811 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C3.8 S5 |
| `content/chapters/C3.8/worked-example.mdx` | .mdx | 3323 | 997/782 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C3.8 S5 |
| `content/chapters/C3.9/case.mdx` | .mdx | 2967 | 857/708 | 3 | **P1** | 只给通用案例框架，未使用本章 3 个公开事件；C3.9 S5 |
| `content/chapters/C3.9/concept.mdx` | .mdx | 3176 | 923/778 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.9 S5 |
| `content/chapters/C3.9/decision.mdx` | .mdx | 2876 | 832/661 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C3.9 S5 |
| `content/chapters/C3.9/evidence.mdx` | .mdx | 2931 | 847/691 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C3.9 S5 |
| `content/chapters/C3.9/formula.mdx` | .mdx | 3564 | 1053/882 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C3.9 S5 |
| `content/chapters/C3.9/guided-practice.mdx` | .mdx | 2993 | 849/711 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C3.9 S5 |
| `content/chapters/C3.9/independent-practice.mdx` | .mdx | 2913 | 863/666 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.9 S5 |
| `content/chapters/C3.9/mechanism.mdx` | .mdx | 3545 | 1037/868 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C3.9 S5 |
| `content/chapters/C3.9/pre-test.mdx` | .mdx | 3341 | 1010/826 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C3.9 S5 |
| `content/chapters/C3.9/worked-example.mdx` | .mdx | 3326 | 997/785 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C3.9 S5 |
| `content/chapters/C4.1/case.mdx` | .mdx | 3015 | 871/720 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C4.1 S1 |
| `content/chapters/C4.1/concept.mdx` | .mdx | 3239 | 942/795 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.1 S1 |
| `content/chapters/C4.1/decision.mdx` | .mdx | 2924 | 846/674 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C4.1 S1 |
| `content/chapters/C4.1/evidence.mdx` | .mdx | 2985 | 863/705 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C4.1 S1 |
| `content/chapters/C4.1/formula.mdx` | .mdx | 3168 | 923/774 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.1 S1 |
| `content/chapters/C4.1/guided-practice.mdx` | .mdx | 3053 | 867/727 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C4.1 S1 |
| `content/chapters/C4.1/independent-practice.mdx` | .mdx | 2967 | 879/680 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.1 S1 |
| `content/chapters/C4.1/mechanism.mdx` | .mdx | 3485 | 1015/850 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.1 S1 |
| `content/chapters/C4.1/pre-test.mdx` | .mdx | 3398 | 1027/841 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C4.1 S1 |
| `content/chapters/C4.1/worked-example.mdx` | .mdx | 3398 | 1019/804 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C4.1 S1 |
| `content/chapters/C4.10/case.mdx` | .mdx | 3026 | 872/720 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C4.10 S6 |
| `content/chapters/C4.10/concept.mdx` | .mdx | 3232 | 937/787 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.10 S6 |
| `content/chapters/C4.10/decision.mdx` | .mdx | 2926 | 844/671 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C4.10 S6 |
| `content/chapters/C4.10/evidence.mdx` | .mdx | 2987 | 861/702 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C4.10 S6 |
| `content/chapters/C4.10/formula.mdx` | .mdx | 3623 | 1068/894 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C4.10 S6 |
| `content/chapters/C4.10/guided-practice.mdx` | .mdx | 3055 | 865/724 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C4.10 S6 |
| `content/chapters/C4.10/independent-practice.mdx` | .mdx | 2969 | 877/677 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.10 S6 |
| `content/chapters/C4.10/mechanism.mdx` | .mdx | 3478 | 1010/844 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.10 S6 |
| `content/chapters/C4.10/pre-test.mdx` | .mdx | 3391 | 1022/833 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C4.10 S6 |
| `content/chapters/C4.10/worked-example.mdx` | .mdx | 3391 | 1014/798 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C4.10 S6 |
| `content/chapters/C4.2/case.mdx` | .mdx | 3030 | 875/723 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C4.2 S2 |
| `content/chapters/C4.2/concept.mdx` | .mdx | 3245 | 943/792 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.2 S2 |
| `content/chapters/C4.2/decision.mdx` | .mdx | 2939 | 850/677 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C4.2 S2 |
| `content/chapters/C4.2/evidence.mdx` | .mdx | 3000 | 867/708 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C4.2 S2 |
| `content/chapters/C4.2/formula.mdx` | .mdx | 3189 | 933/775 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.2 S2 |
| `content/chapters/C4.2/guided-practice.mdx` | .mdx | 3068 | 871/730 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C4.2 S2 |
| `content/chapters/C4.2/independent-practice.mdx` | .mdx | 2982 | 883/683 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.2 S2 |
| `content/chapters/C4.2/mechanism.mdx` | .mdx | 3554 | 1037/871 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.2 S2 |
| `content/chapters/C4.2/pre-test.mdx` | .mdx | 3419 | 1033/843 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C4.2 S2 |
| `content/chapters/C4.2/worked-example.mdx` | .mdx | 3413 | 1023/807 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C4.2 S2 |
| `content/chapters/C4.3/case.mdx` | .mdx | 2951 | 871/697 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C4.3 S2 |
| `content/chapters/C4.3/concept.mdx` | .mdx | 3169 | 954/759 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.3 S2 |
| `content/chapters/C4.3/decision.mdx` | .mdx | 2858 | 848/648 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C4.3 S2 |
| `content/chapters/C4.3/evidence.mdx` | .mdx | 2919 | 865/679 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C4.3 S2 |
| `content/chapters/C4.3/formula.mdx` | .mdx | 3106 | 932/747 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.3 S2 |
| `content/chapters/C4.3/guided-practice.mdx` | .mdx | 2987 | 869/701 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C4.3 S2 |
| `content/chapters/C4.3/independent-practice.mdx` | .mdx | 2901 | 881/654 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.3 S2 |
| `content/chapters/C4.3/mechanism.mdx` | .mdx | 3417 | 1019/821 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.3 S2 |
| `content/chapters/C4.3/pre-test.mdx` | .mdx | 3328 | 1039/805 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C4.3 S2 |
| `content/chapters/C4.3/worked-example.mdx` | .mdx | 3330 | 1023/775 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C4.3 S2 |
| `content/chapters/C4.4/case.mdx` | .mdx | 2903 | 862/694 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C4.4 S3 |
| `content/chapters/C4.4/concept.mdx` | .mdx | 3062 | 924/743 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.4 S3 |
| `content/chapters/C4.4/decision.mdx` | .mdx | 2805 | 838/644 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C4.4 S3 |
| `content/chapters/C4.4/evidence.mdx` | .mdx | 2866 | 855/675 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C4.4 S3 |
| `content/chapters/C4.4/formula.mdx` | .mdx | 3090 | 938/753 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.4 S3 |
| `content/chapters/C4.4/guided-practice.mdx` | .mdx | 2934 | 859/697 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C4.4 S3 |
| `content/chapters/C4.4/independent-practice.mdx` | .mdx | 2848 | 871/650 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.4 S3 |
| `content/chapters/C4.4/mechanism.mdx` | .mdx | 3359 | 1008/816 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.4 S3 |
| `content/chapters/C4.4/pre-test.mdx` | .mdx | 3221 | 1009/789 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C4.4 S3 |
| `content/chapters/C4.4/worked-example.mdx` | .mdx | 3272 | 1012/770 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C4.4 S3 |
| `content/chapters/C4.5/case.mdx` | .mdx | 2943 | 873/699 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C4.5 S3 |
| `content/chapters/C4.5/concept.mdx` | .mdx | 3125 | 946/752 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.5 S3 |
| `content/chapters/C4.5/decision.mdx` | .mdx | 2838 | 846/647 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C4.5 S3 |
| `content/chapters/C4.5/evidence.mdx` | .mdx | 2899 | 863/678 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C4.5 S3 |
| `content/chapters/C4.5/formula.mdx` | .mdx | 3126 | 954/746 | 5 | **P1** | DCF 公式含终值项，但未给 WACC 构建、FCF 口径与终值增长率推导；C4.5 S3 |
| `content/chapters/C4.5/guided-practice.mdx` | .mdx | 2967 | 867/700 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C4.5 S3 |
| `content/chapters/C4.5/independent-practice.mdx` | .mdx | 2881 | 879/653 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.5 S3 |
| `content/chapters/C4.5/mechanism.mdx` | .mdx | 3385 | 1013/817 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.5 S3 |
| `content/chapters/C4.5/pre-test.mdx` | .mdx | 3284 | 1031/798 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C4.5 S3 |
| `content/chapters/C4.5/worked-example.mdx` | .mdx | 3298 | 1017/771 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C4.5 S3 |
| `content/chapters/C4.6/case.mdx` | .mdx | 2958 | 871/702 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C4.6 S4 |
| `content/chapters/C4.6/concept.mdx` | .mdx | 3144 | 937/760 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.6 S4 |
| `content/chapters/C4.6/decision.mdx` | .mdx | 2861 | 844/654 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C4.6 S4 |
| `content/chapters/C4.6/evidence.mdx` | .mdx | 2922 | 861/685 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C4.6 S4 |
| `content/chapters/C4.6/formula.mdx` | .mdx | 3096 | 921/750 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.6 S4 |
| `content/chapters/C4.6/guided-practice.mdx` | .mdx | 2990 | 865/707 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C4.6 S4 |
| `content/chapters/C4.6/independent-practice.mdx` | .mdx | 2904 | 877/660 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.6 S4 |
| `content/chapters/C4.6/mechanism.mdx` | .mdx | 3416 | 1011/828 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.6 S4 |
| `content/chapters/C4.6/pre-test.mdx` | .mdx | 3303 | 1022/806 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C4.6 S4 |
| `content/chapters/C4.6/worked-example.mdx` | .mdx | 3329 | 1015/782 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C4.6 S4 |
| `content/chapters/C4.7/case.mdx` | .mdx | 3105 | 889/729 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C4.7 S4 |
| `content/chapters/C4.7/concept.mdx` | .mdx | 3423 | 1000/826 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.7 S4 |
| `content/chapters/C4.7/decision.mdx` | .mdx | 3035 | 873/688 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C4.7 S4 |
| `content/chapters/C4.7/evidence.mdx` | .mdx | 3096 | 890/719 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C4.7 S4 |
| `content/chapters/C4.7/formula.mdx` | .mdx | 3762 | 1109/919 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C4.7 S4 |
| `content/chapters/C4.7/guided-practice.mdx` | .mdx | 3164 | 894/741 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C4.7 S4 |
| `content/chapters/C4.7/independent-practice.mdx` | .mdx | 3078 | 906/694 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.7 S4 |
| `content/chapters/C4.7/mechanism.mdx` | .mdx | 3617 | 1051/869 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.7 S4 |
| `content/chapters/C4.7/pre-test.mdx` | .mdx | 3582 | 1085/872 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C4.7 S4 |
| `content/chapters/C4.7/worked-example.mdx` | .mdx | 3530 | 1055/823 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C4.7 S4 |
| `content/chapters/C4.8/case.mdx` | .mdx | 3009 | 870/712 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C4.8 S5 |
| `content/chapters/C4.8/concept.mdx` | .mdx | 3182 | 930/767 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.8 S5 |
| `content/chapters/C4.8/decision.mdx` | .mdx | 2933 | 852/669 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C4.8 S5 |
| `content/chapters/C4.8/evidence.mdx` | .mdx | 2994 | 869/700 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C4.8 S5 |
| `content/chapters/C4.8/formula.mdx` | .mdx | 3236 | 949/786 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.8 S5 |
| `content/chapters/C4.8/guided-practice.mdx` | .mdx | 3062 | 873/722 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C4.8 S5 |
| `content/chapters/C4.8/independent-practice.mdx` | .mdx | 2976 | 885/675 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.8 S5 |
| `content/chapters/C4.8/mechanism.mdx` | .mdx | 3509 | 1028/848 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.8 S5 |
| `content/chapters/C4.8/pre-test.mdx` | .mdx | 3341 | 1015/813 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C4.8 S5 |
| `content/chapters/C4.8/worked-example.mdx` | .mdx | 3422 | 1032/802 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C4.8 S5 |
| `content/chapters/C4.9/case.mdx` | .mdx | 3021 | 871/719 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C4.9 S5 |
| `content/chapters/C4.9/concept.mdx` | .mdx | 3230 | 937/788 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.9 S5 |
| `content/chapters/C4.9/decision.mdx` | .mdx | 2930 | 846/673 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C4.9 S5 |
| `content/chapters/C4.9/evidence.mdx` | .mdx | 2991 | 863/704 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C4.9 S5 |
| `content/chapters/C4.9/formula.mdx` | .mdx | 3636 | 1073/899 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C4.9 S5 |
| `content/chapters/C4.9/guided-practice.mdx` | .mdx | 3059 | 867/726 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C4.9 S5 |
| `content/chapters/C4.9/independent-practice.mdx` | .mdx | 2973 | 879/679 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.9 S5 |
| `content/chapters/C4.9/mechanism.mdx` | .mdx | 3491 | 1015/849 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C4.9 S5 |
| `content/chapters/C4.9/pre-test.mdx` | .mdx | 3389 | 1022/834 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C4.9 S5 |
| `content/chapters/C4.9/worked-example.mdx` | .mdx | 3404 | 1019/803 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C4.9 S5 |
| `content/chapters/C5.1/case.mdx` | .mdx | 2996 | 872/705 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C5.1 S1 |
| `content/chapters/C5.1/concept.mdx` | .mdx | 3211 | 944/769 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.1 S1 |
| `content/chapters/C5.1/decision.mdx` | .mdx | 2915 | 851/661 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C5.1 S1 |
| `content/chapters/C5.1/evidence.mdx` | .mdx | 2967 | 865/689 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C5.1 S1 |
| `content/chapters/C5.1/formula.mdx` | .mdx | 3161 | 929/758 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.1 S1 |
| `content/chapters/C5.1/guided-practice.mdx` | .mdx | 3035 | 869/710 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C5.1 S1 |
| `content/chapters/C5.1/independent-practice.mdx` | .mdx | 2949 | 881/664 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.1 S1 |
| `content/chapters/C5.1/mechanism.mdx` | .mdx | 3416 | 1004/808 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.1 S1 |
| `content/chapters/C5.1/pre-test.mdx` | .mdx | 3370 | 1029/815 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C5.1 S1 |
| `content/chapters/C5.1/worked-example.mdx` | .mdx | 3372 | 1019/783 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C5.1 S1 |
| `content/chapters/C5.10/case.mdx` | .mdx | 3035 | 877/720 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C5.10 S6 |
| `content/chapters/C5.10/concept.mdx` | .mdx | 3253 | 946/794 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.10 S6 |
| `content/chapters/C5.10/decision.mdx` | .mdx | 2953 | 855/677 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C5.10 S6 |
| `content/chapters/C5.10/evidence.mdx` | .mdx | 3005 | 869/705 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C5.10 S6 |
| `content/chapters/C5.10/formula.mdx` | .mdx | 3650 | 1079/899 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C5.10 S6 |
| `content/chapters/C5.10/guided-practice.mdx` | .mdx | 3073 | 873/726 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C5.10 S6 |
| `content/chapters/C5.10/independent-practice.mdx` | .mdx | 2987 | 885/680 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.10 S6 |
| `content/chapters/C5.10/mechanism.mdx` | .mdx | 3453 | 1007/825 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.10 S6 |
| `content/chapters/C5.10/pre-test.mdx` | .mdx | 3412 | 1031/840 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C5.10 S6 |
| `content/chapters/C5.10/worked-example.mdx` | .mdx | 3409 | 1022/800 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C5.10 S6 |
| `content/chapters/C5.2/case.mdx` | .mdx | 2892 | 849/691 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C5.2 S2 |
| `content/chapters/C5.2/concept.mdx` | .mdx | 3053 | 899/743 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.2 S2 |
| `content/chapters/C5.2/decision.mdx` | .mdx | 2807 | 826/646 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C5.2 S2 |
| `content/chapters/C5.2/evidence.mdx` | .mdx | 2859 | 840/674 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C5.2 S2 |
| `content/chapters/C5.2/formula.mdx` | .mdx | 3501 | 1049/866 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C5.2 S2 |
| `content/chapters/C5.2/guided-practice.mdx` | .mdx | 2927 | 844/695 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C5.2 S2 |
| `content/chapters/C5.2/independent-practice.mdx` | .mdx | 2841 | 856/649 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.2 S2 |
| `content/chapters/C5.2/mechanism.mdx` | .mdx | 3304 | 977/792 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.2 S2 |
| `content/chapters/C5.2/pre-test.mdx` | .mdx | 3212 | 984/789 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C5.2 S2 |
| `content/chapters/C5.2/worked-example.mdx` | .mdx | 3260 | 992/767 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C5.2 S2 |
| `content/chapters/C5.3/case.mdx` | .mdx | 2868 | 845/689 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C5.3 S2 |
| `content/chapters/C5.3/concept.mdx` | .mdx | 3011 | 889/739 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.3 S2 |
| `content/chapters/C5.3/decision.mdx` | .mdx | 2774 | 819/642 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C5.3 S2 |
| `content/chapters/C5.3/evidence.mdx` | .mdx | 2826 | 833/670 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C5.3 S2 |
| `content/chapters/C5.3/formula.mdx` | .mdx | 3459 | 1039/860 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C5.3 S2 |
| `content/chapters/C5.3/guided-practice.mdx` | .mdx | 2894 | 837/691 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C5.3 S2 |
| `content/chapters/C5.3/independent-practice.mdx` | .mdx | 2808 | 849/645 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.3 S2 |
| `content/chapters/C5.3/mechanism.mdx` | .mdx | 3262 | 967/786 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.3 S2 |
| `content/chapters/C5.3/pre-test.mdx` | .mdx | 3170 | 974/785 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C5.3 S2 |
| `content/chapters/C5.3/worked-example.mdx` | .mdx | 3218 | 982/761 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C5.3 S2 |
| `content/chapters/C5.4/case.mdx` | .mdx | 2934 | 858/701 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C5.4 S3 |
| `content/chapters/C5.4/concept.mdx` | .mdx | 3084 | 906/751 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.4 S3 |
| `content/chapters/C5.4/decision.mdx` | .mdx | 2843 | 833/655 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C5.4 S3 |
| `content/chapters/C5.4/evidence.mdx` | .mdx | 2895 | 847/683 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C5.4 S3 |
| `content/chapters/C5.4/formula.mdx` | .mdx | 3085 | 913/752 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.4 S3 |
| `content/chapters/C5.4/guided-practice.mdx` | .mdx | 2963 | 851/704 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C5.4 S3 |
| `content/chapters/C5.4/independent-practice.mdx` | .mdx | 2877 | 863/658 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.4 S3 |
| `content/chapters/C5.4/mechanism.mdx` | .mdx | 3334 | 982/800 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.4 S3 |
| `content/chapters/C5.4/pre-test.mdx` | .mdx | 3243 | 991/797 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C5.4 S3 |
| `content/chapters/C5.4/worked-example.mdx` | .mdx | 3290 | 997/775 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C5.4 S3 |
| `content/chapters/C5.5/case.mdx` | .mdx | 2901 | 861/687 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C5.5 S3 |
| `content/chapters/C5.5/concept.mdx` | .mdx | 3062 | 923/734 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.5 S3 |
| `content/chapters/C5.5/decision.mdx` | .mdx | 2807 | 835/640 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C5.5 S3 |
| `content/chapters/C5.5/evidence.mdx` | .mdx | 2859 | 849/668 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C5.5 S3 |
| `content/chapters/C5.5/formula.mdx` | .mdx | 3041 | 913/733 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.5 S3 |
| `content/chapters/C5.5/guided-practice.mdx` | .mdx | 2927 | 853/689 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C5.5 S3 |
| `content/chapters/C5.5/independent-practice.mdx` | .mdx | 2841 | 865/643 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.5 S3 |
| `content/chapters/C5.5/mechanism.mdx` | .mdx | 3295 | 983/784 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.5 S3 |
| `content/chapters/C5.5/pre-test.mdx` | .mdx | 3221 | 1008/780 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C5.5 S3 |
| `content/chapters/C5.5/worked-example.mdx` | .mdx | 3251 | 998/759 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C5.5 S3 |
| `content/chapters/C5.6/case.mdx` | .mdx | 2979 | 867/710 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C5.6 S4 |
| `content/chapters/C5.6/concept.mdx` | .mdx | 3155 | 922/770 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.6 S4 |
| `content/chapters/C5.6/decision.mdx` | .mdx | 2894 | 844/666 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C5.6 S4 |
| `content/chapters/C5.6/evidence.mdx` | .mdx | 2946 | 858/694 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C5.6 S4 |
| `content/chapters/C5.6/formula.mdx` | .mdx | 3588 | 1067/887 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C5.6 S4 |
| `content/chapters/C5.6/guided-practice.mdx` | .mdx | 3014 | 862/715 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C5.6 S4 |
| `content/chapters/C5.6/independent-practice.mdx` | .mdx | 2928 | 874/669 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.6 S4 |
| `content/chapters/C5.6/mechanism.mdx` | .mdx | 3391 | 995/813 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.6 S4 |
| `content/chapters/C5.6/pre-test.mdx` | .mdx | 3314 | 1007/816 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C5.6 S4 |
| `content/chapters/C5.6/worked-example.mdx` | .mdx | 3347 | 1010/788 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C5.6 S4 |
| `content/chapters/C5.7/case.mdx` | .mdx | 2934 | 858/700 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C5.7 S4 |
| `content/chapters/C5.7/concept.mdx` | .mdx | 3083 | 904/750 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.7 S4 |
| `content/chapters/C5.7/decision.mdx` | .mdx | 2849 | 835/655 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C5.7 S4 |
| `content/chapters/C5.7/evidence.mdx` | .mdx | 2901 | 849/683 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C5.7 S4 |
| `content/chapters/C5.7/formula.mdx` | .mdx | 3543 | 1058/875 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C5.7 S4 |
| `content/chapters/C5.7/guided-practice.mdx` | .mdx | 2969 | 853/704 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C5.7 S4 |
| `content/chapters/C5.7/independent-practice.mdx` | .mdx | 2883 | 865/658 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.7 S4 |
| `content/chapters/C5.7/mechanism.mdx` | .mdx | 3346 | 986/801 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.7 S4 |
| `content/chapters/C5.7/pre-test.mdx` | .mdx | 3242 | 989/796 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C5.7 S4 |
| `content/chapters/C5.7/worked-example.mdx` | .mdx | 3302 | 1001/776 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C5.7 S4 |
| `content/chapters/C5.8/case.mdx` | .mdx | 2946 | 862/703 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C5.8 S5 |
| `content/chapters/C5.8/concept.mdx` | .mdx | 3098 | 909/753 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.8 S5 |
| `content/chapters/C5.8/decision.mdx` | .mdx | 2861 | 839/658 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C5.8 S5 |
| `content/chapters/C5.8/evidence.mdx` | .mdx | 2913 | 853/686 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C5.8 S5 |
| `content/chapters/C5.8/formula.mdx` | .mdx | 3127 | 929/756 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.8 S5 |
| `content/chapters/C5.8/guided-practice.mdx` | .mdx | 2981 | 857/707 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C5.8 S5 |
| `content/chapters/C5.8/independent-practice.mdx` | .mdx | 2895 | 869/661 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.8 S5 |
| `content/chapters/C5.8/mechanism.mdx` | .mdx | 3358 | 990/804 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.8 S5 |
| `content/chapters/C5.8/pre-test.mdx` | .mdx | 3257 | 994/799 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C5.8 S5 |
| `content/chapters/C5.8/worked-example.mdx` | .mdx | 3314 | 1005/779 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C5.8 S5 |
| `content/chapters/C5.9/case.mdx` | .mdx | 2910 | 854/698 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C5.9 S5 |
| `content/chapters/C5.9/concept.mdx` | .mdx | 3044 | 895/745 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.9 S5 |
| `content/chapters/C5.9/decision.mdx` | .mdx | 2819 | 829/652 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C5.9 S5 |
| `content/chapters/C5.9/evidence.mdx` | .mdx | 2871 | 843/680 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C5.9 S5 |
| `content/chapters/C5.9/formula.mdx` | .mdx | 3080 | 915/754 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.9 S5 |
| `content/chapters/C5.9/guided-practice.mdx` | .mdx | 2939 | 847/701 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C5.9 S5 |
| `content/chapters/C5.9/independent-practice.mdx` | .mdx | 2853 | 859/655 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.9 S5 |
| `content/chapters/C5.9/mechanism.mdx` | .mdx | 3310 | 978/797 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C5.9 S5 |
| `content/chapters/C5.9/pre-test.mdx` | .mdx | 3203 | 980/791 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C5.9 S5 |
| `content/chapters/C5.9/worked-example.mdx` | .mdx | 3266 | 993/772 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C5.9 S5 |
| `content/chapters/C6.1/case.mdx` | .mdx | 2934 | 848/698 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C6.1 S1 |
| `content/chapters/C6.1/concept.mdx` | .mdx | 3131 | 910/763 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.1 S1 |
| `content/chapters/C6.1/decision.mdx` | .mdx | 2849 | 825/654 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C6.1 S1 |
| `content/chapters/C6.1/evidence.mdx` | .mdx | 2898 | 838/681 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C6.1 S1 |
| `content/chapters/C6.1/formula.mdx` | .mdx | 3546 | 1049/877 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C6.1 S1 |
| `content/chapters/C6.1/guided-practice.mdx` | .mdx | 2975 | 845/706 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C6.1 S1 |
| `content/chapters/C6.1/independent-practice.mdx` | .mdx | 2880 | 854/656 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.1 S1 |
| `content/chapters/C6.1/mechanism.mdx` | .mdx | 3353 | 975/809 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.1 S1 |
| `content/chapters/C6.1/pre-test.mdx` | .mdx | 3284 | 993/807 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C6.1 S1 |
| `content/chapters/C6.1/worked-example.mdx` | .mdx | 3302 | 991/777 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C6.1 S1 |
| `content/chapters/C6.10/case.mdx` | .mdx | 2943 | 850/698 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C6.10 S6 |
| `content/chapters/C6.10/concept.mdx` | .mdx | 3140 | 914/764 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.10 S6 |
| `content/chapters/C6.10/decision.mdx` | .mdx | 2862 | 829/655 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C6.10 S6 |
| `content/chapters/C6.10/evidence.mdx` | .mdx | 2911 | 842/682 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C6.10 S6 |
| `content/chapters/C6.10/formula.mdx` | .mdx | 3563 | 1055/879 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C6.10 S6 |
| `content/chapters/C6.10/guided-practice.mdx` | .mdx | 2988 | 849/707 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C6.10 S6 |
| `content/chapters/C6.10/independent-practice.mdx` | .mdx | 2893 | 858/657 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.10 S6 |
| `content/chapters/C6.10/mechanism.mdx` | .mdx | 3370 | 981/811 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.10 S6 |
| `content/chapters/C6.10/pre-test.mdx` | .mdx | 3293 | 997/808 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C6.10 S6 |
| `content/chapters/C6.10/worked-example.mdx` | .mdx | 3319 | 997/779 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C6.10 S6 |
| `content/chapters/C6.2/case.mdx` | .mdx | 2898 | 840/690 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C6.2 S2 |
| `content/chapters/C6.2/concept.mdx` | .mdx | 3068 | 893/747 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.2 S2 |
| `content/chapters/C6.2/decision.mdx` | .mdx | 2816 | 818/647 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C6.2 S2 |
| `content/chapters/C6.2/evidence.mdx` | .mdx | 2865 | 831/674 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C6.2 S2 |
| `content/chapters/C6.2/formula.mdx` | .mdx | 3072 | 899/751 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.2 S2 |
| `content/chapters/C6.2/guided-practice.mdx` | .mdx | 2942 | 838/699 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C6.2 S2 |
| `content/chapters/C6.2/independent-practice.mdx` | .mdx | 2847 | 847/649 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.2 S2 |
| `content/chapters/C6.2/mechanism.mdx` | .mdx | 3323 | 969/803 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.2 S2 |
| `content/chapters/C6.2/pre-test.mdx` | .mdx | 3221 | 976/791 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C6.2 S2 |
| `content/chapters/C6.2/worked-example.mdx` | .mdx | 3272 | 985/771 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C6.2 S2 |
| `content/chapters/C6.3/case.mdx` | .mdx | 2904 | 841/690 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C6.3 S2 |
| `content/chapters/C6.3/concept.mdx` | .mdx | 3065 | 891/744 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.3 S2 |
| `content/chapters/C6.3/decision.mdx` | .mdx | 2828 | 821/648 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C6.3 S2 |
| `content/chapters/C6.3/evidence.mdx` | .mdx | 2877 | 834/675 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C6.3 S2 |
| `content/chapters/C6.3/formula.mdx` | .mdx | 3068 | 897/747 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.3 S2 |
| `content/chapters/C6.3/guided-practice.mdx` | .mdx | 2954 | 841/700 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C6.3 S2 |
| `content/chapters/C6.3/independent-practice.mdx` | .mdx | 2859 | 850/650 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.3 S2 |
| `content/chapters/C6.3/mechanism.mdx` | .mdx | 3341 | 974/805 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.3 S2 |
| `content/chapters/C6.3/pre-test.mdx` | .mdx | 3218 | 974/788 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C6.3 S2 |
| `content/chapters/C6.3/worked-example.mdx` | .mdx | 3290 | 990/773 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C6.3 S2 |
| `content/chapters/C6.4/case.mdx` | .mdx | 2865 | 833/681 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C6.4 S3 |
| `content/chapters/C6.4/concept.mdx` | .mdx | 3038 | 887/737 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.4 S3 |
| `content/chapters/C6.4/decision.mdx` | .mdx | 2783 | 811/637 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C6.4 S3 |
| `content/chapters/C6.4/evidence.mdx` | .mdx | 2832 | 824/664 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C6.4 S3 |
| `content/chapters/C6.4/formula.mdx` | .mdx | 3483 | 1036/860 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C6.4 S3 |
| `content/chapters/C6.4/guided-practice.mdx` | .mdx | 2909 | 831/689 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C6.4 S3 |
| `content/chapters/C6.4/independent-practice.mdx` | .mdx | 2814 | 840/639 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.4 S3 |
| `content/chapters/C6.4/mechanism.mdx` | .mdx | 3290 | 962/792 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.4 S3 |
| `content/chapters/C6.4/pre-test.mdx` | .mdx | 3191 | 970/781 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C6.4 S3 |
| `content/chapters/C6.4/worked-example.mdx` | .mdx | 3239 | 978/760 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C6.4 S3 |
| `content/chapters/C6.5/case.mdx` | .mdx | 2955 | 851/700 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C6.5 S3 |
| `content/chapters/C6.5/concept.mdx` | .mdx | 3146 | 911/763 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.5 S3 |
| `content/chapters/C6.5/decision.mdx` | .mdx | 2876 | 830/658 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C6.5 S3 |
| `content/chapters/C6.5/evidence.mdx` | .mdx | 2925 | 843/685 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C6.5 S3 |
| `content/chapters/C6.5/formula.mdx` | .mdx | 3140 | 914/765 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.5 S3 |
| `content/chapters/C6.5/guided-practice.mdx` | .mdx | 3002 | 850/710 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C6.5 S3 |
| `content/chapters/C6.5/independent-practice.mdx` | .mdx | 2907 | 859/660 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.5 S3 |
| `content/chapters/C6.5/mechanism.mdx` | .mdx | 3386 | 982/815 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.5 S3 |
| `content/chapters/C6.5/pre-test.mdx` | .mdx | 3299 | 994/807 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C6.5 S3 |
| `content/chapters/C6.5/worked-example.mdx` | .mdx | 3335 | 998/783 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C6.5 S3 |
| `content/chapters/C6.6/case.mdx` | .mdx | 2895 | 838/684 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C6.6 S4 |
| `content/chapters/C6.6/concept.mdx` | .mdx | 3065 | 891/735 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.6 S4 |
| `content/chapters/C6.6/decision.mdx` | .mdx | 2822 | 819/642 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C6.6 S4 |
| `content/chapters/C6.6/evidence.mdx` | .mdx | 2871 | 832/669 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C6.6 S4 |
| `content/chapters/C6.6/formula.mdx` | .mdx | 3531 | 1047/867 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C6.6 S4 |
| `content/chapters/C6.6/guided-practice.mdx` | .mdx | 2948 | 839/694 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C6.6 S4 |
| `content/chapters/C6.6/independent-practice.mdx` | .mdx | 2853 | 848/644 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.6 S4 |
| `content/chapters/C6.6/mechanism.mdx` | .mdx | 3338 | 973/799 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.6 S4 |
| `content/chapters/C6.6/pre-test.mdx` | .mdx | 3218 | 974/779 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C6.6 S4 |
| `content/chapters/C6.6/worked-example.mdx` | .mdx | 3287 | 989/767 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C6.6 S4 |
| `content/chapters/C6.7/case.mdx` | .mdx | 2946 | 849/698 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C6.7 S4 |
| `content/chapters/C6.7/concept.mdx` | .mdx | 3167 | 921/767 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.7 S4 |
| `content/chapters/C6.7/decision.mdx` | .mdx | 2873 | 830/657 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C6.7 S4 |
| `content/chapters/C6.7/evidence.mdx` | .mdx | 2922 | 843/684 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C6.7 S4 |
| `content/chapters/C6.7/formula.mdx` | .mdx | 3582 | 1058/883 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C6.7 S4 |
| `content/chapters/C6.7/guided-practice.mdx` | .mdx | 2999 | 850/709 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C6.7 S4 |
| `content/chapters/C6.7/independent-practice.mdx` | .mdx | 2904 | 859/659 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.7 S4 |
| `content/chapters/C6.7/mechanism.mdx` | .mdx | 3389 | 984/815 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.7 S4 |
| `content/chapters/C6.7/pre-test.mdx` | .mdx | 3320 | 1004/811 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C6.7 S4 |
| `content/chapters/C6.7/worked-example.mdx` | .mdx | 3338 | 1000/783 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C6.7 S4 |
| `content/chapters/C6.8/case.mdx` | .mdx | 2921 | 846/695 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C6.8 S5 |
| `content/chapters/C6.8/concept.mdx` | .mdx | 3103 | 905/756 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.8 S5 |
| `content/chapters/C6.8/decision.mdx` | .mdx | 2842 | 825/653 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C6.8 S5 |
| `content/chapters/C6.8/evidence.mdx` | .mdx | 2891 | 838/680 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C6.8 S5 |
| `content/chapters/C6.8/formula.mdx` | .mdx | 3100 | 909/757 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.8 S5 |
| `content/chapters/C6.8/guided-practice.mdx` | .mdx | 2968 | 845/705 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C6.8 S5 |
| `content/chapters/C6.8/independent-practice.mdx` | .mdx | 2873 | 854/655 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.8 S5 |
| `content/chapters/C6.8/mechanism.mdx` | .mdx | 3352 | 977/810 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.8 S5 |
| `content/chapters/C6.8/pre-test.mdx` | .mdx | 3256 | 988/800 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C6.8 S5 |
| `content/chapters/C6.8/worked-example.mdx` | .mdx | 3301 | 993/778 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C6.8 S5 |
| `content/chapters/C6.9/case.mdx` | .mdx | 2913 | 843/692 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C6.9 S5 |
| `content/chapters/C6.9/concept.mdx` | .mdx | 3104 | 903/755 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.9 S5 |
| `content/chapters/C6.9/decision.mdx` | .mdx | 2828 | 820/648 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C6.9 S5 |
| `content/chapters/C6.9/evidence.mdx` | .mdx | 2877 | 833/675 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C6.9 S5 |
| `content/chapters/C6.9/formula.mdx` | .mdx | 3525 | 1044/871 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C6.9 S5 |
| `content/chapters/C6.9/guided-practice.mdx` | .mdx | 2954 | 840/700 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C6.9 S5 |
| `content/chapters/C6.9/independent-practice.mdx` | .mdx | 2859 | 849/650 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.9 S5 |
| `content/chapters/C6.9/mechanism.mdx` | .mdx | 3332 | 970/803 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C6.9 S5 |
| `content/chapters/C6.9/pre-test.mdx` | .mdx | 3257 | 986/799 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C6.9 S5 |
| `content/chapters/C6.9/worked-example.mdx` | .mdx | 3281 | 986/771 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C6.9 S5 |
| `content/chapters/C7.1/case.mdx` | .mdx | 2973 | 859/711 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C7.1 S1 |
| `content/chapters/C7.1/concept.mdx` | .mdx | 3173 | 922/781 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.1 S1 |
| `content/chapters/C7.1/decision.mdx` | .mdx | 2894 | 838/668 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C7.1 S1 |
| `content/chapters/C7.1/evidence.mdx` | .mdx | 2940 | 850/695 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C7.1 S1 |
| `content/chapters/C7.1/formula.mdx` | .mdx | 3171 | 935/768 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.1 S1 |
| `content/chapters/C7.1/guided-practice.mdx` | .mdx | 3017 | 857/719 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C7.1 S1 |
| `content/chapters/C7.1/independent-practice.mdx` | .mdx | 2922 | 866/670 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.1 S1 |
| `content/chapters/C7.1/mechanism.mdx` | .mdx | 3503 | 1023/854 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.1 S1 |
| `content/chapters/C7.1/pre-test.mdx` | .mdx | 3344 | 1011/831 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C7.1 S1 |
| `content/chapters/C7.1/worked-example.mdx` | .mdx | 3344 | 1003/791 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C7.1 S1 |
| `content/chapters/C7.10/case.mdx` | .mdx | 2955 | 857/706 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C7.10 S6 |
| `content/chapters/C7.10/concept.mdx` | .mdx | 3152 | 921/772 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.10 S6 |
| `content/chapters/C7.10/decision.mdx` | .mdx | 2874 | 836/662 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C7.10 S6 |
| `content/chapters/C7.10/evidence.mdx` | .mdx | 2920 | 848/689 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C7.10 S6 |
| `content/chapters/C7.10/formula.mdx` | .mdx | 3569 | 1060/884 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C7.10 S6 |
| `content/chapters/C7.10/guided-practice.mdx` | .mdx | 2997 | 855/713 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C7.10 S6 |
| `content/chapters/C7.10/independent-practice.mdx` | .mdx | 2902 | 864/664 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.10 S6 |
| `content/chapters/C7.10/mechanism.mdx` | .mdx | 3466 | 1016/846 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.10 S6 |
| `content/chapters/C7.10/pre-test.mdx` | .mdx | 3326 | 1011/823 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C7.10 S6 |
| `content/chapters/C7.10/worked-example.mdx` | .mdx | 3322 | 1001/784 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C7.10 S6 |
| `content/chapters/C7.2/case.mdx` | .mdx | 2982 | 859/708 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C7.2 S2 |
| `content/chapters/C7.2/concept.mdx` | .mdx | 3185 | 923/774 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.2 S2 |
| `content/chapters/C7.2/decision.mdx` | .mdx | 2909 | 840/666 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C7.2 S2 |
| `content/chapters/C7.2/evidence.mdx` | .mdx | 2955 | 852/693 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C7.2 S2 |
| `content/chapters/C7.2/formula.mdx` | .mdx | 3173 | 926/769 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.2 S2 |
| `content/chapters/C7.2/guided-practice.mdx` | .mdx | 3032 | 859/717 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C7.2 S2 |
| `content/chapters/C7.2/independent-practice.mdx` | .mdx | 2937 | 868/668 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.2 S2 |
| `content/chapters/C7.2/mechanism.mdx` | .mdx | 3524 | 1027/853 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.2 S2 |
| `content/chapters/C7.2/pre-test.mdx` | .mdx | 3356 | 1012/824 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C7.2 S2 |
| `content/chapters/C7.2/worked-example.mdx` | .mdx | 3365 | 1007/790 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C7.2 S2 |
| `content/chapters/C7.3/case.mdx` | .mdx | 2937 | 852/702 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C7.3 S2 |
| `content/chapters/C7.3/concept.mdx` | .mdx | 3107 | 905/758 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.3 S2 |
| `content/chapters/C7.3/decision.mdx` | .mdx | 2861 | 832/659 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C7.3 S2 |
| `content/chapters/C7.3/evidence.mdx` | .mdx | 2907 | 844/686 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C7.3 S2 |
| `content/chapters/C7.3/formula.mdx` | .mdx | 3114 | 912/762 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.3 S2 |
| `content/chapters/C7.3/guided-practice.mdx` | .mdx | 2984 | 851/710 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C7.3 S2 |
| `content/chapters/C7.3/independent-practice.mdx` | .mdx | 2889 | 860/661 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.3 S2 |
| `content/chapters/C7.3/mechanism.mdx` | .mdx | 3473 | 1018/845 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.3 S2 |
| `content/chapters/C7.3/pre-test.mdx` | .mdx | 3278 | 994/808 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C7.3 S2 |
| `content/chapters/C7.3/worked-example.mdx` | .mdx | 3314 | 998/782 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C7.3 S2 |
| `content/chapters/C7.4/case.mdx` | .mdx | 2922 | 848/698 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C7.4 S3 |
| `content/chapters/C7.4/concept.mdx` | .mdx | 3050 | 887/740 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.4 S3 |
| `content/chapters/C7.4/decision.mdx` | .mdx | 2843 | 827/654 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C7.4 S3 |
| `content/chapters/C7.4/evidence.mdx` | .mdx | 2889 | 839/681 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C7.4 S3 |
| `content/chapters/C7.4/formula.mdx` | .mdx | 3087 | 904/754 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.4 S3 |
| `content/chapters/C7.4/guided-practice.mdx` | .mdx | 2966 | 846/705 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C7.4 S3 |
| `content/chapters/C7.4/independent-practice.mdx` | .mdx | 2871 | 855/656 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.4 S3 |
| `content/chapters/C7.4/mechanism.mdx` | .mdx | 3452 | 1012/839 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.4 S3 |
| `content/chapters/C7.4/pre-test.mdx` | .mdx | 3221 | 976/790 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C7.4 S3 |
| `content/chapters/C7.4/worked-example.mdx` | .mdx | 3293 | 992/776 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C7.4 S3 |
| `content/chapters/C7.5/case.mdx` | .mdx | 2928 | 850/702 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C7.5 S3 |
| `content/chapters/C7.5/concept.mdx` | .mdx | 3110 | 907/765 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.5 S3 |
| `content/chapters/C7.5/decision.mdx` | .mdx | 2846 | 828/658 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C7.5 S3 |
| `content/chapters/C7.5/evidence.mdx` | .mdx | 2892 | 840/685 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C7.5 S3 |
| `content/chapters/C7.5/formula.mdx` | .mdx | 3131 | 922/766 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.5 S3 |
| `content/chapters/C7.5/guided-practice.mdx` | .mdx | 2969 | 847/709 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C7.5 S3 |
| `content/chapters/C7.5/independent-practice.mdx` | .mdx | 2874 | 856/660 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.5 S3 |
| `content/chapters/C7.5/mechanism.mdx` | .mdx | 3485 | 1035/848 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.5 S3 |
| `content/chapters/C7.5/pre-test.mdx` | .mdx | 3281 | 996/815 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C7.5 S3 |
| `content/chapters/C7.5/worked-example.mdx` | .mdx | 3293 | 992/780 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C7.5 S3 |
| `content/chapters/C7.6/case.mdx` | .mdx | 3020 | 903/708 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C7.6 S4 |
| `content/chapters/C7.6/concept.mdx` | .mdx | 3220 | 984/767 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.6 S4 |
| `content/chapters/C7.6/decision.mdx` | .mdx | 2944 | 883/666 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C7.6 S4 |
| `content/chapters/C7.6/evidence.mdx` | .mdx | 2990 | 895/693 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C7.6 S4 |
| `content/chapters/C7.6/formula.mdx` | .mdx | 3644 | 1108/890 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C7.6 S4 |
| `content/chapters/C7.6/guided-practice.mdx` | .mdx | 3067 | 902/717 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C7.6 S4 |
| `content/chapters/C7.6/independent-practice.mdx` | .mdx | 2972 | 911/668 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.6 S4 |
| `content/chapters/C7.6/mechanism.mdx` | .mdx | 3558 | 1083/854 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.6 S4 |
| `content/chapters/C7.6/pre-test.mdx` | .mdx | 3413 | 1085/822 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C7.6 S4 |
| `content/chapters/C7.6/worked-example.mdx` | .mdx | 3397 | 1049/790 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C7.6 S4 |
| `content/chapters/C7.7/case.mdx` | .mdx | 2988 | 865/716 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C7.7 S4 |
| `content/chapters/C7.7/concept.mdx` | .mdx | 3233 | 943/798 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.7 S4 |
| `content/chapters/C7.7/decision.mdx` | .mdx | 2912 | 845/674 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C7.7 S4 |
| `content/chapters/C7.7/evidence.mdx` | .mdx | 2958 | 857/701 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C7.7 S4 |
| `content/chapters/C7.7/formula.mdx` | .mdx | 3612 | 1070/898 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C7.7 S4 |
| `content/chapters/C7.7/guided-practice.mdx` | .mdx | 3035 | 864/725 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C7.7 S4 |
| `content/chapters/C7.7/independent-practice.mdx` | .mdx | 2940 | 873/676 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.7 S4 |
| `content/chapters/C7.7/mechanism.mdx` | .mdx | 3532 | 1039/866 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.7 S4 |
| `content/chapters/C7.7/pre-test.mdx` | .mdx | 3428 | 1040/856 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C7.7 S4 |
| `content/chapters/C7.7/worked-example.mdx` | .mdx | 3365 | 1011/798 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C7.7 S4 |
| `content/chapters/C7.8/case.mdx` | .mdx | 2931 | 851/701 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C7.8 S5 |
| `content/chapters/C7.8/concept.mdx` | .mdx | 3110 | 907/761 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.8 S5 |
| `content/chapters/C7.8/decision.mdx` | .mdx | 2855 | 831/658 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C7.8 S5 |
| `content/chapters/C7.8/evidence.mdx` | .mdx | 2901 | 843/685 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C7.8 S5 |
| `content/chapters/C7.8/formula.mdx` | .mdx | 3122 | 916/766 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.8 S5 |
| `content/chapters/C7.8/guided-practice.mdx` | .mdx | 2978 | 850/709 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C7.8 S5 |
| `content/chapters/C7.8/independent-practice.mdx` | .mdx | 2883 | 859/660 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.8 S5 |
| `content/chapters/C7.8/mechanism.mdx` | .mdx | 3416 | 1004/830 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.8 S5 |
| `content/chapters/C7.8/pre-test.mdx` | .mdx | 3281 | 996/811 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C7.8 S5 |
| `content/chapters/C7.8/worked-example.mdx` | .mdx | 3308 | 997/781 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C7.8 S5 |
| `content/chapters/C7.9/case.mdx` | .mdx | 2970 | 858/708 | 3 | **P1** | 只给通用案例框架，未使用本章 3 个公开事件；C7.9 S5 |
| `content/chapters/C7.9/concept.mdx` | .mdx | 3158 | 917/771 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.9 S5 |
| `content/chapters/C7.9/decision.mdx` | .mdx | 2891 | 837/665 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C7.9 S5 |
| `content/chapters/C7.9/evidence.mdx` | .mdx | 2937 | 849/692 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C7.9 S5 |
| `content/chapters/C7.9/formula.mdx` | .mdx | 3588 | 1061/888 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C7.9 S5 |
| `content/chapters/C7.9/guided-practice.mdx` | .mdx | 3014 | 856/716 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C7.9 S5 |
| `content/chapters/C7.9/independent-practice.mdx` | .mdx | 2919 | 865/667 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.9 S5 |
| `content/chapters/C7.9/mechanism.mdx` | .mdx | 3515 | 1031/858 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C7.9 S5 |
| `content/chapters/C7.9/pre-test.mdx` | .mdx | 3332 | 1007/822 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C7.9 S5 |
| `content/chapters/C7.9/worked-example.mdx` | .mdx | 3341 | 1002/788 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C7.9 S5 |
| `content/chapters/C8.1/case.mdx` | .mdx | 2900 | 853/685 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C8.1 S2 |
| `content/chapters/C8.1/concept.mdx` | .mdx | 3074 | 918/736 | 6 | **P1** | 声称讲清 GDP 包含/不包含什么，正文没有列出任何具体项目；C8.1 S2 |
| `content/chapters/C8.1/decision.mdx` | .mdx | 2821 | 834/641 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C8.1 S2 |
| `content/chapters/C8.1/evidence.mdx` | .mdx | 2864 | 845/666 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C8.1 S2 |
| `content/chapters/C8.1/formula.mdx` | .mdx | 3089 | 940/734 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.1 S2 |
| `content/chapters/C8.1/guided-practice.mdx` | .mdx | 2941 | 858/686 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C8.1 S2 |
| `content/chapters/C8.1/independent-practice.mdx` | .mdx | 2846 | 861/641 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.1 S2 |
| `content/chapters/C8.1/mechanism.mdx` | .mdx | 3358 | 997/803 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.1 S2 |
| `content/chapters/C8.1/pre-test.mdx` | .mdx | 3245 | 1007/786 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C8.1 S2 |
| `content/chapters/C8.1/worked-example.mdx` | .mdx | 3262 | 1004/753 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C8.1 S2 |
| `content/chapters/C8.10/case.mdx` | .mdx | 2951 | 853/701 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C8.10 S6 |
| `content/chapters/C8.10/concept.mdx` | .mdx | 3121 | 906/757 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.10 S6 |
| `content/chapters/C8.10/decision.mdx` | .mdx | 2869 | 831/658 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C8.10 S6 |
| `content/chapters/C8.10/evidence.mdx` | .mdx | 2912 | 842/683 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C8.10 S6 |
| `content/chapters/C8.10/formula.mdx` | .mdx | 3557 | 1058/873 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C8.10 S6 |
| `content/chapters/C8.10/guided-practice.mdx` | .mdx | 2989 | 855/703 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C8.10 S6 |
| `content/chapters/C8.10/independent-practice.mdx` | .mdx | 2894 | 858/658 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.10 S6 |
| `content/chapters/C8.10/mechanism.mdx` | .mdx | 3403 | 991/821 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.10 S6 |
| `content/chapters/C8.10/pre-test.mdx` | .mdx | 3292 | 995/807 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C8.10 S6 |
| `content/chapters/C8.10/worked-example.mdx` | .mdx | 3307 | 998/771 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C8.10 S6 |
| `content/chapters/C8.2/case.mdx` | .mdx | 2891 | 855/680 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C8.2 S2 |
| `content/chapters/C8.2/concept.mdx` | .mdx | 3032 | 911/719 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.2 S2 |
| `content/chapters/C8.2/decision.mdx` | .mdx | 2812 | 836/636 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C8.2 S2 |
| `content/chapters/C8.2/evidence.mdx` | .mdx | 2855 | 847/661 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C8.2 S2 |
| `content/chapters/C8.2/formula.mdx` | .mdx | 3071 | 941/725 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.2 S2 |
| `content/chapters/C8.2/guided-practice.mdx` | .mdx | 2932 | 860/681 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C8.2 S2 |
| `content/chapters/C8.2/independent-practice.mdx` | .mdx | 2837 | 863/636 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.2 S2 |
| `content/chapters/C8.2/mechanism.mdx` | .mdx | 3349 | 999/798 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.2 S2 |
| `content/chapters/C8.2/pre-test.mdx` | .mdx | 3203 | 1000/769 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C8.2 S2 |
| `content/chapters/C8.2/worked-example.mdx` | .mdx | 3253 | 1006/748 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C8.2 S2 |
| `content/chapters/C8.3/case.mdx` | .mdx | 2994 | 859/706 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C8.3 S3 |
| `content/chapters/C8.3/concept.mdx` | .mdx | 3242 | 938/786 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.3 S3 |
| `content/chapters/C8.3/decision.mdx` | .mdx | 2927 | 842/667 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C8.3 S3 |
| `content/chapters/C8.3/evidence.mdx` | .mdx | 2970 | 853/692 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C8.3 S3 |
| `content/chapters/C8.3/formula.mdx` | .mdx | 3173 | 925/762 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.3 S3 |
| `content/chapters/C8.3/guided-practice.mdx` | .mdx | 3047 | 866/712 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C8.3 S3 |
| `content/chapters/C8.3/independent-practice.mdx` | .mdx | 2952 | 869/667 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.3 S3 |
| `content/chapters/C8.3/mechanism.mdx` | .mdx | 3476 | 1007/834 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.3 S3 |
| `content/chapters/C8.3/pre-test.mdx` | .mdx | 3413 | 1027/836 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C8.3 S3 |
| `content/chapters/C8.3/worked-example.mdx` | .mdx | 3380 | 1014/784 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C8.3 S3 |
| `content/chapters/C8.4/case.mdx` | .mdx | 2967 | 856/705 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C8.4 S3 |
| `content/chapters/C8.4/concept.mdx` | .mdx | 3214 | 938/784 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.4 S3 |
| `content/chapters/C8.4/decision.mdx` | .mdx | 2894 | 837/665 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C8.4 S3 |
| `content/chapters/C8.4/evidence.mdx` | .mdx | 2937 | 848/690 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C8.4 S3 |
| `content/chapters/C8.4/formula.mdx` | .mdx | 3150 | 926/764 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.4 S3 |
| `content/chapters/C8.4/guided-practice.mdx` | .mdx | 3014 | 861/710 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C8.4 S3 |
| `content/chapters/C8.4/independent-practice.mdx` | .mdx | 2919 | 864/665 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.4 S3 |
| `content/chapters/C8.4/mechanism.mdx` | .mdx | 3437 | 1000/831 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.4 S3 |
| `content/chapters/C8.4/pre-test.mdx` | .mdx | 3385 | 1027/834 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C8.4 S3 |
| `content/chapters/C8.4/worked-example.mdx` | .mdx | 3341 | 1007/781 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C8.4 S3 |
| `content/chapters/C8.5/case.mdx` | .mdx | 2949 | 851/697 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C8.5 S4 |
| `content/chapters/C8.5/concept.mdx` | .mdx | 3146 | 913/760 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.5 S4 |
| `content/chapters/C8.5/decision.mdx` | .mdx | 2879 | 833/657 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C8.5 S4 |
| `content/chapters/C8.5/evidence.mdx` | .mdx | 2922 | 844/682 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C8.5 S4 |
| `content/chapters/C8.5/formula.mdx` | .mdx | 3150 | 927/760 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.5 S4 |
| `content/chapters/C8.5/guided-practice.mdx` | .mdx | 2999 | 857/702 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C8.5 S4 |
| `content/chapters/C8.5/independent-practice.mdx` | .mdx | 2904 | 860/657 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.5 S4 |
| `content/chapters/C8.5/mechanism.mdx` | .mdx | 3425 | 997/823 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.5 S4 |
| `content/chapters/C8.5/pre-test.mdx` | .mdx | 3317 | 1002/810 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C8.5 S4 |
| `content/chapters/C8.5/worked-example.mdx` | .mdx | 3329 | 1004/773 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C8.5 S4 |
| `content/chapters/C8.6/case.mdx` | .mdx | 2907 | 844/691 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C8.6 S4 |
| `content/chapters/C8.6/concept.mdx` | .mdx | 3038 | 884/733 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.6 S4 |
| `content/chapters/C8.6/decision.mdx` | .mdx | 2831 | 824/649 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C8.6 S4 |
| `content/chapters/C8.6/evidence.mdx` | .mdx | 2874 | 835/674 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C8.6 S4 |
| `content/chapters/C8.6/formula.mdx` | .mdx | 3053 | 902/736 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.6 S4 |
| `content/chapters/C8.6/guided-practice.mdx` | .mdx | 2951 | 848/694 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C8.6 S4 |
| `content/chapters/C8.6/independent-practice.mdx` | .mdx | 2856 | 851/649 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.6 S4 |
| `content/chapters/C8.6/mechanism.mdx` | .mdx | 3371 | 986/813 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.6 S4 |
| `content/chapters/C8.6/pre-test.mdx` | .mdx | 3209 | 973/783 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C8.6 S4 |
| `content/chapters/C8.6/worked-example.mdx` | .mdx | 3275 | 993/763 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C8.6 S4 |
| `content/chapters/C8.7/case.mdx` | .mdx | 2934 | 848/695 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C8.7 S5 |
| `content/chapters/C8.7/concept.mdx` | .mdx | 3131 | 910/756 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.7 S5 |
| `content/chapters/C8.7/decision.mdx` | .mdx | 2861 | 829/654 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C8.7 S5 |
| `content/chapters/C8.7/evidence.mdx` | .mdx | 2904 | 840/679 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C8.7 S5 |
| `content/chapters/C8.7/formula.mdx` | .mdx | 3558 | 1059/871 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C8.7 S5 |
| `content/chapters/C8.7/guided-practice.mdx` | .mdx | 2981 | 853/699 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C8.7 S5 |
| `content/chapters/C8.7/independent-practice.mdx` | .mdx | 2886 | 856/654 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.7 S5 |
| `content/chapters/C8.7/mechanism.mdx` | .mdx | 3404 | 992/819 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.7 S5 |
| `content/chapters/C8.7/pre-test.mdx` | .mdx | 3302 | 999/806 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C8.7 S5 |
| `content/chapters/C8.7/worked-example.mdx` | .mdx | 3308 | 999/769 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C8.7 S5 |
| `content/chapters/C8.8/case.mdx` | .mdx | 2892 | 842/690 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C8.8 S5 |
| `content/chapters/C8.8/concept.mdx` | .mdx | 3056 | 893/744 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.8 S5 |
| `content/chapters/C8.8/decision.mdx` | .mdx | 2807 | 819/646 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C8.8 S5 |
| `content/chapters/C8.8/evidence.mdx` | .mdx | 2850 | 830/671 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C8.8 S5 |
| `content/chapters/C8.8/formula.mdx` | .mdx | 3492 | 1045/860 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C8.8 S5 |
| `content/chapters/C8.8/guided-practice.mdx` | .mdx | 2927 | 843/691 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C8.8 S5 |
| `content/chapters/C8.8/independent-practice.mdx` | .mdx | 2832 | 846/646 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.8 S5 |
| `content/chapters/C8.8/mechanism.mdx` | .mdx | 3338 | 978/808 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.8 S5 |
| `content/chapters/C8.8/pre-test.mdx` | .mdx | 3227 | 982/794 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C8.8 S5 |
| `content/chapters/C8.8/worked-example.mdx` | .mdx | 3242 | 985/758 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C8.8 S5 |
| `content/chapters/C8.9/case.mdx` | .mdx | 2917 | 864/686 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C8.9 S6 |
| `content/chapters/C8.9/concept.mdx` | .mdx | 3099 | 939/734 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.9 S6 |
| `content/chapters/C8.9/decision.mdx` | .mdx | 2839 | 848/642 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C8.9 S6 |
| `content/chapters/C8.9/evidence.mdx` | .mdx | 2882 | 859/667 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C8.9 S6 |
| `content/chapters/C8.9/formula.mdx` | .mdx | 3531 | 1081/856 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C8.9 S6 |
| `content/chapters/C8.9/guided-practice.mdx` | .mdx | 2959 | 872/687 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C8.9 S6 |
| `content/chapters/C8.9/independent-practice.mdx` | .mdx | 2864 | 875/642 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.9 S6 |
| `content/chapters/C8.9/mechanism.mdx` | .mdx | 3377 | 1014/804 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C8.9 S6 |
| `content/chapters/C8.9/pre-test.mdx` | .mdx | 3270 | 1028/784 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C8.9 S6 |
| `content/chapters/C8.9/worked-example.mdx` | .mdx | 3281 | 1021/754 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C8.9 S6 |
| `content/chapters/C9.1/case.mdx` | .mdx | 2919 | 846/699 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C9.1 S3 |
| `content/chapters/C9.1/concept.mdx` | .mdx | 3064 | 896/743 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.1 S3 |
| `content/chapters/C9.1/decision.mdx` | .mdx | 2828 | 821/652 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C9.1 S3 |
| `content/chapters/C9.1/evidence.mdx` | .mdx | 2886 | 837/683 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C9.1 S3 |
| `content/chapters/C9.1/formula.mdx` | .mdx | 3095 | 909/758 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.1 S3 |
| `content/chapters/C9.1/guided-practice.mdx` | .mdx | 2948 | 839/703 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C9.1 S3 |
| `content/chapters/C9.1/independent-practice.mdx` | .mdx | 2868 | 853/658 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.1 S3 |
| `content/chapters/C9.1/mechanism.mdx` | .mdx | 3281 | 954/790 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.1 S3 |
| `content/chapters/C9.1/pre-test.mdx` | .mdx | 3235 | 985/793 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C9.1 S3 |
| `content/chapters/C9.1/worked-example.mdx` | .mdx | 3287 | 989/779 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C9.1 S3 |
| `content/chapters/C9.10/case.mdx` | .mdx | 2948 | 851/701 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C9.10 S6 |
| `content/chapters/C9.10/concept.mdx` | .mdx | 3151 | 915/764 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.10 S6 |
| `content/chapters/C9.10/decision.mdx` | .mdx | 2851 | 824/652 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C9.10 S6 |
| `content/chapters/C9.10/evidence.mdx` | .mdx | 2909 | 840/683 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C9.10 S6 |
| `content/chapters/C9.10/formula.mdx` | .mdx | 3539 | 1045/873 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C9.10 S6 |
| `content/chapters/C9.10/guided-practice.mdx` | .mdx | 2971 | 842/703 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C9.10 S6 |
| `content/chapters/C9.10/independent-practice.mdx` | .mdx | 2891 | 856/658 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.10 S6 |
| `content/chapters/C9.10/mechanism.mdx` | .mdx | 3298 | 955/788 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.10 S6 |
| `content/chapters/C9.10/pre-test.mdx` | .mdx | 3322 | 1004/814 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C9.10 S6 |
| `content/chapters/C9.10/worked-example.mdx` | .mdx | 3304 | 990/777 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C9.10 S6 |
| `content/chapters/C9.2/case.mdx` | .mdx | 2925 | 847/698 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C9.2 S3 |
| `content/chapters/C9.2/concept.mdx` | .mdx | 3113 | 906/760 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.2 S3 |
| `content/chapters/C9.2/decision.mdx` | .mdx | 2834 | 822/651 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C9.2 S3 |
| `content/chapters/C9.2/evidence.mdx` | .mdx | 2892 | 838/682 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C9.2 S3 |
| `content/chapters/C9.2/formula.mdx` | .mdx | 3528 | 1045/874 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C9.2 S3 |
| `content/chapters/C9.2/guided-practice.mdx` | .mdx | 2954 | 840/702 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C9.2 S3 |
| `content/chapters/C9.2/independent-practice.mdx` | .mdx | 2874 | 854/657 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.2 S3 |
| `content/chapters/C9.2/mechanism.mdx` | .mdx | 3287 | 955/789 | 5 | **P1** | 同样复用交易系统五步；章节主题不是交易系统，机制表与主题错配；C9.2 S3 |
| `content/chapters/C9.2/pre-test.mdx` | .mdx | 3284 | 995/810 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C9.2 S3 |
| `content/chapters/C9.2/worked-example.mdx` | .mdx | 3293 | 990/778 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C9.2 S3 |
| `content/chapters/C9.3/case.mdx` | .mdx | 3072 | 876/725 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C9.3 S4 |
| `content/chapters/C9.3/concept.mdx` | .mdx | 3296 | 947/799 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.3 S4 |
| `content/chapters/C9.3/decision.mdx` | .mdx | 2978 | 850/677 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C9.3 S4 |
| `content/chapters/C9.3/evidence.mdx` | .mdx | 3036 | 866/708 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C9.3 S4 |
| `content/chapters/C9.3/formula.mdx` | .mdx | 3235 | 937/777 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.3 S4 |
| `content/chapters/C9.3/guided-practice.mdx` | .mdx | 3098 | 868/728 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C9.3 S4 |
| `content/chapters/C9.3/independent-practice.mdx` | .mdx | 3018 | 882/683 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.3 S4 |
| `content/chapters/C9.3/mechanism.mdx` | .mdx | 3428 | 982/814 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.3 S4 |
| `content/chapters/C9.3/pre-test.mdx` | .mdx | 3467 | 1036/849 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C9.3 S4 |
| `content/chapters/C9.3/worked-example.mdx` | .mdx | 3434 | 1017/803 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C9.3 S4 |
| `content/chapters/C9.4/case.mdx` | .mdx | 2910 | 845/696 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C9.4 S4 |
| `content/chapters/C9.4/concept.mdx` | .mdx | 3083 | 899/752 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.4 S4 |
| `content/chapters/C9.4/decision.mdx` | .mdx | 2819 | 820/648 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C9.4 S4 |
| `content/chapters/C9.4/evidence.mdx` | .mdx | 2877 | 836/679 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C9.4 S4 |
| `content/chapters/C9.4/formula.mdx` | .mdx | 3085 | 910/748 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.4 S4 |
| `content/chapters/C9.4/guided-practice.mdx` | .mdx | 2939 | 838/699 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C9.4 S4 |
| `content/chapters/C9.4/independent-practice.mdx` | .mdx | 2859 | 852/654 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.4 S4 |
| `content/chapters/C9.4/mechanism.mdx` | .mdx | 3272 | 953/785 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.4 S4 |
| `content/chapters/C9.4/pre-test.mdx` | .mdx | 3254 | 988/802 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C9.4 S4 |
| `content/chapters/C9.4/worked-example.mdx` | .mdx | 3278 | 988/774 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C9.4 S4 |
| `content/chapters/C9.5/case.mdx` | .mdx | 2958 | 852/701 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C9.5 S5 |
| `content/chapters/C9.5/concept.mdx` | .mdx | 3143 | 910/760 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.5 S5 |
| `content/chapters/C9.5/decision.mdx` | .mdx | 2873 | 829/655 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C9.5 S5 |
| `content/chapters/C9.5/evidence.mdx` | .mdx | 2931 | 845/686 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C9.5 S5 |
| `content/chapters/C9.5/formula.mdx` | .mdx | 3143 | 915/762 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.5 S5 |
| `content/chapters/C9.5/guided-practice.mdx` | .mdx | 2993 | 847/706 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C9.5 S5 |
| `content/chapters/C9.5/independent-practice.mdx` | .mdx | 2913 | 861/661 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.5 S5 |
| `content/chapters/C9.5/mechanism.mdx` | .mdx | 3332 | 964/794 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.5 S5 |
| `content/chapters/C9.5/pre-test.mdx` | .mdx | 3314 | 999/810 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C9.5 S5 |
| `content/chapters/C9.5/worked-example.mdx` | .mdx | 3338 | 999/783 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C9.5 S5 |
| `content/chapters/C9.6/case.mdx` | .mdx | 2917 | 855/690 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C9.6 S5 |
| `content/chapters/C9.6/concept.mdx` | .mdx | 3111 | 926/746 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.6 S5 |
| `content/chapters/C9.6/decision.mdx` | .mdx | 2824 | 832/640 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C9.6 S5 |
| `content/chapters/C9.6/evidence.mdx` | .mdx | 2882 | 848/671 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C9.6 S5 |
| `content/chapters/C9.6/formula.mdx` | .mdx | 3088 | 916/744 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.6 S5 |
| `content/chapters/C9.6/guided-practice.mdx` | .mdx | 2944 | 850/691 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C9.6 S5 |
| `content/chapters/C9.6/independent-practice.mdx` | .mdx | 2864 | 864/646 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.6 S5 |
| `content/chapters/C9.6/mechanism.mdx` | .mdx | 3275 | 967/775 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.6 S5 |
| `content/chapters/C9.6/pre-test.mdx` | .mdx | 3282 | 1015/796 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C9.6 S5 |
| `content/chapters/C9.6/worked-example.mdx` | .mdx | 3281 | 1002/764 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C9.6 S5 |
| `content/chapters/C9.7/case.mdx` | .mdx | 2889 | 840/691 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C9.7 S6 |
| `content/chapters/C9.7/concept.mdx` | .mdx | 3065 | 895/749 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.7 S6 |
| `content/chapters/C9.7/decision.mdx` | .mdx | 2801 | 816/644 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C9.7 S6 |
| `content/chapters/C9.7/evidence.mdx` | .mdx | 2859 | 832/675 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C9.7 S6 |
| `content/chapters/C9.7/formula.mdx` | .mdx | 3063 | 901/746 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.7 S6 |
| `content/chapters/C9.7/guided-practice.mdx` | .mdx | 2921 | 834/695 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C9.7 S6 |
| `content/chapters/C9.7/independent-practice.mdx` | .mdx | 2841 | 848/650 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.7 S6 |
| `content/chapters/C9.7/mechanism.mdx` | .mdx | 3257 | 950/782 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.7 S6 |
| `content/chapters/C9.7/pre-test.mdx` | .mdx | 3236 | 984/799 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C9.7 S6 |
| `content/chapters/C9.7/worked-example.mdx` | .mdx | 3263 | 985/771 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C9.7 S6 |
| `content/chapters/C9.8/case.mdx` | .mdx | 2943 | 854/701 | 3 | **P1** | 只给通用案例框架，未使用本章 3 个公开事件；C9.8 S6 |
| `content/chapters/C9.8/concept.mdx` | .mdx | 3179 | 931/779 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.8 S6 |
| `content/chapters/C9.8/decision.mdx` | .mdx | 2855 | 830/655 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C9.8 S6 |
| `content/chapters/C9.8/evidence.mdx` | .mdx | 2913 | 846/686 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C9.8 S6 |
| `content/chapters/C9.8/formula.mdx` | .mdx | 3113 | 916/756 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.8 S6 |
| `content/chapters/C9.8/guided-practice.mdx` | .mdx | 2975 | 848/706 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C9.8 S6 |
| `content/chapters/C9.8/independent-practice.mdx` | .mdx | 2895 | 862/661 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.8 S6 |
| `content/chapters/C9.8/mechanism.mdx` | .mdx | 3311 | 964/794 | 5 | **P0** | 机制链写成交易系统五步（假设→信号→风险→执行→复盘），与“压力测试与尾部风险”无关；C9 全 10 章无 chapterFlow，回退到学院交易模板；C9.8 S6 |
| `content/chapters/C9.8/pre-test.mdx` | .mdx | 3350 | 1020/829 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C9.8 S6 |
| `content/chapters/C9.8/worked-example.mdx` | .mdx | 3317 | 999/783 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C9.8 S6 |
| `content/chapters/C9.9/case.mdx` | .mdx | 2964 | 854/703 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用案例框架；C9.9 S6 |
| `content/chapters/C9.9/concept.mdx` | .mdx | 3173 | 920/768 | 6 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.9 S6 |
| `content/chapters/C9.9/decision.mdx` | .mdx | 2879 | 831/657 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、通用决策清单；C9.9 S6 |
| `content/chapters/C9.9/evidence.mdx` | .mdx | 2937 | 847/688 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定下一章、固定开头、固定主概念、固定提醒、章末固定文案、通用证据包；C9.9 S6 |
| `content/chapters/C9.9/formula.mdx` | .mdx | 3579 | 1056/881 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、本章无公式；C9.9 S6 |
| `content/chapters/C9.9/guided-practice.mdx` | .mdx | 2999 | 849/708 | 4 | **P1** | 模板级矛盾：重复H2、固定下一节、固定开头、固定主概念、固定提醒、无公式章仍要求套公式；C9.9 S6 |
| `content/chapters/C9.9/independent-practice.mdx` | .mdx | 2919 | 863/663 | 3 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.9 S6 |
| `content/chapters/C9.9/mechanism.mdx` | .mdx | 3338 | 966/796 | 5 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒；C9.9 S6 |
| `content/chapters/C9.9/pre-test.mdx` | .mdx | 3344 | 1009/818 | 4 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、固定前测脚本；C9.9 S6 |
| `content/chapters/C9.9/worked-example.mdx` | .mdx | 3344 | 1001/785 | 2 | **P2** | 模板体，可读但非逐节知识；重复H2、固定下一节、固定开头、固定主概念、固定提醒、全章同一组算例；C9.9 S6 |
| `content/knowledge-audit.json` | .json | 271 | 0/0 | 0 | **P2** | 仅 6 项模板一致性检查，issueCount 0 不能证明事实正确；被 .gitignore 忽略 |
| `content/manifest.json` | .json | 209 | 0/0 | 0 | **P2** | note 仍写“案例、数据和题目会继续按章补充”，未完成语义；generatedAt 随生成变化 |
| `data/catalog/glossary-meta.json` | .json | 4561 | 0/0 | 0 | **P2** | counts 仍是旧站 52 章/335 节；cats 9 个旧分类；core 56；页面未直接用 counts 但属陈旧数据 |
| `data/catalog/practice.json` | .json | 973510 | 0/0 | 0 | **P1** | 100 实验室 100/100 deliverable 含多项；hardPart 仅 30 个；300 案例 question 仅 6 个唯一值；285 教学情景共用一句；15 公开事件对应 13 个不同事件；70 个实验室使用学院模板 |
| `data/catalog/quiz.json` | .json | 1207511 | 0/0 | 0 | **P1** | 1,103 题；670 章节题来自 52 个旧章组；30 个旧章号多重映射，first-wins 后仅 36/100 章有题；q-0 复制错误“一手”；章节题 categoryName 被改为阶段名；sectionId 旧格式；source 只到章页 |
| `data/catalog/section-content.json` | .json | 3431058 | 0/0 | 0 | **P2** | 1,000 节 HTML 聚合 3.43 MB；被 lib/content.ts 第 1 行死导入；构建负担 |
| `data/catalog/structure.json` | .json | 14640 | 0/0 | 0 | **P2** | 旧站结构：base /stock/、site learnzwk.github.io、counts 52 章/335 节；与当前 100 章/1,000 节不符，死数据 |
| `data/catalog/study-knowledge.json` | .json | 491546 | 0/0 | 0 | **P2** | 旧站 335 节知识数据，含旧节 id chapter/01/1-1、旧路径 /stock/chapter/...、旧“一手”错误定义；死数据 |
| `data/catalog/study-manifest.json` | .json | 109683 | 0/0 | 0 | **P2** | 旧站 52 章/335 节清单；死数据 |
| `data/catalog/terms.json` | .json | 143362 | 0/0 | 0 | **P0** | 433 条；cat 大面积错位（资产负债率/权益乘数/股权激励→derivatives，毛利率/净利率/北向资金→macro，ROE/分红率→capital，市盈率TTM/动量/低波→rules，Black-Litterman/算法交易/Maker/操纵市场/交割单→technical，维持担保比例/MLOps→fundamental，资本开支/安全边际/拨备覆盖率→general）；同义重复 5 组；GDP/逆回购/公募基金定义错；#0 与 #416 冲突 |
| `data/redirects.json` | .json | 51508 | 0/0 | 0 | **P3** | 399 条 source 唯一、44 个 destination；旧节链接统一 301 到章页，不保留节级目标；next.config 扩成带/不带斜杠 |
| `lib/atlas.ts` | .ts | 2325 | 0/0 | 0 | **P2** | AtlasSection.purpose 直接取固定 purpose，Atlas 详情仍是 10 种重复文案；toAtlasStage 对无效 stage 抛错，但静态参数仅 1–6；其余映射正确 |
| `lib/content.ts` | .ts | 3356 | 0/0 | 0 | **P2** | line 1 死导入 section-content.json（3.43 MB）；prepareSectionHtml 用 section-heading-N 顺序 ID，与 README“稳定 ID”不符；只匹配无属性 h2/h3；TOC 不含 LessonPage 追加 H2；getContentPath 未调用；chapterCache 缓存失败 Promise，运行时不重试 |
| `lib/curriculum.ts` | .ts | 8875 | 0/0 | 0 | **P1** | STAGES S1 goal 含宏观/系统，与实际 S1 章集合冲突；getPrevNext 按数组顺序跨学院回跳 9 个边界；getSectionLocation/getAnchorConcept/collegeStageCount/formatMinutes/sectionFamilyLabel 未使用 |
| `lib/fumadocs.ts` | .ts | 1465 | 0/0 | 0 | **P2** | RESOURCE_LINKS 写“术语表”，站点统一“术语库”；docsTree 的 stage description 直接用 stage.goal，带入 S1 错误目标 |
| `lib/glossary.ts` | .ts | 5413 | 0/0 | 0 | **P1** | CATEGORY_META 18 key + 旧 cats 9 + 概念 12 合并过滤后 20 类；fundamental 与 fundamental-valuation 同名“基本面与估值”，derivatives 与 derivatives-volatility 同名“衍生品与波动率”；macro/capital/system/psych/rules 与概念类目近重复；technical 同时承载 45 术语+10 概念；legacyGlossaryMeta.counts 仍旧站 52/335 |
| `lib/practice-types.ts` | .ts | 1629 | 0/0 | 0 | **P3** | 类型定义完整；未见错误 |
| `lib/practice.ts` | .ts | 1371 | 0/0 | 0 | **P3** | getCaseById/casesByStage 未被页面引用；getPracticeCase/labsByStage 有引用；未见其他错误 |
| `lib/projects.ts` | .ts | 9088 | 0/0 | 0 | **P1** | 学院项目 stage=Math.min 是起始阶段，不是项目所属阶段；capstone chapterCodes=全部 16 个 S6 章；项目索引“四件事”与 5 维评分不符 |
| `lib/quiz.ts` | .ts | 400 | 0/0 | 0 | **P3** | quizData 导出未被引用，quizCounts 被 about 使用；数据本身问题见 quiz.json |
| `lib/search-index.ts` | .ts | 3495 | 0/0 | 0 | **P2** | 索引 1,000 节；emptySearchIndex/allSections/collegeHref 为死导出/未使用；SearchPage metadata 硬编码 100/1000/100/300/300/433 |
| `lib/search-types.ts` | .ts | 255 | 0/0 | 0 | **P3** | 类型定义完整；未见错误 |
| `lib/study-store.ts` | .ts | 13740 | 0/0 | 0 | **P2** | studyImport 合并 plan/exams/wrong/srs 后 emitPlatform；studyReset 删除 5 key 并 emitPlatform；studyStreak 用本地日期；noteCount 未用；normalizePlan 不校验目标日期是否已过去；updateStudyPage 每次更新都把当天加入 activeDays |
| `lib/study-types.ts` | .ts | 838 | 0/0 | 0 | **P3** | 类型定义完整；未见错误 |
| `lib/study-view.ts` | .ts | 796 | 0/0 | 0 | **P3** | 视图映射未见错误；依赖 curriculum/concepts 数据问题 |
| `lib/types.ts` | .ts | 3080 | 0/0 | 0 | **P3** | Chapter.assessments 只有类型定义，无页面/组件读取；LegacyQuizQuestion 有 sectionId，source 生成不拼节；Section 无 status 字段 |
| `next-env.d.ts` | .ts | 288 | 0/0 | 0 | **P3** | 配置/资源文件；未发现高置信错误 |
| `next.config.ts` | .ts | 891 | 0/0 | 0 | **P3** | 399 条 redirect 扩成带/不带斜杠；/graph/:path* 统一到 /mindmap，旧深层目标丢失 |
| `open-next.config.ts` | .ts | 109 | 0/0 | 0 | **P3** | 空 defineCloudflareConfig({})，无自定义缓存/队列配置；与当前功能一致 |
| `package-lock.json` | .json | 372161 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `package.json` | .json | 1865 | 0/0 | 0 | **P2** | verify 会重新生成 1,000 MDX，不能当只读验证；无 prettier/prettier-plugin-astro 依赖 |
| `planning/README.md` | .md | 831 | 0/0 | 0 | **P2** | line 3 称 planning 不参与页面渲染，但 lib/curriculum.ts 直接 import；未列 content-profiles.json / lab-customizations.json |
| `planning/concept-definitions.json` | .json | 18277 | 0/0 | 0 | **P2** | 212 个定义键，300 概念中 88 个无定义、17 个同名冲突；全仓库无引用，属死数据；GDP 定义与 terms 同错 |
| `planning/concepts.json` | .json | 322463 | 0/0 | 0 | **P0** | 300 概念 notes 全是 P1/P2 内部规划语；200 候选 definition 非空却写“补定义”；600 个 assessment 引用与题库 0 匹配；分类机械赋值 |
| `planning/content-profiles.json` | .json | 49138 | 0/0 | 0 | **P1** | chapterFlows 仅 17/100、formulas 59/100；C9.8 无 flow 回退交易模板；C7.8 对冲比率方向可疑，C9.3 公式实为股数，C9.8 公式是最大回撤 |
| `planning/curriculum.json` | .json | 599615 | 0/0 | 0 | **P1** | 100 章/1,000 节结构完整，但 purpose 仅 10 种、sections title 机械拼接、章节数组按学院而非阶段排序；assessments 无 UI 消费 |
| `planning/lab-customizations.json` | .json | 45590 | 0/0 | 0 | **P2** | 30 个定制实验室只有 focus/artifact/question/hardPart/stepHints/checks，没有 materials；build-practice 仍取学院级材料 |
| `postcss.config.mjs` | .mjs | 75 | 0/0 | 0 | **P3** | 仅 @tailwindcss/postcss，与 Tailwind v4 一致 |
| `public/.nojekyll` | noext | 0 | 0/0 | 0 | **P3** | 配置/资源文件；未发现高置信错误 |
| `public/apple-touch-icon.png` | .png | 4594 | 0/0 | 0 | **P3** | 品牌/图标资源；尺寸与声明一致；未发现视觉错误 |
| `public/data/quiz.json` | .json | 857609 | 0/0 | 0 | **P1** | 生成物；与 data/catalog/quiz.json 同源，1,103 题；categoryName 15 类；q-0 错误 |
| `public/data/sections/C1.1.json` | .json | 37557 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C1.10.json` | .json | 34956 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C1.2.json` | .json | 36190 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C1.3.json` | .json | 36521 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C1.4.json` | .json | 36274 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C1.5.json` | .json | 35482 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C1.6.json` | .json | 36190 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C1.7.json` | .json | 35011 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C1.8.json` | .json | 34101 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C1.9.json` | .json | 34025 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C10.1.json` | .json | 34608 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C10.10.json` | .json | 33599 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C10.2.json` | .json | 33990 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C10.3.json` | .json | 32409 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C10.4.json` | .json | 34380 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C10.5.json` | .json | 33506 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C10.6.json` | .json | 34014 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C10.7.json` | .json | 34062 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C10.8.json` | .json | 33128 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C10.9.json` | .json | 33762 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C2.1.json` | .json | 33085 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C2.10.json` | .json | 34002 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C2.2.json` | .json | 32810 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C2.3.json` | .json | 33100 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C2.4.json` | .json | 34044 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C2.5.json` | .json | 33469 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C2.6.json` | .json | 33119 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C2.7.json` | .json | 33693 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C2.8.json` | .json | 33037 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C2.9.json` | .json | 34342 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C3.1.json` | .json | 33545 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C3.10.json` | .json | 33550 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C3.2.json` | .json | 33940 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C3.3.json` | .json | 33307 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C3.4.json` | .json | 34194 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C3.5.json` | .json | 33809 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C3.6.json` | .json | 34243 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C3.7.json` | .json | 33172 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C3.8.json` | .json | 34201 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C3.9.json` | .json | 34297 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C4.1.json` | .json | 33973 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C4.10.json` | .json | 34704 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C4.2.json` | .json | 34240 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C4.3.json` | .json | 33507 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C4.4.json` | .json | 32841 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C4.5.json` | .json | 33267 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C4.6.json` | .json | 33414 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C4.7.json` | .json | 36057 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C4.8.json` | .json | 34245 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C4.9.json` | .json | 34789 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C5.1.json` | .json | 33873 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C5.10.json` | .json | 34916 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C5.2.json` | .json | 33501 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C5.3.json` | .json | 33135 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C5.4.json` | .json | 33009 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C5.5.json` | .json | 32836 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C5.6.json` | .json | 34311 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C5.7.json` | .json | 33777 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C5.8.json` | .json | 33331 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C5.9.json` | .json | 32876 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C6.1.json` | .json | 33787 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C6.10.json` | .json | 33938 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C6.2.json` | .json | 32815 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C6.3.json` | .json | 32895 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C6.4.json` | .json | 33289 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C6.5.json` | .json | 33372 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C6.6.json` | .json | 33673 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C6.7.json` | .json | 34135 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C6.8.json` | .json | 33008 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C6.9.json` | .json | 33655 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C7.1.json` | .json | 33712 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C7.10.json` | .json | 34199 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C7.2.json` | .json | 33939 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C7.3.json` | .json | 33355 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C7.4.json` | .json | 33175 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C7.5.json` | .json | 33330 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C7.6.json` | .json | 34850 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C7.7.json` | .json | 34728 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C7.8.json` | .json | 33276 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C7.9.json` | .json | 34420 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C8.1.json` | .json | 32951 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C8.10.json` | .json | 33951 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C8.2.json` | .json | 32816 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C8.3.json` | .json | 34065 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C8.4.json` | .json | 33659 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C8.5.json` | .json | 33541 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C8.6.json` | .json | 32886 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C8.7.json` | .json | 34084 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C8.8.json` | .json | 33418 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C8.9.json` | .json | 33744 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C9.1.json` | .json | 32902 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C9.10.json` | .json | 33900 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C9.2.json` | .json | 33739 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C9.3.json` | .json | 34523 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C9.4.json` | .json | 32957 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C9.5.json` | .json | 33459 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C9.6.json` | .json | 33079 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C9.7.json` | .json | 32746 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C9.8.json` | .json | 33342 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/data/sections/C9.9.json` | .json | 34201 | 0/0 | 0 | **P3** | JSON 结构可解析；未命中专门检查项；列入逐文件表 |
| `public/favicon.svg` | .svg | 286 | 0/0 | 0 | **P3** | favicon 286 B；引用正确 |
| `public/icon-192.png` | .png | 4911 | 0/0 | 0 | **P3** | 品牌/图标资源；尺寸与声明一致；未发现视觉错误 |
| `public/icon-512.png` | .png | 13501 | 0/0 | 0 | **P3** | 品牌/图标资源；尺寸与声明一致；未发现视觉错误 |
| `public/og.png` | .png | 344076 | 0/0 | 0 | **P3** | 品牌/图标资源；尺寸与声明一致；未发现视觉错误 |
| `public/site.webmanifest` | .webmanifest | 816 | 0/0 | 0 | **P3** | 配置/资源文件；未发现高置信错误 |
| `scripts/audit-content.mjs` | .mjs | 15727 | 0/0 | 0 | **P2** | 只把 P0 作为退出码失败；P1/P2 只打印；不检查术语 cat 语义、概念 notes、公式方向、章节流程缺失、模板重复、最后节“下一节”、重复 H2、source 精度；duplicate 只比较前 24 字符 |
| `scripts/audit-knowledge.mjs` | .mjs | 6113 | 0/0 | 0 | **P2** | 主要校验生成内容与 content-profiles 一致；expectedRows 对缺失 chapterFlows 回退 collegeFlows，C9.8 交易链被判正确；只抽查 6 个概念关键词；不校验事实/公式方向/练习指令 |
| `scripts/build-content.mjs` | .mjs | 30915 | 0/0 | 0 | **P1** | FORMULAS 死代码；pickFormula 只读 profiles；chapterFrame/closingNote/roleBody 只用学院级 DOMAINS；C9.8 回退交易模板；worked-example 固定数字；guided-practice 固定公式；evidence 固定下一章 |
| `scripts/build-data.mjs` | .mjs | 3561 | 0/0 | 0 | **P1** | line 18–22 first-wins chapterByLegacyRef；line 48 把所有章节题 categoryName 改为“第N阶 · 阶段名”；sourceFor 只回章页；sectionId 保留旧格式 |
| `scripts/build-practice.mjs` | .mjs | 33920 | 0/0 | 0 | **P2** | simulatedCase 用固定 setting/decision/evidence/outcome/review 生成 285 卡；realCase 15 卡；labFor 的 materials 永远取学院级 action.materials，30 个定制也不替换；hardPart 仅 30 个 |
| `scripts/build-section-html.mjs` | .mjs | 2238 | 0/0 | 0 | **P3** | line 25 H1 去除对当前无 H1 的 MDX 无效；marked.parse 无 sanitize；输出 1,000 节聚合与 100 章 JSON |
| `scripts/patch-opennext.mjs` | .mjs | 1409 | 0/0 | 0 | **P3** | cpSync 问题已排除：目标 copyTracedFiles.js 已 import cpSync，补丁可工作；不再列为 bug |
| `scripts/validate-plan.mjs` | .mjs | 8800 | 0/0 | 0 | **P2** | 只校验结构：不查 concepts notes、分类语义、公式覆盖/方向、章节流程、章节顺序、assessments、标题/purpose 重复、术语分类 |
| `tsconfig.json` | .json | 823 | 0/0 | 0 | **P2** | 只 include app/components/lib 与 .next，不覆盖 scripts；9 个 .mjs 未被类型检查 |
| `tsconfig.tsbuildinfo` | .tsbuildinfo | 171059 | 0/0 | 0 | **P3** | 构建缓存 171 KB，被 .gitignore 忽略，应清理 |
| `wrangler.jsonc` | .jsonc | 526 | 0/0 | 0 | **P3** | 自定义域名 stock.stray.fun；兼容日期 2026-11-29；nodejs_compat；未见错误 |
| `audit-files.txt` | .txt | 43598 | — | — | **P3** | 1,229 行完整受审清单；本身无逐文件结论，结论见本报告与 AUDIT-FILES.csv |
| `terms-audit.txt` | .txt | 58657 | — | — | **P3** | 433 行术语 i\|t\|cat\|d\|w 紧凑索引，58,657 B；工作文件，不是逐字报告 |

</details>
