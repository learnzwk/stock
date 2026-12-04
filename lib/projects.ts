import { allChapters, allColleges, getCollegeChapters } from '@/lib/curriculum';

export interface ProjectRubric {
  dimension: string;
  weight: string;
  standard: string;
}

export interface Project {
  slug: string;
  title: string;
  collegeId: string;
  collegeTitle: string;
  summary: string;
  question: string;
  deliverables: string[];
  steps: string[];
  rubric: ProjectRubric[];
  chapterCodes: string[];
  stage: number;
  stages: number[];
  kind: 'college' | 'capstone';
}

const COLLEGE_PROJECTS: Record<string, { title: string; summary: string; question: string; deliverables: string[] }> = {
  'market-rules': {
    title: '市场地图与交易成本手册',
    summary: '把发行、交易、结算、监管和成本连成一张图，再算清一笔交易从下单到卖出到底要付多少钱。',
    question: '如果你要向一个完全没接触过股票的人解释“钱从哪里来、经过谁、最后到哪里去”，你会怎么画这张图？',
    deliverables: ['一张市场参与者与资金流图', '一份交易成本拆解表', '三个不同板块的规则对比', '一页“新手最容易踩的坑”'],
  },
  'financial-math': {
    title: '一笔投资的时间价值与风险算账',
    summary: '用复利、现值、期望值和波动率，把“这笔钱值不值得投”拆成可以重算的步骤。',
    question: '同样的 10% 年化收益，为什么在不同期限、不同波动下，吸引力完全不同？',
    deliverables: ['一份现金流时间轴', '一张复利与折现对照表', '一个期望值算例', '一段风险与收益的取舍说明'],
  },
  accounting: {
    title: '一家公司的三表体检',
    summary: '从资产负债表、利润表和现金流量表出发，判断利润是不是真的、现金流从哪里来、风险藏在哪里。',
    question: '一家公司利润增长 30%，经营现金流却连续两年为负，你会先查哪三件事？',
    deliverables: ['三表勾稽检查表', '五个核心比率', '利润质量与现金流质量判断', '一份 300 字的财务体检结论'],
  },
  'company-valuation': {
    title: '公司估值备忘录',
    summary: '把业务、行业、增长、利润和资本成本放进同一套假设，给出一份能被人反驳的估值。',
    question: '如果一家公司增长很快但 ROIC 很低，你愿意给它高倍数吗？为什么？',
    deliverables: ['业务与行业拆解', 'DCF 或倍数估值表', '关键假设与敏感性分析', '三条反方意见与估值区间'],
  },
  'technical-analysis': {
    title: '多周期交易规则说明书',
    summary: '把趋势、结构、量价和止损写成一套可执行规则，并用历史样本检验它什么时候失效。',
    question: '同一张图，日线和 60 分钟线给出相反信号时，你听谁的？',
    deliverables: ['多周期分析图', '入场、止损、止盈规则', '20 笔历史样本复盘', '一份失效条件清单'],
  },
  'capital-sentiment': {
    title: '情绪周期复盘',
    summary: '从成交、换手、涨跌家数和板块扩散，还原一轮情绪从启动到退潮的过程。',
    question: '赚钱效应最强的时候，为什么往往也是风险最高的时候？',
    deliverables: ['情绪指标面板', '一轮周期的阶段划分', '资金结构与拥挤度分析', '一份退潮信号清单'],
  },
  'fixed-income-derivatives': {
    title: '债券与期权对冲方案',
    summary: '用久期、基差、波动率和 Greeks 设计一个对冲组合，并算清保证金与极端情景下的损失。',
    question: '你担心利率上行，但也不想完全放弃票息，怎么用衍生品做有限度的保护？',
    deliverables: ['债券组合久期测算', '期权或期货对冲结构', '成本与保证金测算', '极端情景压力测试'],
  },
  'macro-cycle': {
    title: '宏观 regime 定位报告',
    summary: '把增长、通胀、利率、信用和汇率放在一起，判断当前处于什么环境，以及哪些资产更占优。',
    question: '增长下行、通胀仍高、政策还没转向时，股票和债券应该怎么配？',
    deliverables: ['四象限定位图', '关键指标仪表盘', '资产相对表现表', '未来两个季度的情景推演'],
  },
  'system-risk-psychology': {
    title: '交易系统与风险预算',
    summary: '把入场、退出、仓位、执行和复盘写成一套系统，并用最大回撤和期望值检验它是否可持续。',
    question: '一套胜率 60% 的系统，为什么会让人亏钱？',
    deliverables: ['交易规则说明书', '仓位与风险预算表', '20 笔交易日志', '最大回撤与期望值复盘'],
  },
  'quant-research-capstone': {
    title: '可复现的因子研究',
    summary: '从一个能被数据回答的问题开始，完成数据清洗、因子构建、样本外检验和组合归因。',
    question: '一个因子在训练集上很漂亮，样本外却失效，你怎么判断是过拟合还是市场变了？',
    deliverables: ['研究问题与假设', '数据字典与清洗记录', '因子检验与样本外结果', '组合归因与可复现说明'],
  },
};

function buildProject(collegeId: string, collegeTitle: string, chapters: string[], stage: number): Project {
  const seed = COLLEGE_PROJECTS[collegeId];
  return {
    slug: `${collegeId}-project`,
    title: seed.title,
    collegeId,
    collegeTitle,
    summary: seed.summary,
    question: seed.question,
    deliverables: seed.deliverables,
    steps: [
      '先读完成本学院的 10 章，把每章的核心概念写成一句话。',
      '选一个真实标的、公司或一段行情，限定时间窗口和数据来源。',
      '按“问题—数据—口径—结论—反方—复盘”的顺序完成分析。',
      '把中间表、截图和计算过程放进同一个文件夹，确保别人能重算。',
      '用下面的评分表自评，低于 80 分先补证据，不急着交。',
    ],
    rubric: [
      { dimension: '问题', weight: '20%', standard: '具体、可回答、有明确的决策指向' },
      { dimension: '数据与口径', weight: '25%', standard: '来源可追溯，分子分母同窗口、同单位' },
      { dimension: '分析与算账', weight: '25%', standard: '成本、风险、关键假设都进入计算' },
      { dimension: '反方', weight: '15%', standard: '至少三条，能指出结论失效的条件' },
      { dimension: '复盘', weight: '15%', standard: '区分事实、推断和运气，能说清下次改什么' },
    ],
    chapterCodes: chapters,
    stage,
    stages: [...new Set(allChapters.filter((chapter) => chapters.includes(chapter.code)).map((chapter) => chapter.stage))].sort((a, b) => a - b),
    kind: 'college',
  };
}

export const PROJECTS: Project[] = allColleges.map((college) =>
  buildProject(
    college.id,
    college.title,
    getCollegeChapters(college.id).map((chapter) => chapter.code),
    Math.min(...getCollegeChapters(college.id).map((chapter) => chapter.stage)),
  ),
);

const capstoneChapters = allChapters.filter((chapter) => chapter.stage === 6).map((chapter) => chapter.code);

PROJECTS.push({
  slug: 'six-stage-capstone',
  title: '六阶毕业项目与答辩',
  collegeId: 'capstone',
  collegeTitle: '六阶整合',
  summary: '用一个完整项目把市场、财务、估值、技术、资金、宏观和系统串起来，最后站到评审面前讲清楚。',
  question: '如果只给你一笔有限的资金和一个季度的时间，你会怎么配置、怎么控制风险、怎么证明自己的判断？',
  deliverables: ['一份完整投资备忘录', '一套交易计划与风险预算', '一份组合压力测试', '一份 10 分钟答辩稿', '一份可复现的证据包'],
  steps: [
    '从 S1–S6 中选出你最想解决的问题，写成一句能被数据回答的话。',
    '建立数据与假设清单，标出哪些是事实、哪些是推断、哪些还需要验证。',
    '完成分析、估值或策略设计，并给出明确的执行与退出条件。',
    '做压力测试：如果关键假设错了，损失在哪里、能不能承受。',
    '按答辩提纲讲 10 分钟，接受三个追问：证据够不够、反方在哪里、下次怎么改。',
  ],
  rubric: [
    { dimension: '问题与结构', weight: '20%', standard: '问题清楚，分析链完整，结论不跳步' },
    { dimension: '证据与口径', weight: '25%', standard: '数据可追溯，计算可复现，成本与风险显性' },
    { dimension: '决策质量', weight: '25%', standard: '有明确的做/不做/等待条件与退出规则' },
    { dimension: '反方与压力测试', weight: '15%', standard: '能主动证伪，极端情景有测算' },
    { dimension: '表达与答辩', weight: '15%', standard: '10 分钟内讲清，追问能答到证据层' },
  ],
  chapterCodes: capstoneChapters,
  stage: 6,
  stages: [6],
  kind: 'capstone',
});

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getProjectByCollege(collegeId: string): Project | undefined {
  return PROJECTS.find((project) => project.collegeId === collegeId);
}
