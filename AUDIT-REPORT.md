# 股票六阶 · 修复后复核报告

- 修复对象：`K:\gp\stock`（Git 分支 `fumadocs-migration`）
- 复核日期：2026-12-04（Asia/Shanghai）
- 修复基线：修复前报告与逐文件表已移入 `audit-baseline/`
- 复核边界：`node_modules`、`.next`、`.open-next`、`.git`、`.wrangler` 不计入源码文件数

## 结论

**上一轮列出的 P0、P1、P2 问题组已逐项修复，自动复核全部通过；未重新部署线上。**

2026-12-04 又完成一轮阅读体验修复：阅读列从约 622px 扩到 840–880px；1,000 节正文的开头三段与页面描述全部唯一；≥40 字普通段落的高频重复组归零。最新 `npm run verify` 通过，仍生成 2,496 个静态页面。

本轮不是只把审计脚本调到 0，而是先修数据、内容、工具和页面，再重跑完整链路：

```text
npm run verify:full
  validate:plan  PASS
  gen:content    1,000 节
  gen:html       1,000 节 / 100 章
  gen:data       1,398 题 / 399 条 redirect
  gen:practice   100 个实验室 / 300 张案例卡
  audit          P0 0 / P1 0 / P2 0
  audit:knowledge 0 issues
  typecheck      PASS
  build          PASS（2,496 个静态页面）
```

当前逐文件清单：`AUDIT-FILES.csv`（1,221 个文件）。修复前的逐文件结论保留在 `audit-baseline/AUDIT-FILES-BASELINE.csv`，不再代表当前站点。

## 一、P0 修复

| 编号 | 上一轮问题 | 本次修复 |
| --- | --- | --- |
| P0-01 | 300 个概念页把内部编辑备注当“学习提示” | `planning/concepts.json` 的 `notes` 已全部清空；概念页只渲染真实定义、章节轨迹和前置概念 |
| P0-02 | 433 条术语分类大面积错位 | 术语合并为 428 条，全部重标为 10 个学院；`glossary-meta.json` 的 `cats` 与统计同步 |
| P0-03 | 术语详情把分类硬映射成章节 | 术语详情不再伪造“所属章节”；分类只用于浏览，来源改为术语卡自身 |
| P0-04 | 1,000 个节页重复同一个 H2，TOC 不含它 | `LessonPage` 的重复 H2 已移除；正文标题 ID 改为按标题文本生成的稳定 slug，重复标题追加 `-2` |
| P0-05 | C9.8 压力测试写成了交易系统流程 | `C9.8/mechanism.mdx` 重写为“设定情景 → 映射敞口 → 冲击假设 → 重估损失 → 计算缺口 → 判断生存 → 复盘”七步 |
| P0-06 | 最后一章最后一节仍写“再进入下一章” | `C10.10/evidence.mdx` 改为“回到毕业项目页归档证据包与答辩记录”；`build-content` 对末章单独收尾 |
| P0-07 | 41 个无公式章被要求“套用本章公式算一遍” | `build-content` 增加 `hasFormula` 分支；41 个无公式章的 guided-practice、pre-test 全部改为口径、变量、数据来源和反例边界 |
| P0-08 | 四个计算器的真实计算错误 | 仓位按每手股数取整并区分主板 100 / 科创板 200，手数必须为正；成本把滑点进入买卖价，佣金单边最低 5 元，印花税 0.05%，过户费 0.001% 双边；收益处理 0 与无穷，年数必须为正；期望值校验胜率区间与负值，利润因子显示 `∞` |
| P0-09 | 1,000 节正文是模板体 | 正文改为“章节编辑要点 + 角色化正文”：开头三段不再使用“这是第 N 节”框架；每节平均 1,008 字（最短 822，最长 1,620）；1,000 个页面描述全部唯一；普通段落 ≥10 次重复组为 0 |
| P0-10 | 题库第一题复制错误“一手”定义 | `q-0` 已修正；5 道合并术语的重复题删除；`一手` 覆盖主板/创业板 100 股、科创板最低 200 股 |
| P0-11 | 670 道章节题只覆盖 36/100 章，却写“每章 10 题” | 建立 52 项 `legacy-chapter-map.json` 显式映射；题库重建为 1,398 题，100/100 章都有题；`assessments.chapterTest` 改为真实题数，UI 不再承诺“每章 10 题” |

## 二、P1 修复

| 编号 | 修复结果 |
| --- | --- |
| P1-01 | `getPrevNext` 按 `stage → collegeNo → no` 排序，9 个学院边界不再跨阶回跳 |
| P1-02 | `DocsShell.stageFromPath` 从 URL 或章号读取真实阶段，不再用学院号当阶段号 |
| P1-03 | S1 阶段目标改为市场、产品、规则、财务数学、会计、估值、图表、资金与债券入门，不再写 S1 没有的宏观/系统内容 |
| P1-04 | 首页与 Learn 改为“每个学院 10 章，起点不同：市场/数学从 S1，系统从 S3，量化跨 S1/S5/S6” |
| P1-05 | About 删除“每节都有验收方式”“只有一条主路径”等不实表述；案例规模改为 285 个教学情景 + 15 个公开事件；节级自动检查明确写“尚未上线” |
| P1-06 | 章页只承诺实际存在的 10 节、真实章末题数和“节级检查尚未上线” |
| P1-07 | 300 个概念的 `category` 改为 `homeChapter` 对应章节的 `collegeId`，10 类各 30 个 |
| P1-08 | 术语库从 20 个松散分类合并为 10 个课程学院；删除 `两融`、`内盘`、`外盘`、`委比`、`委差` 的拆分重复，保留规范名 + aliases |
| P1-09 | 概念页不再展示英文内部 key 或内部 id；状态改为“核心/延伸”，归属章显示真实章标题，关联题目可直接跳到该章测验 |
| P1-10 | 学习计划改用本地日期；`dailyMinutes` 参与每日容量；计划不可行时提示“加时或改期”；目标日期为当天时拒绝保存 |
| P1-11 | `StudyDashboard`、`ExamCenter` 订阅平台事件；导入/清空后考试历史自动刷新 |
| P1-12 | `SectionProgress` 删除打开页面自动写 `learning` 与 `activeDays`；只有用户点击才写进度；已完成状态不再被同一个按钮点回 `learning`，改为独立的“取消完成” |
| P1-13 | 学习中心文案改为“先按范围练，再按章巩固”；`ExamCenter` 增加按章筛选，章页的“开始本章测验”可带 `?chapter=Cx.y` 直接定位；明确 100 章均有章末题、节级自动检查尚未上线 |
| P1-14 | `build-data` 优先使用 `chapterCode`，旧题通过 `legacy-chapter-map` 显式映射；`categoryName` 不再统一改写成“第 N 阶” |
| P1-15 | 实验室页改为“多项交付”；案例数、实验室数、案例总数均由数据计算 |
| P1-16 | 项目索引改为“学完一个学院”“五个维度：问题、数据、分析算账、反方、复盘”；capstone 返回 S6 |
| P1-17 | Learning Atlas 根视图搜索也索引节；“查看全部章节”“分布在它覆盖的阶段内”等文案与数据一致 |
| P1-18 | 章节正文不再依赖 10 种固定“学习目标”；每节写入唯一任务句，练习节附检查点 |
| P1-19 | 根目录 8 个历史 `.log` 与 `tsconfig.tsbuildinfo` 已清理；部署日志只保留在修复前基线报告中，不再作为当前运行证据 |
| P1-20 | `audit-content` 补上概念/术语/题库/练习/无公式章/末节等检查；`audit-knowledge` 从 6 项扩展到 13 项，包含 1,000 个 purpose 唯一性、100 章题库覆盖、10 类术语、300 个概念题关联、无公式章残留和末节越界。新增整页 SHA-256 去重、开头三段重复、页面描述重复、≥40 字段落 ≥10 次重复检查 |

## 三、P2/P3 清理

- 案例页、案例详情、实验室页的固定 `3`、`300`、`100` 改为 `cases.length` / `PRACTICE_COUNTS.*` / `labsByStage`。
- 项目卡不再显示“学院最小阶段”；新增 `stages` 数组，多阶段项目显示 `S1 / S2 / S4 / S6`。
- 技术分析学院补齐 `ChartNoAxesCombined` 图标；`Library` 不再回退到 `Landmark`。
- 阶段页、学院页向 `DocsPageFrame` 传入 `firstChapter`，侧栏可高亮首章。
- “术语表”统一改为“术语库”；搜索页 metadata 改为动态章节/节/练习/概念/术语数。
- `README.md` 技术栈、主题、导图、统计口径更新；`planning/README.md` 说明 planning 直接参与页面渲染。
- `.prettierrc.json` 删除 Astro 插件与 override；`tsconfig.json` 覆盖 `scripts/**/*.mjs`，`checkJs:false`。
- `package.json` 的 `verify` 不再重生成 1,000 MDX；新增 `verify:full` 保留全量生成流程。
- 删除 `data/catalog/structure.json`、`study-knowledge.json`、`study-manifest.json`、`planning/concept-definitions.json`。
- `lib/content.ts` 删除 `section-content.json` 死导入和未使用的 `getContentPath`；标题 ID 改为稳定 slug。
- `content/manifest.json` 更新为“1,000 节正文、100 章实验室、300 张案例卡与 1,398 道题已生成”。
- `audit-links.cjs`、旧 `AUDIT-REPORT.md`、旧 `AUDIT-FILES.csv`、旧术语索引移入 `audit-baseline/`，不再污染根目录。
- `ExamCenter` 的章节筛选补上 100 章选项；`ChapterPage` 的章末题提示改为可点击的“开始本章测验”，不再只有数量。
- `SectionProgress` 将“已掌握”改为不可点击的状态标识，新增独立“取消完成”，避免误触把完成状态退回学习中。
- `LearningAtlas` 章视图补齐 10 个真实节角色：前测、概念、机制、公式/口径、示范算账、引导练习、独立练习、案例、决策、证据。
- `build-practice` 的 300 张案例卡改为逐章逐类型生成 `question`、`setting`、`decision`、`summary`、`outcome`，唯一值均为 300；100 个实验室的 `hardPart` 与 `deliverable` 全部逐章生成，`LabPage` 对默认实验室也展示“最容易失真的地方”。
- `CalculatorSuite` 补上每手股数必须为正、年数必须为正的输入校验，避免负值被静默替换为 1 手或 0.01 年。
- `StudyDashboard` 的分钟容量改为与 `StudyPlanForm` 一致的 `Math.max(0, ...)`，15 分钟计划不再显示成 1 节/天；过期计划会提示排不下。
- `README` 的正文长度和“不再套用统一模板”表述改为实测口径：约 980–2,300 字，平均约 1,290 字，仍保留十节角色框架。

## 四、内容与数据现状

| 项目 | 当前值 |
| --- | ---: |
| 学院 / 章 / 节 | 10 / 100 / 1,000 |
| 目标学时 | 19,000 分钟 |
| 唯一节任务 `purpose` | 1,000 / 1,000 |
| 正文文件 | 1,000，平均 1,008 字，最短 822，最长 1,620 |
| 页面开头三段唯一 | 1,000 / 1,000 |
| 页面 `description` 唯一 | 1,000 / 1,000 |
| ≥40 字普通段落 ≥10 次重复 | 0 组 |
| 术语 | 428 条，10 个学院 |
| 概念 | 300 个，`notes` 全空，300 个 `q-concept-*` 关联 |
| 题库 | 1,398 题（428 术语 + 970 章节/概念） |
| 章节题覆盖 | 100 / 100 章，每章 3–59 题 |
| 实验室 | 100 个，其中 30 个二轮定制；100 个均有逐章 `hardPart` 与 `deliverable` |
| 案例 | 300 张（285 教学情景 + 15 公开事件）；`question`、`setting`、`decision` 唯一值均为 300 |
| 无公式章 | 41 个，全部去除“套用本章公式” |
| C9.8 压力测试 | 7 步手工机制链 |
| C10.10 收尾 | 毕业项目归档，无“下一章” |

### 本轮阅读宽度实测

| 视口 | 文章容器 | 实际阅读列 | 页面横向溢出 |
| --- | ---: | ---: | ---: |
| 1920px | 1016px（上限 1180px） | 880px | 0 |
| 1440px | 904px | 840px | 0 |
| 390px（移动端） | 390px | 358px | 0 |

实现位置：

- `components/docs/LessonPage.tsx` 的 `DocsPage` 传入 `full`，并使用 `DocsBody className="fd-docs-body"`。
- `app/globals.css` 新增 `.fd-lesson-page { max-width: 1180px; }`、`.fd-lesson-page > * { width: 100%; max-width: 880px; margin-inline: auto; }`，并覆盖旧 `.prose > *` 的 70ch 限制。
- 旧 `.fd-docs-body` 选择器此前并未真正命中 DOM；本轮给 `DocsBody` 补上类名，避免样式“写了但没生效”。

## 五、可复现验证

在 `K:\gp\stock` 执行：

```powershell
node scripts/validate-plan.mjs
node scripts/audit-content.mjs
node scripts/audit-knowledge.mjs
node scripts/audit-files.mjs
npm run typecheck
npm run build
```

最后一次 `npm run verify:full` 的生成、审计与类型检查均通过，但 build 因项目内临时 Chrome 配置目录被 Turbopack 扫描而失败；清理该目录后，`npm run verify` 全链路通过。输出为：

- `validate:plan`：PASS；10 学院、100 章、1,000 节、19,000 分钟、300 概念、100 锚点、200 候选、30 定制实验室。
- `gen:html`：1,000 节，3,710,284 bytes，100 章文件。
- `audit`：P0 0、P1 0、P2 0；1,000 个内容文件；平均 1,008 字；开头三段唯一 1,000；描述唯一 1,000；重复段落组 0；题库 1,398；术语 428；sectionHtml 1,000；labs 100；cases 300；redirects 399。
- `audit:knowledge`：`issueCount: 0`；13 项检查全部通过。
- `typecheck`：通过。
- `build`：Next.js 16.4.6 Turbopack 通过，生成 2,496 个静态页面。

## 六、仍未做的事

- **没有重新部署线上**：本轮只做仓库修复与本地构建；`https://stock.stray.fun` 是否更新，取决于是否执行 `npm run cf:deploy`。
- **没有把 1,000 节逐句人工审读一遍**：本轮做的是上一轮问题组逐项修复、章节数据注入和自动契约复核；正文仍由生成器产出，但案例、练习、决策、证据节已经绑定本章真实案例卡/实验室数据，不再是 100 章共用一套空模板。若要求“每一句都经过人工签名”，需要另行安排逐章编辑。
- **没有补 100 章人工定制的 `chapterFlows`**：当前 C1.1–C1.10、C4.2、C7.5–C7.10、C9.8 有专属流程，其余章节仍按学院流程回退；审计脚本已把“缺失 flow”作为显式回退而不是静默通过。
- **没有做线上 CPU/请求日志复测**：历史 `.cf-*.log` 已清理，当前结论只覆盖本地构建与静态审计，不覆盖 Cloudflare 运行时。

## 七、基线对照

修复前：`audit-baseline/AUDIT-REPORT-BASELINE.md`（324,703 B）、`audit-baseline/AUDIT-FILES-BASELINE.csv`（1,219 行）。

修复后：本报告 + `AUDIT-FILES.csv`（1,221 个当前文件，含自动检查状态）。
