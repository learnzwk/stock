import fs from 'node:fs';
import path from 'node:path';
import { renderSection } from './content-render.mjs';

const root = process.cwd();
const curriculum = JSON.parse(fs.readFileSync(path.join(root, 'planning/curriculum.json'), 'utf8'));
const conceptsData = JSON.parse(fs.readFileSync(path.join(root, 'planning/concepts.json'), 'utf8'));
const contentProfiles = JSON.parse(fs.readFileSync(path.join(root, 'planning/content-profiles.json'), 'utf8'));
const practice = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog/practice.json'), 'utf8'));
const chapterBriefs = JSON.parse(fs.readFileSync(path.join(root, 'planning/chapter-briefs.json'), 'utf8'));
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

function pickFormula(chapter) {
  if (Object.prototype.hasOwnProperty.call(contentProfiles.formulas, chapter.code)) {
    return contentProfiles.formulas[chapter.code];
  }
  return null;
}

function descriptionFor(chapter, section, anchor, brief, domain, formula, lab) {
  const summaries = {
    'pre-test': `带着问题读：${brief.check}`,
    concept: anchor?.definition ?? brief.core,
    mechanism: `先防这个误读：${brief.mistake}`,
    formula: formula ? `「${chapter.title}」的${formula[0]}：${formula[2]}` : `不套公式，先把口径与边界写清：${brief.boundary}`,
    'worked-example': `用一个场景把判断走一遍：${brief.check}`,
    'guided-practice': lab?.question ?? brief.check,
    'independent-practice': `独立完成一次应用：${brief.check}`,
    case: `用三类案例检验这个误读：${brief.mistake}`,
    decision: `行动前先拦住这个误读：${brief.mistake}`,
    evidence: `交一份能复核的证据：${brief.check}`,
  };
  return String(summaries[section.role] ?? brief.core).replace(/\s+/g, ' ').slice(0, 140);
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
    const brief = chapterBriefs.chapters[chapter.code];
    if (!brief) throw new Error(`missing chapter brief: ${chapter.code}`);
    const domain = domainFor(chapter);
    const formula = pickFormula(chapter);
    const lab = practiceLabByChapter.get(chapter.code);
    const description = descriptionFor(chapter, section, anchor, brief, domain, formula, lab);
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
      renderSection({
        chapter,
        section,
        anchor,
        related,
        brief,
        domain,
        formula,
        lab,
        chapterCases: practiceCasesByChapter.get(chapter.code) ?? [],
        seed: chapter.collegeNo * 11 + chapter.no,
      }),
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



