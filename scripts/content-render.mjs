const cleanTask = (text) => text.replace(/[。；，、.!?]+$/g, '');

function flowTable(domain) {
  if (!domain.flow?.length) return '';
  return domain.flow
    .map((row) => `| ${row.step} | ${row.who} | ${row.input} | ${row.output} | ${row.failure} |`)
    .join('\n');
}

function relatedDefinitions(related) {
  return related
    .map((item) => `- **${item.name}**：${item.definition || '在本章后续展开。'}`)
    .join('\n');
}

function formulaVariables(expression) {
  const rhs = String(expression).split('=').slice(1).join('=');
  const seen = new Set();
  return rhs
    .replace(/[（）()]/g, ' ')
    .replace(/[Σ√]/g, ' ')
    .replace(/[ᵗⁿₜᵀ]/g, ' ')
    .split(/[+−×÷/,，、\s]+/)
    .map((item) => item.replace(/^[0-9.%]+|[0-9.%]+$/g, '').replace(/^(max|min|其中)$/g, '').trim())
    .filter((item) => item.length >= 2 && item.length <= 16 && /[\u4e00-\u9fa5A-Za-z]/.test(item))
    .filter((item) => {
      if (seen.has(item)) return false;
      seen.add(item);
      return true;
    })
    .slice(0, 4);
}

function preTestBody(section, chapter, anchor, related, brief, domain) {
  const task = cleanTask(section.purpose);
  return `## 三个问题

1. ${brief.mistake} 这个说法在什么条件下看似成立，实际上会误导你？
2. 在下面「先看一个具体场景」里，指出「${anchor?.name ?? chapter.title}」和${related.map((item) => item.name).join('、') || '相邻概念'}的分界线。
3. ${brief.boundary} 如果这个条件出现，你会先停掉哪个动作，保留什么证据？

把对「${chapter.title}」的三个答案写在纸上，标上日期。学完本章再回来改，重点不是答对，而是看见自己一开始漏了哪一步。

## 这一章真正要解决的事

${brief.core}

本章不是把「${chapter.title}」当成一个名词记住，而是要完成一件具体的事：${task}。这个问题一旦落到具体对象上，就需要${domain.data}来支撑判断，而不是靠印象。

${related.length ? `和它并列的概念是${related.map((item) => item.name).join('、')}。它们不是同义词，分别负责对象、口径和失效条件的不同侧面。` : '本章只有一个核心概念，重点是把它的边界吃透。'}

## 先看一个具体场景

${brief.example}

在「${chapter.title}」的这个场景里，至少有三个判断点：谁在做决定、他依据哪一条数据、失败时损失落在谁身上。先把这三个判断点写出来，再回头看自己刚才的三个答案；如果答案只停在“感觉对不对”，说明还没有把概念落到对象上。

## 三个答案的合格标准

针对「${chapter.title}」，第一题不看立场，看你能不能指出一个具体条件；第二题不看措辞，看你有没有说出两个概念的边界；第三题不看结论，看你有没有写下可观察的信号和退出动作。三题都做到，才算完成前测，而不是完成一次态度表达。

## 为什么先测这三件事

第一题测的是你能否识破一个常见误读：${cleanTask(brief.mistake)}；第二题测的是你能否把「${anchor?.name ?? chapter.title}」与${related.map((item) => item.name).join('、') || '相邻概念'}分开；第三题测的是你有没有把失效条件当成行动信号，而不只是记住一句结论。三个判断点合起来，才构成本章完整的判断链。

## 读完的标准

回到开头那道关于「${chapter.title}」的题。如果仍然答不上来，说明本章至少有一个环节还停留在记忆层面，回到对应小节补上证据。

「${chapter.title}」的前测不是考试，而是一份可以修改的基线。把你现在最确信的一条判断圈出来，学完本章后对照：如果它没有变化，要么你已经想清楚了，要么你还没有遇到能推翻它的证据。`;
}

function conceptBody(chapter, anchor, related, brief, domain) {
  const relatedNames = related.map((item) => item.name).join('、');
  return `## 定义与边界

**严格定义：** ${anchor.definition}

${brief.core}

最常见的误读是：${brief.mistake} 判断一个对象是否属于「${anchor.name}」，不能只看名称相近，还要看它在这条链里承担什么功能。

- **对象边界**：它和${relatedNames || '相邻概念'}的分界线在哪里？哪些东西看起来像，但不能归进来？
- **口径边界**：用哪个指标、哪个时间窗口、哪个市场范围衡量？本章取数主要看${domain.data}。
- **失效边界**：${brief.boundary} 这条边界要写在定义旁边，而不是等出错后再补。

## 定义在链条中的位置

把「${anchor.name}」放回${chapter.collegeTitle}的流程里，它对应的是 ${domain.chain.join(' → ')} 中的一环，而不是孤立的名词。定义之所以要写清对象和口径，是因为同一个词在链条前后可能指不同的东西：上游看的是投入，下游看的是结果，中间还要经过规则和数据校验。

判断「${anchor.name}」有没有真正被理解，可以用一个简单方法：把定义里的每个名词替换成具体对象，再看句子是否仍然成立。替换后出现含糊、循环或无法取数的地方，就是定义还没有落地的地方。

## 一个具体场景

${brief.example}

在「${anchor.name}」里，这个场景的作用是把定义从一句话变成可观察的差异。你能指出场景里谁在决策、谁提供数据、谁承担后果，定义才算落地。

## 相邻概念怎么区分

${relatedDefinitions(related) || '本章没有并列概念，重点是把核心定义吃透。'}

区分「${anchor.name}」和${relatedNames || '相邻概念'}时，不要只比较定义措辞，要比较三件事：它们描述的对象是否相同、使用的数据是否同一口径、失效条件是否一致。三项里只要有一项不同，就不能在计算中互相替代。

## 检验

${brief.check} 如果答案里还有三个以上你也不确定的词，回到本节把定义再拆一遍。`;
}

function mechanismBody(chapter, brief, domain) {
  const count = domain.chain.length;
  return `## 一条能看懂的因果链

**${domain.chain.join(' → ')}**

「${chapter.title}」不是一组并列名词，而是一条从「${domain.chain[0] ?? '输入'}」到「${domain.chain[count - 1] ?? '结果'}」的输入输出链。把它拆成 ${count} 个环节：前面一环的输出就是后面一环的输入；任何一环失真，最后结论都会带偏差。这一章要防的第一个误读是：${brief.mistake}

在「${chapter.title}」里，链条的参与者是${domain.actors}。${domain.constraint || '每个参与者都受自己的目标、资源和规则约束。'}

判断自己有没有看懂「${chapter.title}」的链条，不是背出 ${count} 个环节，而是能指出前一环的输出如何变成后一环的输入。任何一个环节缺少可验证的输出，后面的结论都只是推测。

## 关键环节怎么运转

| 环节 | 主要参与方 | 输入 | 输出 | 可能卡住的地方 |
| --- | --- | --- | --- | --- |
${flowTable(domain)}

## 哪里会断

${(domain.failures.length ? domain.failures : ['关键假设不成立，整条链条的结论就会失效。', '数据口径不一致，输入本身不可比。', '规则或环境变化，原来的关系不再稳定。', '参与者结构变化，历史经验无法外推。']).map((item) => `- ${item}`).join('\n')}

${brief.boundary} 这一条尤其要单独标出来：它不是偶发故障，而是方法本身不再适用的条件。

## 一次失败会怎样传播

「${chapter.title}」的失败通常不会停在出问题的那一环。上游的输出错了，下游会把它当成正常输入继续加工，最后在结果端才暴露。排查时不要先问“最后为什么错”，而要沿链条往回找：哪一个环节的输出第一次偏离了可验证的事实，谁有能力发现却没有发现。

## 用一句话检验

${brief.check} 先说断在哪一环，再说谁会先感受到，最后说哪条证据能证明它真的断了。

如果只能画一张「${chapter.title}」的图，就画“输入—输出—卡点”三联表，而不是画 ${count} 个并列方框。并列方框只说明有哪些参与者，三联表才说明它们为什么必须按顺序发生。`;
}

function formulaBody(chapter, section, anchor, related, brief, domain, formula) {
  const relatedNames = related.map((item) => item.name).join('、');
  if (!formula) {
    return `## 口径与边界

这一章不强行套公式。先看一个常见误读：${brief.mistake} 硬套一个公式，通常只是把没有定义清楚的变量包装成精确数字。这一节要做的是把口径、边界和证据标准定下来。

## 先把口径写清楚

本章用到的材料主要是${domain.data}。围绕「${anchor?.name ?? chapter.title}」的取数与口径，至少要回答四个问题：

1. 观察对象是什么，它和${relatedNames || '相邻概念'}的分界线在哪里？
2. 时间窗口有多长，起点和终点为什么这样选？
3. 单位是元、百分比、倍数还是天数？不同单位不能直接相加。
4. 数据来自哪里，最后一次更新是什么时候，缺口会不会改变结论？

| 项目 | 要写清楚 | 常见错误 |
| --- | --- | --- |
| 对象 | 资产、公司、报表项目、模型或市场范围 | 把相近对象混为一类 |
| 时间窗口 | 起止日期、频率、是否复权或年化 | 分子分母不同期 |
| 单位 | 元、百分比、百分点、倍、天 | 百分比和百分点混用 |
| 数据来源 | 公告、报表、行情、数据库或调研 | 来源不可追溯 |
| 成本与限制 | ${domain.cost} | 只算显性成本，漏掉隐性代价 |
| 失效条件 | ${brief.boundary} | 只给结论，不给边界 |

## 一个具体判断

${brief.example}

「${chapter.title}」这个场景不需要复杂公式，但需要把对象、窗口、单位和成本四项写在同一张表里。四项里缺一项，结论就只是一句看起来专业的意见。

## 口径不是名词解释

把「${anchor?.name ?? chapter.title}」的口径写清，至少要能回答三件事：对象边界是什么、时间窗口怎么切、数据来自哪一张原始表。三项里有一项答不上来，后面的百分比、倍数或排名都只是装饰。

## 口径怎样被破坏

「${chapter.title}」的口径最常坏在两个地方：一是分子分母不同期，二是成本只算显性部分。前者会让变化率被高估，后者会让净结果看起来更好。复核时把原始数据、计算表和结论放在一起，检查任何一个中间值能不能被重新算出来。

## 检查

${brief.check} 换一个时间窗口或样本，结论还站得住吗？如果把成本和限制算进去，结论会不会反转？`;
  }
  const variables = formulaVariables(formula[1]);
  return `## 先把口径定下来

先别急着代数。${brief.mistake} 在算之前，先确认分子分母是不是同一时间窗口、单位是否统一、成本有没有算进去、样本能不能被别人重跑。

## 一个够用的公式

**${formula[0]}**

${formula[1]}

## 适用边界

${formula[2]} 这句话不是免责声明，而是使用条件：条件变一个字，结论就可能不成立。

${variables.length ? `## 变量表

| 变量 | 怎么取 | 代入前检查 |
| --- | --- | --- |
${variables.map((item) => `| ${item} | 从原始材料中找到对应字段，不用二手摘要 | 单位、期间与分母是否一致 |`).join('\n')}

在「${chapter.title}」里，表里的每个变量都要能回到原始材料；找不到对应字段时，先停下来补数据，不要用一个“看起来差不多”的数代替。` : ''}

## 用之前先核对

- 变量定义：在「${chapter.title}」里，${anchor?.name ?? '核心概念'}与${relatedNames || '相邻概念'}的分界线在哪里？
- 时间窗口：分子分母是否同期，频率是否一致，是否需要年化或复权？
- 单位：元、百分比、百分点、倍、天不能直接混算；百分比变化和百分点变化要分开写。
- 数据来源：本章主要看${domain.data}，最后一次更新是什么时候？
- 成本与限制：${domain.cost}是否进入计算，是否还有隐性代价？
- 失效条件：${brief.boundary}

## 代入一组数字之前

${brief.example}

先用手算把「${chapter.title}」的场景走一遍，再让表格或代码复算。两次结果不一致时，先查单位、期间和取整规则，不要先怀疑数据源。公式的每个变量都要能在原始材料里找到对应字段，否则这个变量只是命名上的安慰。

## 计算之后还要做什么

算出「${chapter.title}」的结果不等于完成。至少再做三件事：把关键变量替换成保守值，观察结论是否反转；把成本上调一档，检查净结果是否仍成立；把样本换一个时间段，确认结果不是只在这段数据里有效。

## 检查

${brief.check} 换成另一段样本，结果还站得住吗？把成本和限制算进去以后，结论有没有从“成立”变成“不成立”？

最后再把「${chapter.title}」的结果代回原场景：它能不能解释你在现实中看到的那条差异？如果只能解释公式内部的关系，却解释不了场景里的行为，说明还有变量没有进入口径。`;
}

function workedExampleBody(chapter, brief, domain, formula, anchor) {
  const first = domain.chain[0] ?? '输入';
  const last = domain.chain.at(-1) ?? '结果';
  const formulaBlock = formula
    ? `**${formula[0]}**

${formula[1]}

${formula[2]}`
    : `这一章没有现成公式，「${chapter.title}」的示范重点不是代数字，而是把判断写成一条可检查的链：对象、时间窗口、判断句和失效条件四项都写清，缺一项就回到取数。`;
  return `## 示范算例

把「${chapter.title}」的这个场景压成一条能复核的线：

${brief.example}

### 1. 把事实和口径分开

| 要写的事实 | 在本章里怎么界定 |
| --- | --- |
| 概念 | 「${anchor?.name ?? chapter.title}」在场景里指什么？ |
| 过程 | 从${first}到${last}，中间经过哪些环节？ |
| 判断句 | ${brief.core} |
| 失效条件 | ${brief.boundary} |

「${chapter.title}」的四项要一起写。前三项决定这句话能不能被检验，最后一项决定它在什么时候必须停用。

### 2. 把判断写成三句话

- **支持句**：把上面的判断句落到场景里，写出一个可观察的输出。写不出输出，说明这句话还不能被检验。
- **反例句**：${brief.mistake} 如果记录里出现这个判断，说明结果可能被误读。
- **边界句**：表格最后一行就是停止外推的条件；它出现时，不要继续用同一套判断，而要重新取数。

### 3. 代入与复算

${formulaBlock}

${formula ? `算「${formula[0]}」时，先按上面的口径给每个变量填数，再手算一遍，最后用表格或代码复算。两次结果不一致时，先查单位、期间和取整规则，不要先怀疑数据源。` : `在「${chapter.title}」里，没有公式时，复算的方法是换一条证据路径：换一个人、换一份原始材料、换一个时间窗口，看结论是否仍然成立。`}

### 4. 改一个条件

把「${chapter.title}」的边界条件提前：如果表格最后一行描述的情况真的发生，原结论会变弱、反转，还是不变？如果答案仍然是“不变”，通常说明这个条件根本没有进入判断。

### 5. 写结论

对「${chapter.title}」，不要只写“成立”或“不成立”。写三句话：在什么条件下成立、在什么条件下失效、失效时损失上限是多少。三句话都要能对应到上面的证据，而不是复述观点。

## 三个失败点

${domain.failures.slice(0, 3).map((item) => `- ${item}`).join('\n') || '- 关键假设不成立。\n- 数据口径不一致。\n- 规则或环境发生变化。'}

「${chapter.title}」的这三个失败点分别对应取数、口径和判断。排查时先定位是哪一层断了，再决定补数据、改口径还是放弃原结论；不要一上来就重算全部数字。

### 6. 复核路径

${brief.check} 换一个人按你的记录重跑，哪一步最可能得到不同结果？把这一步标出来，它就是本算例真正的难点。`;
}

function guidedBody(section, chapter, brief, domain, lab) {
  if (!lab) {
    return `## 跟着做一次

目标：用「${chapter.title}」完成一次最小分析，不求复杂，但每一步都要留下记录。

- [ ] 选一个具体对象，限定一个时间窗口。
- [ ] 写下你要回答的问题：${brief.check}
- [ ] 从${domain.data}里取数，记下来源和更新时间。
- [ ] 写出一个支持结论，再写一个反对结论。
- [ ] 标出你最不确定的一个假设。

## 复核

${brief.boundary} 检查这个条件有没有被记录；没有记录，结论就不能算完成。`;
  }
  return `## 跟着这张实验室任务做：${lab.title}

**本节任务：** ${section.purpose}

**要回答的问题：** ${lab.question}

**材料：** 围绕「${chapter.title}」，需要${lab.materials.join('、')}。

**预计用时：** ${lab.minutes} 分钟；难度：${lab.difficulty}。

${lab.steps.map((step, index) => `### 第 ${index + 1} 步 · ${step.title}\n\n${step.detail}`).join('\n\n')}

## 检查点

| 检查点 | 通过标准 |
| --- | --- |
${lab.checkpoints.map((item) => `| ${item.item} | ${item.standard} |`).join('\n')}

## 交付

${lab.deliverable}。做完后把材料、计算过程和结论放在同一个文件夹里，换一个人要能按记录重跑。

## 卡住时先查什么

如果步骤走不下去，先别换题目。按顺序查三件事：材料是否齐全、口径是否在同一时间窗口、结论有没有被一个未经验证的假设撑住。${brief.boundary} 这个条件尤其要先查，它决定你是在方法内调整，还是该换一种方法。

${brief.check} 把这个问题写在交付物第一页，完成后再回答一次；两次答案不一致的地方，就是本节真正学到的东西。

${brief.mistake} 如果记录里出现这种判断，回到对应步骤补一条反例，不要用更复杂的计算掩盖它。`;
}

function independentBody(chapter, brief, domain, lab) {
  const rubric = lab?.rubric ?? [
    { dimension: '问题定义', weight: '20%', standard: '具体、可回答、有决策指向' },
    { dimension: '数据与口径', weight: '25%', standard: '来源可追溯、口径一致' },
    { dimension: '算账', weight: '25%', standard: '成本与风险都进入计算' },
    { dimension: '反例', weight: '15%', standard: '能主动推翻自己' },
    { dimension: '复盘', weight: '15%', standard: '区分事实、推断和运气' },
  ];
  return `## 这次不给你步骤

**任务：** 围绕「${chapter.title}」独立完成一次能复核的分析。题目：${lab?.question ?? `在「${chapter.title}」里，哪一个判断最容易被数据看错？你用什么证据纠正？`}

**交付物：** ${lab?.deliverable ?? '一页纸、一张算账表、三条反方意见和一段复盘'}。

**必须处理的反例：** ${brief.boundary} 你的结论要在这个条件下重新检查一次，并写清损失上限。

## 提交前自检

1. 问题是否具体到「${chapter.title}」的某个对象，而不是一句泛泛的判断？
2. 数据来源、更新时间和字段口径能追溯吗？
3. 投入、收益、成本、风险都进入同一张表了吗？
4. 三条反方意见各自在什么条件下成立？
5. 复盘能区分事实、推断和运气吗？
6. 换一个人按记录能重跑吗？

## 三个必须写进报告的反例

1. **口径反例**：把时间窗口换掉，或者把单位从百分比换成百分点，结论是否还成立？
2. **成本反例**：${domain.cost}里最容易漏掉哪一项？把它补上，净结果会不会反转？
3. **边界反例**：${brief.boundary} 这个条件出现时，你的动作和损失上限分别是什么？

这三条围绕「${chapter.title}」的反例不是附录，而是正文的一部分。缺一个，报告就只是单向论证。

## 提交格式

| 部分 | 最少内容 | 复核方式 |
| --- | --- | --- |
| 问题 | 一个具体对象、一个时间窗口、一个决策 | 别人能复述出你究竟在回答什么 |
| 数据 | 来源、更新时间、字段口径、缺失处理 | 每个关键数字能回到原始材料 |
| 计算 | 中间步骤、成本项、单位换算 | 换一个人能重算出同一结果 |
| 反例 | 三条能推翻结论的条件 | 每条都对应一个可观察信号 |
| 复盘 | 事实、推断、运气分开写 | 下一次知道只改哪一条规则 |

## 评分标准

| 维度 | 权重 | 满分表现 |
| --- | --- | --- |
${rubric.map((item) => `| ${item.dimension} | ${item.weight} | ${item.standard} |`).join('\n')}

> 「${chapter.title}」60 分及格：链条完整；80 分良好：有反例和成本；90 分以上：换一段样本仍然成立。`;
}

function caseBody(chapter, anchor, brief, chapterCases) {
  if (!chapterCases.length) {
    return `## 案例怎么拆

这一节不替你编一个“成功故事”。给你一个拆案例的框架，你拿「${chapter.title}」的真实材料往里填。

- 正例：${anchor?.name ?? chapter.title} 在什么条件下起了作用？
- 反例：${anchor?.name ?? chapter.title} 的逻辑在哪里断掉？
- 失败案例：${chapter.title} 的错误通常不是单点，先找主因，再找放大器。

## 复核

${brief.check} 你的案例要能回答这个问题，而不只是复述结果。`;
  }
  const renderCase = (item) => `### ${item.type}：${item.title}

- **情景**：${item.setting}
- **决策**：${item.decision}
- **证据**：${item.evidence.join('；')}。
- **结果**：${item.outcome}
- **复盘**：${item.review.join('；')}。
- **追问**：${item.question}`;
  return `## 三张案例卡

三张卡围绕同一个判断：${brief.core} 下面分别练正例、反例和失败案例；读完先合上页面，自己复述一遍再对照。

${chapterCases.map(renderCase).join('\n\n')}

## 复盘要求

复盘不是写读后感。先回答：案例里的关键条件是否真的成立，证据能不能支持因果判断，结果有没有被运气放大？再把${brief.mistake}这个误读放进去检查一次，最后写清${brief.boundary}这个条件出现时，结论会怎样变化。`;
}

function decisionBody(chapter, brief, domain) {
  const chain = domain.chain;
  const first = chain[0] ?? '事实';
  const second = chain[1] ?? '口径';
  const third = chain[2] ?? '成本';
  return `## 决策清单

${brief.mistake} 这张清单先要拦住这个误读。把「${chapter.title}」变成一张能在行动前、行动中或行动后执行的检查表：

- [ ] 我面对的是哪类决策：采用、不采用、继续观察、加码、减码，还是放弃？
- [ ] 我用的指标是否真的回答：${brief.check}
- [ ] 数据来源可靠吗？能不能回到原始公告、报表或成交记录，而不是只看二手摘要？
- [ ] 成本算进去了吗？${domain.cost}会不会把收益吃光？
- [ ] 最坏情况下亏多少？这个损失我承受得起吗？
- [ ] 什么信号出现时，我承认自己在「${chapter.title}」上错了？${brief.boundary}
- [ ] 如果今天不做，机会成本是什么？

## 决策树

\`\`\`
看到信号
  ├─ ${first}的口径一致？ ── 否 → 回到取数
  ├─ ${second}的假设成立？ ── 否 → 重做判断
  ├─ ${third}的成本可覆盖？ ── 否 → 放弃或等待
  └─ 有证伪条件？ ── 是 → 执行，并记录事前假设
\`\`\`

## 三个容易误判的场景

- **把相关当因果**：看到两个量同时变化，就认定其中一个导致另一个；先问有没有第三个共同因素，再问时间顺序是否支持因果方向。
- **把口径当结论**：同一个对象换一个时间窗口或单位，结论可能完全不同；决策前把口径写在纸上。
- **把边界当例外**：${brief.boundary} 发生频率低，不等于可以忽略；它决定最坏损失，而不是平均值。

## 决策记录表

| 字段 | 现在写什么 | 事后怎么用 |
| --- | --- | --- |
| 决策问题 | 具体对象、时间窗口、可选动作 | 防止事后改写问题 |
| 事前假设 | 我认为哪条因果关系成立 | 对照实际偏差 |
| 关键证据 | 支持与反对各一条 | 检查是否选择性取证 |
| 成本上限 | ${domain.cost}的量化值 | 判断收益是否被吃掉 |
| 失效信号 | ${brief.boundary} | 触发退出或重做判断 |
| 复盘结论 | 事实、推断、运气分开 | 下一次只改一条规则 |

## 执行后只记三件事

1. 在「${chapter.title}」里，事前最确信的假设；
2. 实际发生的关键偏差；
3. 下一次只改哪一条规则。

「${chapter.title}」的这三件事写完，才能判断这次决策是流程正确，还是结果碰巧。如果记录里出现“结果好所以流程对”，说明复盘还没有把运气与决策分开。`;
}

function evidenceBody(chapter, brief, lab) {
  const checkpoints = lab?.checkpoints ?? [
    { item: '问题定义', standard: '具体、可回答、有决策指向' },
    { item: '数据来源', standard: '可追溯、可更新' },
    { item: '核算过程', standard: '中间步骤完整、代价显性' },
    { item: '反例', standard: '至少 3 条，能指出失效条件' },
    { item: '复盘', standard: '区分事实、推断和运气' },
  ];
  const evidenceAnchor = brief.check;
  const nextChapterTitle = null;
  return `## 交一份能被复核的证据

本章的核心判断是：${brief.core} 不要用“我懂了”结案，交一份别人能重跑的证据包，把本节任务做成可检查的记录。

**交付物：** ${lab?.deliverable ?? '一页纸、一张算账表、三条反方意见和一段复盘'}。

| 证据 | 形式 | 通过标准 |
| --- | --- | --- |
${checkpoints.map((item) => `| ${chapter.title}·${item.item} | 记录/表格/截图 | ${item.standard} |`).join('\n')}

## 证据目录

围绕「${chapter.title}」的可复核证据包至少包含五类材料：原始数据或截图、清洗后的数据表、计算过程、结论与反例、复盘记录。每类材料都要有文件名和日期，版本变化时不要覆盖旧文件，而是新增版本并在复盘里说明改了什么。

${brief.example} 用这个场景检查一次：如果你只交最终结论，复核者能不能仅凭你的文字重建计算？如果不能，缺的就是证据目录里的某一类材料。

## 复核四问

1. ${brief.check}
2. ${brief.mistake} 你的记录里有没有留下能排除这个误读的证据？
3. ${brief.boundary} 如果这个条件出现，你的损失上限是多少？
4. 换一个人按你的记录重跑，哪一步最可能得到不同结果？

## 完成标准

- 换一个人按你的记录能重算。
- 你能主动说出什么情况会让自己错。
- 换一个对象或时间段，方法仍然成立。
- 文件名、日期和版本写清楚，三个月后还能找到。
- 数据截图和计算表放在同一个文件夹里，别只留一句话结论。

> ${chapter.code === 'C10.10' ? '做完这一节，回到毕业项目页，把证据包与答辩记录归档。' : '做完这一节，回到本章目录，把结果记进学习进度。'}`;
}

export function renderSection(payload) {
  const { chapter, section, anchor, related, brief, domain, formula, lab, chapterCases } = payload;
  let body = '';
  switch (section.role) {
    case 'pre-test':
      body = preTestBody(section, chapter, anchor, related, brief, domain);
      break;
    case 'concept':
      body = conceptBody(chapter, anchor, related, brief, domain);
      break;
    case 'mechanism':
      body = mechanismBody(chapter, brief, domain);
      break;
    case 'formula':
      body = formulaBody(chapter, section, anchor, related, brief, domain, formula);
      break;
    case 'worked-example':
      body = workedExampleBody(chapter, brief, domain, formula, anchor);
      break;
    case 'guided-practice':
      body = guidedBody(section, chapter, brief, domain, lab);
      break;
    case 'independent-practice':
      body = independentBody(chapter, brief, domain, lab);
      break;
    case 'case':
      body = caseBody(chapter, anchor, brief, chapterCases);
      break;
    case 'decision':
      body = decisionBody(chapter, brief, domain);
      break;
    case 'evidence':
      body = evidenceBody(chapter, brief, lab);
      break;
    default:
      body = `## ${section.roleLabel}\n\n${section.purpose}`;
  }
  return body.replace(/([。！？；：]) +(?=[\u4e00-\u9fa5「（])/g, '$1');
}
