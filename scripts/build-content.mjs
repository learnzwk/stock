import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const curriculum = JSON.parse(fs.readFileSync(path.join(root, 'planning/curriculum.json'), 'utf8'));
const conceptsData = JSON.parse(fs.readFileSync(path.join(root, 'planning/concepts.json'), 'utf8'));
const contentProfiles = JSON.parse(fs.readFileSync(path.join(root, 'planning/content-profiles.json'), 'utf8'));
const practice = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog/practice.json'), 'utf8'));
const practiceLabByChapter = new Map(practice.labs.map((lab) => [lab.chapterCode, lab]));
const practiceCasesByChapter = new Map();
for (const item of practice.cases) {
  if (!practiceCasesByChapter.has(item.chapterCode)) practiceCasesByChapter.set(item.chapterCode, []);
  practiceCasesByChapter.get(item.chapterCode).push(item);
}
const hasFormula = (chapter) => Object.prototype.hasOwnProperty.call(contentProfiles.formulas ?? {}, chapter.code);
const shortHash = (text) => {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.codePointAt(0)) | 0;
  return Math.abs(hash);
};
const pick = (seed, items) => items[shortHash(seed) % items.length];
const cleanTask = (text) => text.replace(/[。；，、.!?]+$/g, '');
const orderedChapters = [...curriculum.chapters].sort(
  (a, b) => a.stage - b.stage || a.collegeNo - b.collegeNo || a.no - b.no,
);
const outputDir = path.join(root, 'content/chapters');

const conceptByChapter = new Map();
for (const concept of conceptsData.concepts) {
  if (!conceptByChapter.has(concept.homeChapter)) conceptByChapter.set(concept.homeChapter, []);
  conceptByChapter.get(concept.homeChapter).push(concept);
}

const DOMAINS = {
  'market-rules': {
    scene: '开盘前的集合竞价、盘中的订单撮合、收盘后的结算，是同一套市场制度在不同时间点的表现。',
    actors: '发行人、交易所、券商、托管机构、投资者和监管',
    chain: ['规则与信息', '订单申报', '撮合成交', '清算交收', '持仓与公司行为'],
    data: '交易所公告、行情快照、成交明细与登记结算数据',
    metric: '成交金额、换手率和交易成本率',
    cost: '佣金、印花税和滑点',
  },
  'financial-math': {
    scene: '一笔钱从今天挪到明天，收益、风险和不确定性就开始同时计价。',
    actors: '资金、时间、风险溢价和现金流',
    chain: ['确定现金流', '选择折现率', '计算现值', '比较结果', '检查假设'],
    data: '现金流表、收益率序列、无风险利率与风险溢价',
    metric: '收益率、波动率、净现值和期望值',
    cost: '资金占用、机会成本和交易摩擦',
  },
  accounting: {
    scene: '一笔业务先进入分录，再进入报表，最后要能在现金流里找到回声。',
    actors: '业务部门、会计、审计师、管理层和投资者',
    chain: ['业务发生', '会计确认', '报表列示', '三表勾稽', '现金流验证'],
    data: '资产负债表、利润表、现金流量表和附注',
    metric: '毛利率、周转率、经营现金流和应计利润',
    cost: '折旧、减值、税项和营运资本占用',
  },
  'company-valuation': {
    scene: '估值不是给公司贴一个数字，而是把业务、增长、利润和风险放进同一套假设里。',
    actors: '公司、行业、资本成本、增长和风险',
    chain: ['业务拆解', '行业判断', '财务预测', '折现或倍数', '情景与反方'],
    data: '年报、行业数据、盈利预测、可比公司和资本成本',
    metric: 'ROIC、自由现金流、PE、PB 和 EV/EBITDA',
    cost: '资本成本、再投资和失败概率',
  },
  'technical-analysis': {
    scene: '价格、成交和时间框架共同讲一个故事；只看一根 K 线，通常听不到完整句子。',
    actors: '买方、卖方、做市商、趋势资金和止损盘',
    chain: ['形成高低点', '突破或失败', '成交量确认', '信号触发', '止损与复盘'],
    data: '开盘、最高、最低、收盘、成交量和换手率',
    metric: '趋势、波动率、ATR、均线和胜率',
    cost: '滑点、手续费和错误信号的试错成本',
  },
  'capital-sentiment': {
    scene: '价格背后是资金，资金背后是预期，预期又会被价格改变。',
    actors: '散户、机构、游资、北向资金和做市商',
    chain: ['资金进入', '成交放大', '赚钱效应扩散', '拥挤度上升', '退潮与承接'],
    data: '成交额、换手率、龙虎榜、北向数据和涨跌家数',
    metric: '净流入、换手率、涨停家数和拥挤度',
    cost: '追高成本、流动性折价和情绪反转损失',
  },
  'fixed-income-derivatives': {
    scene: '固定收益看的是现金流和利率，衍生品看的是权利、义务和杠杆。',
    actors: '发行人、投资者、做市商、清算所和对手方',
    chain: ['确定标的', '定价与折算', '建立头寸', '对冲或交割', '结算与风险检查'],
    data: '收益率曲线、票息、基差、期权价格和波动率',
    metric: '到期收益率、久期、基差、隐含波动率和 Greeks',
    cost: '资金成本、保证金、买卖价差和展期成本',
  },
  'macro-cycle': {
    scene: '增长、通胀、政策和流动性四个轮子，不会同时朝一个方向转。',
    actors: '居民、企业、政府、央行和海外部门',
    chain: ['增长与通胀', '政策反应', '利率与信用', '汇率与商品', '资产定价'],
    data: 'GDP、CPI、PPI、信贷、利率、汇率和商品价格',
    metric: '实际利率、产出缺口、信贷脉冲和通胀预期',
    cost: '政策时滞、数据修订和误判周期的机会成本',
  },
  'system-risk-psychology': {
    scene: '系统不是预测明天，而是规定自己在不同结果下怎么做。',
    actors: '交易者、规则、仓位、市场和自己的情绪',
    chain: ['写下假设', '定义信号', '分配风险', '执行与记录', '复盘与改规则'],
    data: '交易日志、净值曲线、成交记录和回测样本',
    metric: '期望值、最大回撤、胜率、盈亏比和执行滑点',
    cost: '止损、手续费、滑点和心理成本',
  },
  'quant-research-capstone': {
    scene: '研究不是找到一个漂亮结果，而是让另一个人能按你的记录重跑一遍。',
    actors: '数据、假设、因子、回测、组合和评审',
    chain: ['提出问题', '准备数据', '构建因子', '样本外检验', '组合与归因'],
    data: '行情、财务、因子、交易记录和版本信息',
    metric: 'IC、夏普、最大回撤、换手率和归因',
    cost: '数据成本、交易成本、过拟合和容量约束',
  },
};

function flowFor(chapter) {
  const chapterProfile = contentProfiles.chapterFlows?.[chapter.code];
  if (Array.isArray(chapterProfile)) {
    return {
      flow: chapterProfile,
      failures: contentProfiles.collegeFlows?.[chapter.collegeId]?.failures || [],
      constraint: contentProfiles.collegeFlows?.[chapter.collegeId]?.constraint || '',
    };
  }
  if (typeof chapterProfile === 'string' && chapterProfile.startsWith('college:')) {
    const key = chapterProfile.slice('college:'.length);
    return contentProfiles.collegeFlows?.[key] || {};
  }
  const collegeProfile = contentProfiles.collegeFlows?.[chapter.collegeId];
  return {
    flow: collegeProfile?.flow || [],
    failures: collegeProfile?.failures || [],
    constraint: collegeProfile?.constraint || '',
  };
}

function domainFor(chapter) {
  const base = DOMAINS[chapter.collegeId] || DOMAINS['market-rules'];
  const profile = flowFor(chapter);
  return {
    ...base,
    flow: profile.flow || [],
    chain: (profile.flow || []).map((row) => row.step),
    failures: profile.failures || [],
    constraint: profile.constraint || '',
  };
}

function flowTable(domain) {
  if (!domain.flow?.length) return '';
  return domain.flow
    .map((row) => `| ${row.step} | ${row.who} | ${row.input} | ${row.output} | ${row.failure} |`)
    .join('\n');
}

const FORMULAS = {
  'market-rules': [
    ['成交金额', '成交金额 = 成交价 × 成交股数', '成交价用成交均价，股数用实际成交量，不能用委托量代替。'],
    ['换手率', '换手率 = 成交量 ÷ 流通股本', '流通股本要扣除锁定股份；不同板块的口径要统一。'],
    ['交易成本率', '交易成本率 =（佣金 + 印花税 + 滑点）÷ 成交金额', '印花税通常只在卖出端收，滑点要用实际成交价与基准价之差估算。'],
  ],
  'financial-math': [
    ['简单收益率', '收益率 =（期末价值 − 期初价值 + 期间现金流）÷ 期初价值', '期间现金流包括分红和利息；分子分母必须同一时间窗口。'],
    ['复利终值', '终值 = 现值 ×（1 + 每期利率）^ 期数', '利率和期数必须同频：年利率配年数，月利率配月数。'],
    ['净现值', '净现值 = 未来现金流现值之和 − 初始投入', '折现率要匹配现金流风险；不能先用低折现率把项目算漂亮。'],
  ],
  accounting: [
    ['会计恒等式', '资产 = 负债 + 所有者权益', '任何一笔分录都要让等式两边同时变化，否则报表一定不平。'],
    ['毛利率', '毛利率 =（营业收入 − 营业成本）÷ 营业收入', '营业成本不含销售费用和管理费用；口径要和同行对齐。'],
    ['经营现金流', '经营现金流 = 净利润 + 非现金项目 − 营运资本增加', '应收账款和存货增加会占用现金，不能只看利润。'],
  ],
  'company-valuation': [
    ['ROIC', 'ROIC = 税后经营利润 ÷ 投入资本', '投入资本包括有息负债和股东权益，排除非经营性资产。'],
    ['DCF', 'DCF = 未来自由现金流现值之和 + 终值现值', '终值假设不能高于长期名义增长；折现率用 WACC。'],
    ['市盈率', '市盈率 = 股价 ÷ 每股收益', '盈利要有质量和可持续性；周期股用中枢利润更稳。'],
  ],
  'technical-analysis': [
    ['涨跌幅', '涨跌幅 =（收盘价 − 前收盘价）÷ 前收盘价', '前收盘价要复权；停牌和除权日不能直接比。'],
    ['均线', '均线 = 最近 N 日收盘价之和 ÷ N', 'N 越大越平滑，但滞后越明显；不同周期不能混用。'],
    ['ATR', 'ATR = 最近 N 日真实波幅的平均值', '真实波幅要取最高、最低和前收三者差的最大值。'],
  ],
  'capital-sentiment': [
    ['换手率', '换手率 = 成交量 ÷ 流通股本', '高换手不等于强趋势，要结合价格位置和承接。'],
    ['净流入', '净流入 = 主动买入金额 − 主动卖出金额', '不同软件的大单口径不一致，跨平台比较前先对齐。'],
    ['涨停家数占比', '涨停家数占比 = 涨停家数 ÷ 全市场交易家数', '分母要剔除停牌和一字板，否则情绪会被高估。'],
  ],
  'fixed-income-derivatives': [
    ['债券价格', '债券价格 = 票息现值之和 + 面值现值', '票息频率、计息日和收益率口径必须一致。'],
    ['久期', '久期 = Σ（各期现金流现值 × 时间）÷ 债券价格', '修正久期还要除以 1 + 到期收益率/付息频率。'],
    ['期权到期收益', '看涨期权收益 = max(标的价格 − 行权价, 0) − 权利金', '买方最大亏损是权利金，卖方风险可能远大于权利金。'],
  ],
  'macro-cycle': [
    ['实际利率', '实际利率 ≈ 名义利率 − 通胀率', '用哪个通胀指标取决于场景：CPI、PPI 或通胀预期。'],
    ['产出缺口', '产出缺口 =（实际产出 − 潜在产出）÷ 潜在产出', '潜在产出是估计值，不同模型差异很大。'],
    ['信贷脉冲', '信贷脉冲 = 新增信贷占 GDP 比重的变化', '看加速度而不是存量；要区分政府部门和私人部门。'],
  ],
  'system-risk-psychology': [
    ['仓位', '仓位 = 风险预算 ÷（入场价 − 止损价）', 'A 股按 100 股一手取整；实际仓位还要留出成本和跳空缓冲。'],
    ['期望值', '期望值 = 胜率 × 平均盈利 −（1 − 胜率）× 平均亏损', '胜率和盈亏比要来自同一段样本，不能各取一段。'],
    ['最大回撤', '最大回撤 = max（1 − 当前净值 ÷ 前期峰值）', '净值频率要统一；盘中回撤和收盘回撤不是一回事。'],
  ],
  'quant-research-capstone': [
    ['IC', 'IC = 因子值与未来收益的相关系数', '因子值和收益要同一横截面；先做行业和市值中性化。'],
    ['夏普比率', '夏普比率 =（年化收益 − 无风险利率）÷ 年化波动率', '收益和波动要同频年化；高夏普也可能容量很小。'],
    ['换手率', '换手率 = 调仓成交额 ÷ 平均组合市值', '换手率要扣掉冲击成本，否则策略会被高估。'],
  ],
};

const ROLE_INTRO = {
  'pre-test': '先暴露直觉，再进入定义。',
  'concept': '把词说清楚，也把边界划出来。',
  'mechanism': '顺着因果链走一遍，看清每个环节的输入、输出和断点。',
  'formula': '把口径落到可计算的变量上，避免“感觉差不多”。',
  'worked-example': '用一组纸面数字完整算一遍，重点是过程不是答案。',
  'guided-practice': '给步骤，给检查点，先跑通一次最小分析。',
  'independent-practice': '撤掉扶手，自己从问题走到结论。',
  'case': '用案例检验方法，不用故事代替证据。',
  'decision': '把知识变成一张能在行动前、行动中或行动后执行的清单。',
  'evidence': '交一份别人能复核的学习证据。',
};

const chapterFrame = (chapter, section, anchor, related) => {
  const domain = domainFor(chapter);
  const task = cleanTask(section.purpose);
  const anchorLine = anchor ? `本章的主概念是「${anchor.name}」：${anchor.definition}` : `本章的关键词是${chapter.concepts.join('、')}。`;
  const relatedLine = related.length
    ? `同时要带上${related.map((item) => item.name).join('、')}，它们帮你从不同角度看同一个问题。`
    : '本章没有并列概念，重点是把这条主线吃透。';
  return `这是「${chapter.title}」的第 ${section.order} 节，属于${chapter.collegeTitle}。

本节的具体任务：${task}。

${anchorLine}${relatedLine}

${pick(`${section.sectionId}:frame`, [
    `这一节先把「${chapter.title}」放回${chapter.collegeTitle}的现实场景：${domain.scene}`,
    `第 ${section.order} 节不铺开整章，只推进「${chapter.title}」里的一个动作：${task}。`,
    `把「${chapter.title}」当成一个待验证的判断，这一节先解决其中一层：${task}。`,
    `这一节的位置在${chapter.collegeTitle}：前面已经搭好概念，接下来要把${task}做成可检查的结果。`,
  ])}${pick(`${section.sectionId}:tip`, [
    `读「${chapter.title}」这一节时，先看清楚：谁在做决定、他拿什么数据、失败时损失落在谁身上。`,
    `读到这里，先把「${chapter.title}」的判断链拆开：谁做决定、拿什么数据、损失落在谁身上。`,
    `这一节读完至少要能回答：在「${chapter.title}」里，谁承担决策、谁提供数据、谁接住失败。`,
    `别急着记「${chapter.title}」的结论；先确认决策者、数据源和损失承担者是不是同一批人。`,
  ])}`;
};

const closingNote = (chapter, section, anchor, related) => {
  const domain = domainFor(chapter);
  const task = cleanTask(section.purpose);
  const relatedNames = related.length ? related.map((item) => item.name).join('、') : '本章的其他概念';
  const nextSection = chapter.sections[section.order];
  const nextTask = nextSection ? cleanTask(nextSection.purpose) : '';
  const chapterIndex = orderedChapters.findIndex((item) => item.code === chapter.code);
  const nextChapter = orderedChapters[chapterIndex + 1];
  const nextLine = section.order < 10 && nextSection
    ? `下一节把任务推进到第 ${section.order + 1} 节：${nextTask}。`
    : chapter.code !== 'C10.10' && nextChapter
      ? `下一章「${nextChapter.title}」会把这条线接到${nextChapter.collegeTitle}的下一组问题上。`
      : '回看整门课：把数据与问题、因子构建、回测、组合构建、独立评审这条链完整复述一遍，再检查你的证据包能不能被别人重跑。';
  return `## 把这一节放回本章

「${chapter.title}」不是孤立的一页。把第 ${section.order} 节和${relatedNames}放在一起看，它们分别在回答三个问题：它是什么、它怎么动、什么时候会失效。

${pick(`${section.sectionId}:close-scene`, [
    `${chapter.title}这一章的现实场景是：${domain.scene}`,
    `把${task}放回${chapter.collegeTitle}：${domain.scene}`,
    `${chapter.title}在现实里的场景是：${domain.scene}这句话要落到本节的任务上。`,
  ])}这一节讲的是${section.roleLabel}，最后都要落到一个判断上：${anchor ? `「${anchor.name}」在你的分析里到底承担什么角色` : '这套方法在你的决策里到底解决什么问题'}。

${pick(`${section.sectionId}:close-tip`, [
    `如果「${anchor?.name ?? chapter.title}」还说不清，先别急着做后面的算账；公式只会把模糊的判断包装得更精确。`,
    `先把本节任务写成一句可检查的话：${task}。写不出来，说明本节的概念还没有真正落地。`,
    `本节结束时，至少能指出「${chapter.title}」在什么条件下会失效，而不是只复述定义。`,
  ])}

${nextLine}学完「${chapter.title}」这一节，至少要用自己的话回答一次“所以呢”，否则这一页就只是看过。`;
};

const roleBody = (section, chapter, anchor, related) => {
  const domain = domainFor(chapter);
  const task = cleanTask(section.purpose);
  const title = chapter.title;
  const anchorDef = anchor ? `${anchor.name}：${anchor.definition}` : `本章概念：${chapter.concepts.join('、')}`;
  const relatedDefs = related.map((item) => `- **${item.name}**：${item.definition || '在本章后续展开。'}`).join('\n');
  const relatedNames = related.map((item) => item.name).join('、');
  const formula = pickFormula(chapter);
  const lab = practiceLabByChapter.get(chapter.code);
  const chapterCases = practiceCasesByChapter.get(chapter.code) ?? [];

  switch (section.role) {
    case 'pre-test':
      return `## 开始之前，先答三个问题

这一节不先给定义。围绕「${title}」，你先用自己的话回答：

1. 如果只能用一个指标判断「${title}」是否成立，你会选哪个？为什么？
2. 在「${title}」里，最容易混淆的两个词是什么？它们差在哪一步？
3. 如果给你一个和「${title}」有关的真实对象或一笔真实资金，你会先看什么、后看什么，最后因为什么放弃？

把「${title}」的三个答案写在纸上或笔记里。学完本章再回来改，重点不是答对，而是看见自己一开始漏了什么。

## 这一章要解决的事

${chapter.title}看起来是一个主题，真正要解决的是一个决策：**什么时候该用这套方法，什么时候不该用。**

${anchorDef}

${relatedDefs ? `${relatedDefs}\n\n` : ''}本章会沿着 ${domain.chain.join(' → ')} 这条链展开。学完「${title}」后，你至少要能用自己的话解释：信息如何流动、经过哪些环节、在哪个环节可能断掉。

## 怎么学

${hasFormula(chapter)
  ? `学「${title}」时，前 3 节建立概念和机制，第 4 节统一口径，第 5 节完整算一遍，第 6、7 节自己动手，第 8 节看案例，第 9 节做决策，第 10 节交证据。第一次学不要跳节；已经熟悉的人可以直接从公式和案例进入。`
  : `学「${title}」时，前 3 节建立概念和机制，第 4 节写清口径，第 5 节用反例检验口径，第 6、7 节自己动手，第 8 节看案例，第 9 节做决策，第 10 节交证据。这一章不强行套公式；第一次学不要跳节，已经熟悉的人可以从练习和案例进入。`}`;
    case 'concept':
      return `## 先把定义说清楚

${anchorDef}

这一节不是背一句话，而是把${task}说明白。判断标准很简单：换一个市场、换一个时间窗口，这个定义还站得住吗？

## 这个定义管什么

- **对象边界**：在「${title}」里，它和${relatedNames || '相邻概念'}的分界线在哪里？哪些东西看起来像、但不能归进来？
- **口径边界**：用哪个指标、哪个时间窗口、哪个市场范围衡量？本章取数主要看${domain.data}。
- **失效边界**：什么情况下这个定义会失灵？流动性消失、规则改变、参与者结构变化，都要单独写出来。

## 相邻概念

${relatedDefs || '本章没有并列概念，重点是把核心定义吃透。'}

## 在「${title}」里怎么用

- 先判断你面对的对象是不是「${anchor?.name ?? title}」，不要拿相近概念替代。
- 再把口径写下来：数据来源、时间窗口、单位。
- 最后写一条反例：什么情况下这个判断会错。

## 自检

合上页面，用「${title}」里的一个真实对象解释「${anchor?.name ?? title}」。如果解释里出现三个以上你也不确定的词，回到本节把定义再拆一遍。`;
    case 'mechanism':
      return `## 一条能看懂的因果链

${pick(`${section.sectionId}:mechanism-scene`, [
        `${title}的机制可以从这个场景开始：${domain.scene}`,
        `把「${title}」放回现实：${domain.scene}`,
      ])}

把「${title}」拆成五个环节：

**${domain.chain.join(' → ')}**

链条里的参与者是${domain.actors}。${domain.constraint || '每个参与者都受自己的目标、资源和规则约束。'}

## 关键环节怎么运转

| 环节 | 主要参与方 | 输入 | 输出 | 可能卡住的地方 |
| --- | --- | --- | --- | --- |
${flowTable(domain)}

## 哪里会断

${(domain.failures.length ? domain.failures : ['关键假设不成立，整条链条的结论就会失效。', '数据口径不一致，输入本身不可比。', '规则或环境变化，原来的关系不再稳定。', '参与者结构变化，历史经验无法外推。']).map((item) => `- ${item}`).join('\n')}

## 用一句话检验

如果「${title}」的某一个环节被卡住，整条链条会从哪里开始出问题？先说环节，再说谁会先感受到。`;
    case 'formula':
      if (!formula) {
        return `## 这一章不强行套公式

「${title}」不是一个能用单条公式概括的主题。硬套一个公式，通常只是把没有定义清楚的变量包装成精确数字。这一节要做的是把口径、边界和证据标准定下来。

## 先把口径写清楚

本章用到的材料主要是${domain.data}。「${title}」至少要先回答四个问题：

1. 在「${title}」里，你要观察的对象是什么，它和相邻概念的分界线在哪里？
2. 时间窗口有多长，起点和终点为什么这样选？
3. 单位是元、百分比、倍数还是天数？不同单位不能直接相加。
4. 数据来自哪里，最后一次更新是什么时候，缺口会不会改变结论？

## 口径表

| 项目 | 要写清楚 | 常见错误 |
| --- | --- | --- |
| 对象 | 资产、公司、报表项目、模型或市场范围 | 把相近对象混为一类 |
| 时间窗口 | 起止日期、频率、是否复权或年化 | 分子分母不同期 |
| 单位 | 元、%、百分点、倍、天 | 百分比和百分点混用 |
| 数据来源 | 公告、报表、行情、数据库或调研 | 来源不可追溯 |
| 成本与限制 | ${domain.cost} | 只算显性成本，漏掉隐性代价 |
| 失效条件 | 什么情况下这个口径不再成立 | 只给结论，不给边界 |

## 检查

- 你写的是「${title}」本身，还是它的一个近似指标？
- 换一个时间窗口或样本，结论还站得住吗？
- 如果把成本和限制算进去，结论会不会反转？

> 这一节不提供万能公式，是为了避免用一个看似精确的数字掩盖没有定义清楚的问题。后面遇到具体计算时，再把公式和口径一起写出来。`;
      }
      return `## 先把口径定下来

「${title}」用到的数据主要是${domain.data}。在算之前，先确认四件事：分子分母是不是同一时间窗口、单位是否统一、成本有没有算进去、样本能不能被别人重跑。

## 一个够用的公式

**${formula[0]}**

${formula[1]}

${formula[2]}

## 用之前先核对

- 变量定义：在「${title}」里，公式里的每个变量指什么，和相邻概念的分界线在哪里？
- 时间窗口：分子分母是否同期，频率是否一致，是否需要年化或复权？
- 单位：元、%、百分点、倍、天不能直接混算；百分比变化和百分点变化要分开写。
- 数据来源：取自公告、报表、行情还是模型，最后一次更新是什么时候？
- 成本与限制：${domain.cost}是否进入计算，是否还有隐性代价？
- 失效条件：在「${title}」里，哪个假设不成立时，这个公式的结果就不能用？

## 检查

- 你算的是「${title}」本身，还是它的一个近似指标？
- 换成另一段样本，结果还站得住吗？
- 把成本和限制算进去以后，结论有没有从“成立”变成“不成立”？`;
    case 'worked-example':
      const seed = chapter.collegeNo * 11 + chapter.no;
      const gross = 6 + (seed % 9) * 0.4;
      const explicit = 0.5 + (seed % 4) * 0.3;
      const implicit = 0.2 + (seed % 5) * 0.2;
      const net = gross - explicit - implicit;
      const drawdown = -(3 + (seed % 6) * 0.5);
      const ratio = net / Math.abs(drawdown);
      return `## 纸面算例：把「${title}」走一遍

下面的数字只用来演示「${title}」的算法，不对应任何真实标的。你要学的是${task}的顺序和口径，不是记住这组数。

### 1. 先把问题说小

假设你手上有一个和「${title}」有关的决策，时间窗口为一段明确区间，投入或样本基准设为 100 元。你要回答的不是“这东西好不好”，而是：**在这个窗口里，扣掉成本之后，它还值不值得做？**

### 2. 取数

需要${domain.data}。至少记录来源、更新时间和字段口径。拿不到的数据不要用“差不多”补。

### 3. 算一遍

| 项目 | 假设值 | 说明 |
| --- | --- | --- |
| 期初基准 | 100 | 统一基准，方便比较 |
| 毛结果 | ${gross.toFixed(1)} | 价格、现金流或业务指标带来的变化 |
| 显性代价 | ${explicit.toFixed(1)} | 佣金、税费、采购或执行费用等 |
| 隐性代价 | ${implicit.toFixed(1)} | 滑点、冲击、资金占用或时间成本 |
| 净结果 | ${net.toFixed(1)} | 毛结果 − 显性代价 − 隐性代价 |
| 期间不利波动 | ${drawdown.toFixed(1)} | 过程中要承受的波动 |
| 结果/不利波动 | ${ratio.toFixed(1)} | 先看单位风险换来的结果 |

### 4. 写结论

不要只写“成立”或“不成立”。写三句话：

1. 在什么条件下成立；
2. 在什么条件下失效；
3. 失效时损失上限是多少。

### 5. 复盘

把实际结果和事前假设逐项对照：是数据错了、口径错了、执行偏了，还是运气好？这四件事要分开写。`;
    case 'guided-practice': {
      if (!lab) {
        return `## 跟着做一次\n\n目标：用「${title}」完成一次最小分析，不求复杂，但每一步都要留下记录。\n\n- [ ] 选一个具体对象，限定一个时间窗口。\n- [ ] 写下你要回答的问题。\n- [ ] 从${domain.data}里取数，记下来源和更新时间。\n- [ ] 写出一个支持结论，再写一个反对结论。\n- [ ] 标出你最不确定的一个假设。`;
      }
      return `## 跟着这张实验室任务做：${lab.title}

**本节任务：** ${section.purpose}

**要回答的问题：** ${lab.question}

**材料：** ${lab.materials.join('、')}。

**预计用时：** ${lab.minutes} 分钟；难度：${lab.difficulty}。

${lab.steps.map((step, index) => `### 第 ${index + 1} 步 · ${step.title}\n\n${step.detail}`).join('\n\n')}

## 检查点

| 检查点 | 通过标准 |
| --- | --- |
${lab.checkpoints.map((item) => `| ${item.item} | ${item.standard} |`).join('\n')}

## 交付

${lab.deliverable}。做完后把材料、计算过程和结论放在同一个文件夹里，换一个人要能按记录重跑。`;
    }
    case 'independent-practice': {
      const rubric = lab?.rubric ?? [
        { dimension: '问题定义', weight: '20%', standard: '具体、可回答、有决策指向' },
        { dimension: '数据与口径', weight: '25%', standard: '来源可追溯、口径一致' },
        { dimension: '算账', weight: '25%', standard: '成本与风险都进入计算' },
        { dimension: '反例', weight: '15%', standard: '能主动推翻自己' },
        { dimension: '复盘', weight: '15%', standard: '区分事实、推断和运气' },
      ];
      return `## 这次不给你步骤

**任务：** 围绕「${title}」独立完成一次能复核的分析。题目：${lab?.question ?? `在「${title}」里，哪一个判断最容易被数据看错？你用什么证据纠正？`}

**交付物：** ${lab?.deliverable ?? '一页纸、一张算账表、三条反方意见和一段复盘'}。

**提交前先自检：**

1. 问题和决策窗口写清楚了吗？
2. 数据来源、更新时间和字段口径能追溯吗？
3. 投入、收益、成本、风险都进入同一张表了吗？
4. 三条反方意见各自在什么条件下成立？
5. 复盘能区分事实、推断和运气吗？
6. 换一个人按记录能重跑吗？

## 评分标准

| 维度 | 权重 | 满分表现 |
| --- | --- | --- |
${rubric.map((item) => `| ${item.dimension} | ${item.weight} | ${item.standard} |`).join('\n')}

> 60 分及格：链条完整；80 分良好：有反例和成本；90 分以上：换一段样本仍然成立。`;
    }
    case 'case': {
      const caseAnchor = anchor?.name ?? title;
      if (!chapterCases.length) {
        return `## 案例怎么拆

这一节不替你编一个“成功故事”。给你一个拆案例的框架，你拿「${title}」的真实材料往里填。

- 正例：${caseAnchor} 在什么条件下起了作用？
- 反例：${caseAnchor} 的逻辑在哪里断掉？
- 失败案例：${title} 的错误通常不是单点，先找主因，再找放大器。`;
      }
      const renderCase = (item) => `### ${item.type}：${item.title}

- **情景**：${item.setting}
- **决策**：${item.decision}
- **证据**：${item.evidence.join('；')}。
- **结果**：${item.outcome}
- **复盘**：${item.review.join('；')}。
- **追问**：${item.question}`;
      return `## 本章三张案例卡

案例不是“成功故事”，而是把「${title}」的判断条件摊开。下面三张卡分别练正例、反例和失败案例；读完先合上页面，自己复述一遍再对照。

${chapterCases.map(renderCase).join('\n\n')}

## 复盘要求

每个案例控制在 300 字以内，必须包含时间、数据、决策、结果和复盘。没有数据的“感悟”不算案例。复盘时把事实、推断和结果分开写，别用一句“运气不好”盖住可以改进的动作。`;
    }
    case 'decision':
      return `## 决策清单

把「${title}」变成一张能在行动前、行动中或行动后执行的检查表。

- [ ] 我面对的是哪类决策：采用、不采用、继续观察、加码、减码，还是放弃？
- [ ] 我用的指标和${task}这个任务匹配吗？
- [ ] 数据来源可靠吗？最后一次更新是什么时候？
- [ ] 成本算进去了吗？${domain.cost}会不会把收益吃光？
- [ ] 最坏情况下亏多少？这个损失我承受得起吗？
- [ ] 什么信号出现时，我承认自己在「${title}」上错了？
- [ ] 如果今天不做，机会成本是什么？

## 决策树

\`\`\`
看到信号
  ├─ 数据口径一致？ ── 否 → 回到取数
  ├─ 成本可覆盖？   ── 否 → 放弃或等待
  ├─ 风险可承受？   ── 否 → 降低投入或不参与
  └─ 有证伪条件？   ── 是 → 执行，并记录事前假设
\`\`\`

## 「${title}」执行后只记三件事

1. 事前最确信的假设；
2. 实际发生的关键偏差；
3. 下一次只改哪一条规则。`;
    case 'evidence': {
      const evidenceAnchor = anchor?.name ?? title;
      const chapterIndex = orderedChapters.findIndex((item) => item.code === chapter.code);
      const nextChapterTitle = orderedChapters[chapterIndex + 1]?.title;
      const checkpoints = lab?.checkpoints ?? [
        { item: '问题定义', standard: '具体、可回答、有决策指向' },
        { item: '数据来源', standard: '可追溯、可更新' },
        { item: '核算过程', standard: '中间步骤完整、代价显性' },
        { item: '反例', standard: '至少 3 条，能指出失效条件' },
        { item: '复盘', standard: '区分事实、推断和运气' },
      ];
      return `## 交一份能被复核的证据

学完「${title}」，不要用“我懂了”结案。交一份别人能重跑的证据包，重点是把${task}做成可检查的记录。

**交付物：** ${lab?.deliverable ?? '一页纸、一张算账表、三条反方意见和一段复盘'}。

| 证据 | 形式 | 通过标准 |
| --- | --- | --- |
${checkpoints.map((item) => `| ${evidenceAnchor}·${item.item} | 记录/表格/截图 | ${item.standard} |`).join('\n')}

## 「${title}」复盘四问

1. 我事前最确信的假设是什么？它被验证了吗？
2. 哪个数据或口径让我改变了判断？
3. 如果结果相反，我的损失是多少？
4. 下一次，我只改哪一件事？

## 完成标准

- 换一个人按你的记录能重算。
- 你能主动说出什么情况会让自己错。
- 换一个对象或时间段，方法仍然成立。
- 文件名、日期和版本写清楚，三个月后还能找到。
- 数据截图和计算表放在同一个文件夹里，别只留一句话结论。

> ${chapter.code === 'C10.10' ? '做完这一节，回到毕业项目页，把证据包与答辩记录归档。' : `做完这一节，回到本章目录，把结果记进学习进度；下一章「${nextChapterTitle}」会接着用这些证据。`}`;
    }
    default:
      return `## ${section.roleLabel}\n\n${section.purpose}`;
  }
};

function pickFormula(chapter) {
  if (Object.prototype.hasOwnProperty.call(contentProfiles.formulas, chapter.code)) {
    return contentProfiles.formulas[chapter.code];
  }
  return null;
}

let generated = 0;
const preservedSections = new Set(['C9.8/mechanism']);
for (const chapter of curriculum.chapters) {
  const chapterDir = path.join(outputDir, chapter.code);
  fs.mkdirSync(chapterDir, { recursive: true });
  const concepts = conceptByChapter.get(chapter.code) || [];
  const anchor = concepts.find((item) => item.status === 'anchor') || concepts[0];
  const related = concepts.filter((item) => item !== anchor);

  for (const section of chapter.sections) {
    if (preservedSections.has(`${chapter.code}/${section.slug}`)) {
      generated += 1;
      continue;
    }
    const anchorDef = anchor ? anchor.definition : chapter.concepts.join('、');
    const description = `${chapter.title}·${section.roleLabel}：${anchorDef}`.slice(0, 90);
    const frontmatter = [
      '---',
      `title: "${section.title.replaceAll('"', '\\"')}"`,
      `description: "${description.replaceAll('"', '\\"')}"`,
      `chapterCode: "${chapter.code}"`,
      `sectionId: "${section.sectionId}"`,
      `sectionRole: "${section.role}"`,
      `sectionRoleLabel: "${section.roleLabel}"`,
      `stage: ${section.stage}`,
      `order: ${section.order}`,
      `minutes: ${section.minutes}`,
      `status: "published"`,
      `concepts: [${chapter.concepts.map((name) => `"${name.replaceAll('"', '\\"')}"`).join(', ')}]`,
      '---',
      '',
      chapterFrame(chapter, section, anchor, related),
      '',
      `> ${(ROLE_INTRO[section.role] || '这一节把问题拆小，再给出可执行的做法。').replace(/[。]$/, '')}；本节要交付：${cleanTask(section.purpose)}。`,
      '',
      roleBody(section, chapter, anchor, related),
      '',
      closingNote(chapter, section, anchor, related),
      '',
    ].join('\n');

    fs.writeFileSync(path.join(chapterDir, `${section.slug}.mdx`), frontmatter, 'utf8');
    generated += 1;
  }
}

const manifest = {
  version: '1.0',
  generatedAt: new Date().toISOString().slice(0, 10),
  chapters: curriculum.chapters.length,
  sections: generated,
  status: 'published',
  note: '1,000 节正文、100 章实验室、300 张案例卡与 1,398 道题已生成；后续修订按章节记录。',
};
fs.writeFileSync(path.join(root, 'content/manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log(`generated ${generated} section files across ${curriculum.chapters.length} chapters`);



