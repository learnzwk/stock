import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const curriculum = JSON.parse(fs.readFileSync(path.join(root, 'planning/curriculum.json'), 'utf8'));
const conceptsData = JSON.parse(fs.readFileSync(path.join(root, 'planning/concepts.json'), 'utf8'));
const conceptByName = new Map(conceptsData.concepts.map((concept) => [concept.name, concept]));
const labCustomData = JSON.parse(fs.readFileSync(path.join(root, 'planning/lab-customizations.json'), 'utf8'));
const labCustomByCode = new Map(labCustomData.labs.map((lab) => [lab.chapterCode, lab]));
if (labCustomByCode.size !== 30) throw new Error(`expected 30 custom labs, got ${labCustomByCode.size}`);

const DOMAINS = {
  'market-rules': {
    scene: '开盘前的集合竞价、盘中的订单撮合、收盘后的结算，是同一套市场制度在不同时间点的表现。',
    actors: '发行人、交易所、券商、托管机构、投资者和监管',
    chain: ['规则与信息', '订单申报', '撮合成交', '清算交收', '持仓与公司行为'],
    data: '交易所公告、行情快照、成交明细与登记结算数据',
    metric: '成交金额、换手率和交易成本率',
    cost: '佣金、印花税和滑点',
    artifact: '一张规则—资金—参与者图',
  },
  'financial-math': {
    scene: '一笔钱从今天挪到明天，收益、风险和不确定性就开始同时计价。',
    actors: '资金、时间、风险溢价和现金流',
    chain: ['确定现金流', '选择折现率', '计算现值', '比较结果', '检查假设'],
    data: '现金流表、收益率序列、无风险利率与风险溢价',
    metric: '收益率、波动率、净现值和期望值',
    cost: '资金占用、机会成本和交易摩擦',
    artifact: '一张可重算的现金流与风险表',
  },
  accounting: {
    scene: '一笔业务先进入分录，再进入报表，最后要能在现金流里找到回声。',
    actors: '业务部门、会计、审计师、管理层和投资者',
    chain: ['业务发生', '会计确认', '报表列示', '三表勾稽', '现金流验证'],
    data: '资产负债表、利润表、现金流量表和附注',
    metric: '毛利率、周转率、经营现金流和应计利润',
    cost: '折旧、减值、税项和营运资本占用',
    artifact: '一份三表勾稽与利润质量判断',
  },
  'company-valuation': {
    scene: '估值不是给公司贴一个数字，而是把业务、增长、利润和风险放进同一套假设里。',
    actors: '公司、行业、资本成本、增长和风险',
    chain: ['业务拆解', '行业判断', '财务预测', '折现或倍数', '情景与反方'],
    data: '年报、行业数据、盈利预测、可比公司和资本成本',
    metric: 'ROIC、自由现金流、PE、PB 和 EV/EBITDA',
    cost: '资本成本、再投资和失败概率',
    artifact: '一份带反方意见的估值备忘录',
  },
  'technical-analysis': {
    scene: '价格、成交和时间框架共同讲一个故事；只看一根 K 线，通常听不到完整句子。',
    actors: '买方、卖方、做市商、趋势资金和止损盘',
    chain: ['形成高低点', '突破或失败', '成交量确认', '信号触发', '止损与复盘'],
    data: '开盘、最高、最低、收盘、成交量和换手率',
    metric: '趋势、波动率、ATR、均线和胜率',
    cost: '滑点、手续费和错误信号的试错成本',
    artifact: '一条带入场、止损、止盈的回测规则',
  },
  'capital-sentiment': {
    scene: '价格背后是资金，资金背后是预期，预期又会被价格改变。',
    actors: '散户、机构、游资、北向资金和做市商',
    chain: ['资金进入', '成交放大', '赚钱效应扩散', '拥挤度上升', '退潮与承接'],
    data: '成交额、换手率、龙虎榜、北向数据和涨跌家数',
    metric: '净流入、换手率、涨停家数和拥挤度',
    cost: '追高成本、流动性折价和情绪反转损失',
    artifact: '一张资金结构图与情绪阶段表',
  },
  'fixed-income-derivatives': {
    scene: '固定收益看的是现金流和利率，衍生品看的是权利、义务和杠杆。',
    actors: '发行人、投资者、做市商、清算所和对手方',
    chain: ['确定标的', '定价与折算', '建立头寸', '对冲或交割', '结算与风险检查'],
    data: '收益率曲线、票息、基差、期权价格和波动率',
    metric: '到期收益率、久期、基差、隐含波动率和 Greeks',
    cost: '资金成本、保证金、买卖价差和展期成本',
    artifact: '一份定价、久期和对冲方案',
  },
  'macro-cycle': {
    scene: '增长、通胀、政策和流动性四个轮子，不会同时朝一个方向转。',
    actors: '居民、企业、政府、央行和海外部门',
    chain: ['增长与通胀', '政策反应', '利率与信用', '汇率与商品', '资产定价'],
    data: 'GDP、CPI、PPI、信贷、利率、汇率和商品价格',
    metric: '实际利率、产出缺口、信贷脉冲和通胀预期',
    cost: '政策时滞、数据修订和误判周期的机会成本',
    artifact: '一张周期定位图与情景假设表',
  },
  'system-risk-psychology': {
    scene: '系统不是预测明天，而是规定自己在不同结果下怎么做。',
    actors: '交易者、规则、仓位、市场和自己的情绪',
    chain: ['写下假设', '定义信号', '分配风险', '执行与记录', '复盘与改规则'],
    data: '交易日志、净值曲线、成交记录和回测样本',
    metric: '期望值、最大回撤、胜率、盈亏比和执行滑点',
    cost: '止损、手续费、滑点和心理成本',
    artifact: '一份风险预算与交易检查表',
  },
  'quant-research-capstone': {
    scene: '研究不是找到一个漂亮结果，而是让另一个人能按你的记录重跑一遍。',
    actors: '数据、假设、因子、回测、组合和评审',
    chain: ['提出问题', '准备数据', '构建因子', '样本外检验', '组合与归因'],
    data: '行情、财务、因子、交易记录和版本信息',
    metric: 'IC、夏普、最大回撤、换手率和归因',
    cost: '数据成本、交易成本、过拟合和容量约束',
    artifact: '一份可复现的研究记录与归因表',
  },
};

const LAB_ACTIONS = {
  'market-rules': {
    verb: '画一张规则—资金—参与者图',
    action: '把发行、交易、结算、监管和成本放在同一张图上，再用一笔完整交易把显性费用和隐性摩擦算出来。',
    deliverable: '一张资金流图、一份交易成本表、三条规则差异说明',
    materials: ['交易所公告与规则文本', '一段真实行情快照或成交明细', '券商费率表与交割单'],
  },
  'financial-math': {
    verb: '把时间价值和风险算成一张表',
    action: '把一笔跨期现金流拆成投入、收益、成本和风险四行，再用同一套口径重算一遍。',
    deliverable: '一张现金流时间轴、一张复利与折现对照表、三条敏感性结论',
    materials: ['一笔真实或模拟的现金流', '无风险利率与风险溢价', '收益率序列或净值曲线'],
  },
  accounting: {
    verb: '用三表还原一笔业务的实质',
    action: '从一笔业务或一家公司的报表出发，沿着分录、三表勾稽和现金流回声走一遍。',
    deliverable: '一张三表勾稽表、五个核心比率、一段利润质量判断',
    materials: ['资产负债表、利润表和现金流量表', '公司年报附注', '同业可比数据'],
  },
  'company-valuation': {
    verb: '搭一个能被反驳的估值',
    action: '把业务、增长、利润、资本成本和反方意见放进同一个模型，最后给出区间而不是单点。',
    deliverable: '一份估值备忘录、一张关键假设表、三条反方意见',
    materials: ['公司年报与行业数据', '盈利预测与可比公司', '资本成本假设'],
  },
  'technical-analysis': {
    verb: '把图形写成一条可回测规则',
    action: '把入场、止损、止盈和失效条件写成可执行规则，再用历史样本检查它什么时候不成立。',
    deliverable: '一张多周期图、一条完整规则、一份样本复盘',
    materials: ['日线与更小周期的行情数据', '成交量和换手率', '20 笔以上历史样本'],
  },
  'capital-sentiment': {
    verb: '复盘一轮资金与情绪的起落',
    action: '把成交、换手、涨跌家数和板块扩散放在一条时间线上，标出启动、扩散和退潮。',
    deliverable: '一张情绪指标面板、一张资金结构图、一份退潮信号清单',
    materials: ['成交额与换手率数据', '涨跌家数与板块表现', '龙虎榜、北向或大单数据'],
  },
  'fixed-income-derivatives': {
    verb: '做一次定价、久期与对冲',
    action: '把票息、收益率、久期、基差和保证金拆开，先算风险，再谈收益。',
    deliverable: '一份债券或期权定价表、一张久期与保证金敏感性表、一套对冲方案',
    materials: ['收益率曲线与票息数据', '期货或期权报价', '保证金与合约乘数'],
  },
  'macro-cycle': {
    verb: '把宏观数据放进周期定位',
    action: '把增长、通胀、政策和流动性四个维度放进一张坐标图，再写出两种情景下的资产含义。',
    deliverable: '一张周期定位图、一张情景假设表、三条跨资产结论',
    materials: ['GDP、CPI、PPI 与信贷数据', '利率、汇率与商品价格', '政策会议与市场预期'],
  },
  'system-risk-psychology': {
    verb: '把一笔交易变成风险预算和检查表',
    action: '先写事前假设，再分配风险预算，最后用日志和净值曲线检查执行是否偏离。',
    deliverable: '一份交易计划、一张风险预算表、一份复盘日志',
    materials: ['交易日志与成交记录', '净值曲线与回撤数据', '止损、止盈与仓位规则'],
  },
  'quant-research-capstone': {
    verb: '把研究问题做成可复现记录',
    action: '从问题、数据、因子、样本外检验到组合归因，留下别人能重跑的每一步。',
    deliverable: '一份研究记录、一张因子检验表、一份归因与版本说明',
    materials: ['行情与财务数据', '因子值、回测参数与版本记录', '交易成本与容量假设'],
  },
};

const LAB_STEP_TITLES = ['把问题写小', '取数与对齐口径', '做一次最小实践', '主动找反例', '交付与复盘'];

const LAB_CHECKPOINTS = [
  ['问题可回答', '最后能落到“做 / 不做 / 等待”中的一个明确结论'],
  ['口径一致', '分子分母同窗口、同单位，数据来源和更新时间写清楚'],
  ['成本显性', '至少量化一项佣金、税费、滑点、资金占用或机会成本'],
  ['反例存在', '写出一个能让结论失效的条件，不把反例留到最后补'],
  ['可复核', '换一个人按你的记录能重算，不需要猜你的中间步骤'],
];

const RUBRIC = [
  ['问题定义', '20%', '具体、可回答、有明确的决策指向'],
  ['数据与口径', '25%', '来源可追溯，字段、窗口和单位一致'],
  ['过程与成本', '25%', '中间步骤完整，显性和隐性成本都进入计算'],
  ['反例与复盘', '30%', '能主动推翻自己，并区分事实、推断和运气'],
];

const REAL_CASES = {
  'C1.10': [
    {
      name: '1987 年全球股灾',
      context: '美国股指在一天内出现历史级下跌，组合保险和程序化卖出被广泛讨论，流动性在下跌中迅速变薄。',
      decision: '当价格下跌触发机械卖出，而买盘同时撤退时，继续按模型减仓还是先判断流动性？',
      outcome: '市场在短时间内出现自我强化的下跌，事后关于组合保险、程序化交易和交易机制的争论持续多年。',
      review: ['把“价格下跌”与“流动性消失”分开看', '检查规则是否在极端行情下仍可执行', '不要把单一因素解释当成完整因果链'],
    },
    {
      name: '2010 年美股闪崩',
      context: '盘中数分钟内，部分股票和 ETF 出现异常价格跳动，做市商撤单、跨市场套利和流动性碎片化同时出现。',
      decision: '当盘口突然变薄，应该相信最后一笔成交价，还是先暂停并核对多市场报价？',
      outcome: '监管机构随后讨论了熔断、做市商义务和跨市场协调机制，市场对“价格等于价值”的直觉被打破。',
      review: ['先确认价格是否可成交', '把流动性风险写进交易规则', '区分瞬时错价和基本面变化'],
    },
    {
      name: '2015 年 A 股去杠杆',
      context: '融资盘和杠杆资金在下跌中触发强制平仓，涨跌停制度让卖盘排队，流动性在跌停板上堆积。',
      decision: '当杠杆账户接近平仓线，是先卖流动性最好的资产，还是继续等待反弹？',
      outcome: '市场出现连续下跌与流动性分层，监管和参与者随后重新讨论杠杆、涨跌停和强制平仓的联动。',
      review: ['杠杆会把正常波动放大成被迫交易', '流动性最好≠最安全', '事前就要写清平仓顺序'],
    },
  ],
  'C3.9': [
    {
      name: '安然事件',
      context: '公司通过复杂特殊目的实体安排资产和负债，审计与信息披露未能及时揭示真实风险。',
      decision: '当报表利润看起来很好、现金流和表外结构却说不清时，应该先信利润还是先追现金流？',
      outcome: '公司最终破产，审计失败和表外安排成为财务分析课程的长期反例。',
      review: ['先看现金流和表外负债', '复杂结构要问到能复述为止', '审计意见不是免责证书'],
    },
    {
      name: '世通财务造假',
      context: '公司把部分费用资本化，短期利润被抬高，直到内部审查和外部审计发现问题。',
      decision: '当资本开支增速和利润率同时异常，先查业务扩张，还是先查会计口径？',
      outcome: '造假被揭露后公司进入破产程序，费用资本化成为利润质量分析的典型警示。',
      review: ['资本化政策要看附注', '利润和现金流长期背离是信号', '同业对比不能只看一个比率'],
    },
    {
      name: 'Wirecard 事件',
      context: '公司报表上存在大额现金和托管资产，但审计无法取得可靠确认，最终暴露出缺失的现金。',
      decision: '当现金余额很大、托管方却无法确认，应该接受审计意见还是先做独立验证？',
      outcome: '公司破产，支付业务和审计监管随后被重新审视，现金真实性成为案例核心。',
      review: ['现金也要验证存在性', '第三方确认函不是万能证据', '看不懂的托管结构要追到底'],
    },
  ],
  'C7.9': [
    {
      name: 'LTCM 事件',
      context: '长期资本管理公司使用高杠杆和复杂模型，在俄罗斯违约和相关性失效后遭遇流动性挤压，最终由监管协调救助。',
      decision: '当历史相关性突然失效、保证金追缴同时到来，是先降杠杆还是继续相信模型？',
      outcome: '基金被迫在不利价格下平仓，事件成为“模型、杠杆、流动性”三重风险的经典案例。',
      review: ['相关性在压力期会变', '杠杆决定你能否等到均值回归', '资金端和资产端要一起看'],
    },
    {
      name: 'Archegos 事件',
      context: '家族办公室通过总收益互换建立高度集中的股票头寸，标的下跌后多家 prime broker 同时要求追加保证金并强平。',
      decision: '当头寸集中且杠杆来自多个对手方，应该先管方向还是先管融资结构？',
      outcome: '多家银行披露重大损失，集中持仓、互换透明度和 prime broker 风险成为监管讨论重点。',
      review: ['对手方风险也是风险', '集中持仓会把小错放大', '衍生品结构要看穿底层'],
    },
    {
      name: '2022 年 LME 镍事件',
      context: '镍价在短时间内剧烈上涨，空头面临巨额保证金追缴，交易所暂停交易并协调处理违约风险。',
      decision: '当价格脱离现货供需、保证金链条开始断裂，应该继续持有空头还是先减仓？',
      outcome: '市场出现暂停交易、头寸协商和监管审查，衍生品保证金与交易所规则成为焦点。',
      review: ['保证金是生存线', '价格可以被资金短期扭曲', '极端行情下流动性比方向更重要'],
    },
  ],
  'C9.8': [
    {
      name: '2008 年全球金融危机',
      context: '雷曼破产后，货币市场基金、回购市场和银行间信任同时收缩，杠杆机构被迫去杠杆。',
      decision: '当短期融资市场冻结，先保资产价格还是先保流动性？',
      outcome: '多国政府出手救助金融体系，危机暴露了杠杆、期限错配和交易对手风险的联动。',
      review: ['流动性会突然消失', '压力测试要覆盖融资端', '相关性在危机中会趋同'],
    },
    {
      name: '2020 年疫情冲击',
      context: '全球风险资产快速下跌，美股多次熔断，ETF 和信用市场出现折价与流动性分层。',
      decision: '当所有资产同时下跌，分散还有效吗？应该先卖什么、保留什么？',
      outcome: '央行大规模注入流动性后市场逐步修复，但危机中的相关性上升和 ETF 折价留下重要教训。',
      review: ['分散不是永远有效', '先卖流动性好的资产可能加剧拥挤', '压力测试要用相关性上升情景'],
    },
    {
      name: '2023 年硅谷银行事件',
      context: '银行资产端持有长久期债券，负债端存款在利率上升和情绪冲击下快速流出，账面亏损与挤兑同时出现。',
      decision: '当久期错配遇到存款流失，应该先卖资产还是先融资？',
      outcome: '银行在短时间内遭遇挤兑并被接管，利率风险、未实现亏损和存款稳定性成为监管重点。',
      review: ['久期风险要看市值口径', '负债端稳定性和资产端同样重要', '流动性预案要能当天启动'],
    },
  ],
  'C10.9': [
    {
      name: '2021 年 GameStop 逼空',
      context: '散户资金在社交平台聚集，空头回补与期权对冲形成反馈，部分券商随后限制交易。',
      decision: '当价格脱离基本面、空头拥挤且交易受限，应该相信趋势还是先看流动性？',
      outcome: '股价出现剧烈波动，做空、期权、券商风控和散户组织方式成为研究样本。',
      review: ['先看谁被迫交易', '空头拥挤度是风险指标', '交易限制会改变策略可执行性'],
    },
    {
      name: '2010 年闪崩的研究复盘',
      context: '同一段盘中数据，在不同数据源、不同时间戳和不同过滤规则下会得到不同结论。',
      decision: '当回测结果对数据清洗很敏感，应该先调参还是先固定口径？',
      outcome: '研究者发现，数据对齐和异常值处理会显著改变策略表现，复现记录比单一收益曲线更重要。',
      review: ['先固定数据版本', '异常值要解释不能直接删', '样本外检验要独立'],
    },
    {
      name: '2022 年 LME 镍事件的压力测试',
      context: '极端价格和保证金追缴同时出现，常规 VaR 和历史相关性无法覆盖真实损失。',
      decision: '当压力测试只覆盖价格、不覆盖保证金和流动性，测试还够用吗？',
      outcome: '事件显示，压力测试必须把融资、保证金、交易暂停和对手方行为放进同一情景。',
      review: ['压力情景要包含流动性', '保证金是硬约束', '尾部风险不能只用历史分布'],
    },
  ],
};

const REAL_SOURCES = {
  '1987 年全球股灾': [
    { label: '美联储历史：1987 年股灾', url: 'https://www.federalreservehistory.org/-/media/Project/FedHistory/FedHistory/Documents/essaysPDFs/Stock-Market-Crash-of-1987-_-Federal-Reserve-History.pdf' },
  ],
  '2010 年美股闪崩': [
    { label: 'SEC / CFTC：2010 年 5 月 6 日市场事件报告', url: 'https://www.sec.gov/news/report/2010/marketevents-report.pdf' },
  ],
  '2015 年 A 股去杠杆': [
    { label: '中国证监会：2015 年股市异常波动与监管回应', url: 'http://www.csrc.gov.cn/csrc/c100028/c1001876/content.shtml' },
  ],
  '安然事件': [
    { label: 'SEC：安然执法行动与相关材料', url: 'https://www.sec.gov/spotlight/enron.htm' },
  ],
  '世通财务造假': [
    { label: 'SEC：世通执法行动', url: 'https://www.sec.gov/enforcement-litigation/litigation-releases/lr-17588' },
  ],
  'Wirecard 事件': [
    { label: 'BaFin：2020 年年度报告（监管反思）', url: 'https://www.bafin.de/SharedDocs/Downloads/DE/Jahresbericht/dl_jb_2020.pdf?__blob=publicationFile&v=4' },
  ],
  'LTCM 事件': [
    { label: '美国总统金融市场工作组：LTCM 报告（1999）', url: 'https://home.treasury.gov/system/files/236/hedgfund.pdf' },
  ],
  'Archegos 事件': [
    { label: 'SEC：对 Archegos 及其创始人的指控（2022）', url: 'https://www.sec.gov/newsroom/press-releases/2022-70' },
  ],
  '2022 年 LME 镍事件': [
    { label: 'LME：2022 年 3 月镍市场独立评审', url: 'https://www.lme.com/-/media/Files/Trading/New-initiatives/Nickel-independent-review/Independent-Review-of-Events-in-the-Nickel-Market-in-March-2022---Final-Report.pdf' },
    { label: 'LME：镍市场中断事件记录', url: 'https://www.lme.com/market-data/disruption-events' },
  ],
  '2008 年全球金融危机': [
    { label: '美国金融危机调查委员会：最终报告', url: 'https://www.govinfo.gov/content/pkg/GPO-FCIC/pdf/GPO-FCIC.pdf' },
  ],
  '2020 年疫情冲击': [
    { label: '美联储：2020 年 6 月货币政策报告', url: 'https://www.federalreserve.gov/monetarypolicy/2020-06-mpr-part2.htm' },
    { label: 'IMF：2020 年 4 月全球金融稳定报告', url: 'https://www.imf.org/-/media/files/publications/gfsr/2020/april/english/ch1.pdf' },
  ],
  '2023 年硅谷银行事件': [
    { label: 'FDIC：硅谷银行接管公告', url: 'https://www.fdic.gov/news/press-releases/2023/pr23016.html' },
    { label: '美联储：硅谷银行监管复盘', url: 'https://www.federalreserve.gov/publications/files/svb-review-20230428.pdf' },
  ],
  '2021 年 GameStop 逼空': [
    { label: 'SEC：2021 年初股票与期权市场结构员工报告', url: 'https://www.sec.gov/files/staff-report-equity-options-market-struction-conditions-early-2021.pdf' },
  ],
  '2010 年闪崩的研究复盘': [
    { label: 'SEC / CFTC：2010 年 5 月 6 日市场事件报告', url: 'https://www.sec.gov/news/report/2010/marketevents-report.pdf' },
  ],
  '2022 年 LME 镍事件的压力测试': [
    { label: 'LME Clear：2022 年一季度压力测试披露', url: 'https://www.lme.com/-/media/files/data/reports-and-data/lme-clear-reports/cpmi-iosco/zips/notes-on-cpmi-iosco-disclosure-2022-q1.pdf' },
    { label: 'LME：2022 年 3 月镍市场独立评审', url: 'https://www.lme.com/-/media/Files/Trading/New-initiatives/Nickel-independent-review/Independent-Review-of-Events-in-the-Nickel-Market-in-March-2022---Final-Report.pdf' },
  ],
};

const STAGE_DIFFICULTY = { 1: '入门', 2: '入门', 3: '进阶', 4: '进阶', 5: '实战', 6: '实战' };
const STAGE_MINUTES = { 1: 60, 2: 75, 3: 90, 4: 90, 5: 120, 6: 120 };

function anchorFor(chapter) {
  const anchor = conceptByName.get(chapter.concepts[0]);
  return anchor ?? {
    name: chapter.concepts[0],
    definition: `本章围绕「${chapter.concepts[0]}」建立定义、口径和边界。`,
  };
}

function labFor(chapter) {
  const domain = DOMAINS[chapter.collegeId] ?? DOMAINS['market-rules'];
  const action = LAB_ACTIONS[chapter.collegeId] ?? LAB_ACTIONS['market-rules'];
  const anchor = anchorFor(chapter);
  const custom = labCustomByCode.get(chapter.code);
  const chapterUrl = `/learn/s${chapter.stage}/${chapter.slug}/`;
  const sectionUrl = `/learn/s${chapter.stage}/${chapter.slug}/guided-practice/`;
  const labArtifact = custom?.artifact ?? `${action.deliverable}，并围绕「${chapter.title}」写一条边界说明`;
  const defaultSteps = [
    `不要问“${chapter.title}重不重要”。把它改写成一句可回答的问题：在某个市场、某段时间、某类参与者身上，「${anchor.name}」到底解决哪一个决策？`,
    `从${domain.data}里取最少的一组数据。先记来源、更新时间和字段口径；拿不到的字段不要用“差不多”补，缺口要写出来。`,
    `${action.action} 先用最小样本跑通，再考虑扩大范围；中间步骤保留，别只留最后结论。`,
    `换一个时间窗口、换一类参与者，或者把${domain.cost}放大一倍。看「${anchor.name}」在哪一步先断：数据、口径、流动性还是心理？`,
    `提交${labArtifact}。最后写三句话：在什么条件下成立、什么条件下失效、失效时损失上限是多少。`,
  ];
  const stepDetails = custom?.stepHints ?? defaultSteps;
  return {
    id: `lab-${chapter.code.toLowerCase().replace('.', '-')}`,
    chapterCode: chapter.code,
    chapterTitle: chapter.title,
    chapterSlug: chapter.slug,
    stage: chapter.stage,
    collegeId: chapter.collegeId,
    collegeTitle: chapter.collegeTitle,
    title: `「${chapter.title}」：${action.verb}`,
    summary: custom
      ? `围绕「${chapter.title}」做一次专项实验：${custom.focus} 交付${custom.artifact}；最容易失真的地方是${custom.hardPart}。`
      : `把「${anchor.name}」放回一次真实决策：${action.action} 做完要交出${labArtifact}。`,
    question: custom?.question ?? `在「${chapter.title}」里，「${anchor.name}」与「${chapter.concepts[1] ?? '时间窗口'}」「${chapter.concepts[2] ?? '参与者结构'}」之间，哪一个关系最容易被数据看错？你用什么证据纠正？`,
    minutes: STAGE_MINUTES[chapter.stage],
    difficulty: STAGE_DIFFICULTY[chapter.stage],
    materials: action.materials,
    steps: stepDetails.map((detail, index) => ({ title: LAB_STEP_TITLES[index], detail })),
    checkpoints: custom
      ? custom.checks.map(({ item, standard }) => ({ item, standard }))
      : LAB_CHECKPOINTS.map(([item, standard]) => ({ item, standard })),
    deliverable: labArtifact,
    rubric: RUBRIC.map(([dimension, weight, standard]) => ({ dimension, weight, standard })),
    concepts: chapter.concepts,
    chapterUrl,
    sectionUrl,
    stageLabel: `S${chapter.stage}`,
    metric: domain.metric,
    custom: Boolean(custom),
    focus: custom?.focus,
    hardPart: custom?.hardPart ?? `把「${anchor.name}」放回「${chapter.title}」时，最容易漏掉的是${domain.cost}和失效条件。`,
  };
}

function simulatedCase(chapter, type, index) {
  const domain = DOMAINS[chapter.collegeId] ?? DOMAINS['market-rules'];
  const anchor = anchorFor(chapter);
  const typeLabel = type === 'positive' ? '正例' : type === 'counter' ? '反例' : '失败案例';
  const titleMap = {
    positive: `「${anchor.name}」在顺风环境里成立`,
    counter: `同一套「${anchor.name}」在哪里失效`,
    failure: `从「${anchor.name}」的错误链条反推`,
  };
  const settingMap = {
    positive: `教学情景：「${chapter.title}」所处市场流动性正常、规则没有变化。你手里有${domain.data}，要用「${anchor.name}」完成一次“做 / 不做 / 等待”的决策。`,
    counter: `教学情景：把「${chapter.title}」的同一套方法换到另一个时间窗口。流动性变薄、参与者结构变化，原来围绕「${anchor.name}」的有效信号开始给出相反结论。`,
    failure: `教学情景：一个团队把「${chapter.title}」里「${anchor.name}」的结论当成确定事实，仓位集中、没有证伪条件，遇到第一次不利波动就开始临时改规则。`,
  };
  const decisionMap = {
    positive: `在「${chapter.title}」里，先写清楚「${anchor.name}」的成立条件：数据口径一致、${domain.cost}可覆盖、最坏损失可承受。三条同时满足才执行。`,
    counter: `在「${chapter.title}」里先找「${anchor.name}」的失效信号：是数据错了、规则变了，还是参与者结构变了？找不到原因时，默认结论不成立。`,
    failure: `在「${chapter.title}」里先找「${anchor.name}」失效的主因，再找放大器。主因通常只有一个，放大器可能是杠杆、集中持仓、止损缺失或时间窗口错配。`,
  };
  const evidenceMap = {
    positive: [`一段可追溯的${domain.data}`, `一次把${domain.cost}算进去的过程`, '一条明确的证伪条件'],
    counter: ['同一指标在两个窗口的对比', '一个被忽略的流动性或规则变化', '一次反事实推演'],
    failure: ['事前假设与实际结果的逐项对照', '仓位、成本和损失的拆解', '一条只改一个变量的修复规则'],
  };
  const outcomeMap = {
    positive: `如果数据支持「${anchor.name}」，结论是“在限定的「${chapter.title}」窗口内可做”；如果成本或流动性超出假设，结论要改成“等待”或“不做”。`,
    counter: `「${anchor.name}」在第二个窗口失效，说明它不是普适规律，而是一组有边界的条件；边界要写回「${chapter.title}」的决策规则。`,
    failure: `「${chapter.title}」里的亏损不是单一判断错误造成的，而是「${anchor.name}」的错误判断、仓位放大和缺少证伪条件共同作用的结果。`,
  };
  const reviewMap = {
    positive: ['先确认样本内结论不是运气', '把成本写进决策', '事前写清什么信号出现就退出'],
    counter: ['区分模型失效和环境变化', '不要把一次反例当成全盘否定', '记录失效发生的具体环节'],
    failure: ['先改规则，不要只写“下次注意”', '把最大损失写进仓位上限', '复盘时区分事实、推断和情绪'],
  };
  const summaryMap = {
    positive: `在「${chapter.title}」的流动性正常、规则不变窗口里，用「${anchor.name}」完成一次可执行决策；重点是把成立条件、${domain.cost}上限和退出信号先写清楚。`,
    counter: `把「${chapter.title}」里的「${anchor.name}」换到另一个窗口：流动性变薄、参与者结构变化，原来的信号开始反向；重点是找出失效发生在哪一步。`,
    failure: `团队把「${chapter.title}」里「${anchor.name}」的结论当成事实，仓位集中且没有证伪条件；复盘要拆开判断错误、仓位放大和规则缺失。`,
  };
  const shortTitle = titleMap[type];
  return {
    id: `case-${chapter.code.toLowerCase().replace('.', '-')}-${index}`,
    chapterCode: chapter.code,
    chapterTitle: chapter.title,
    stage: chapter.stage,
    collegeId: chapter.collegeId,
    collegeTitle: chapter.collegeTitle,
    sequence: index,
    type: typeLabel,
    track: '教学情景',
    title: `${chapter.title}：${shortTitle}`,
    shortTitle,
    summary: summaryMap[type],
    setting: settingMap[type],
    decision: decisionMap[type],
    evidence: evidenceMap[type],
    outcome: outcomeMap[type],
    review: reviewMap[type],
    lesson: type === 'positive'
      ? '方法只在边界内有效，边界要事前写。'
      : type === 'counter'
        ? '反例不是失败，是告诉你模型在哪里停。'
        : '错误通常不是单点，先修规则，再谈心态。',
    question: `在「${chapter.title}」的${typeLabel}里，如果只允许你改一个变量，你会先改「${anchor.name}」的哪个输入：数据口径、成本假设，还是退出条件？为什么？`,
    sourceNote: '教学情景，不对应任何真实公司或交易；数字需用你自己取到的数据替换。',
    sources: [],
  };
}

function realCase(chapter, seed, index) {
  const anchor = anchorFor(chapter);
  return {
    id: `case-${chapter.code.toLowerCase().replace('.', '-')}-${index}`,
    chapterCode: chapter.code,
    chapterTitle: chapter.title,
    stage: chapter.stage,
    collegeId: chapter.collegeId,
    collegeTitle: chapter.collegeTitle,
    sequence: index,
    type: '真实事件',
    track: '公开事件',
    title: `${seed.name}：${chapter.title}的镜子`,
    shortTitle: seed.name,
    summary: `把「${seed.name}」放进「${chapter.title}」的分析框架，只保留可核验的结构，不复述未经核实的数字。`,
    setting: `公开事件：${seed.name}。${seed.context}`,
    decision: seed.decision,
    evidence: ['事件时间线与参与角色', '当时的规则、流动性或报表结构', `与「${anchor.name}」相关的关键变量`],
    outcome: seed.outcome,
    review: seed.review,
    lesson: seed.review[0],
    question: `把「${seed.name}」放回「${chapter.title}」的第 ${index + 1} 个观察角度：你觉得哪一个环节最容易被事后叙事掩盖？`,
    sourceNote: '公开事件，细节请以监管报告、交易所公告或同期报道核对；本页只保留分析框架。',
    sources: REAL_SOURCES[seed.name] ?? [],
  };
}

const labs = curriculum.chapters.map(labFor);
const cases = [];
for (const chapter of curriculum.chapters) {
  const real = REAL_CASES[chapter.code] ?? [];
  if (real.length) {
    real.forEach((seed, index) => cases.push(realCase(chapter, seed, index + 1)));
  } else {
    ['positive', 'counter', 'failure'].forEach((type, index) => cases.push(simulatedCase(chapter, type, index + 1)));
  }
}

if (labs.length !== 100) throw new Error(`expected 100 labs, got ${labs.length}`);
if (cases.length !== 300) throw new Error(`expected 300 cases, got ${cases.length}`);

const payload = {
  version: 3,
  generatedAt: new Date().toISOString().slice(0, 10),
  counts: {
    labs: labs.length,
    customLabs: labs.filter((lab) => lab.custom).length,
    cases: cases.length,
    realCases: cases.filter((item) => item.track === '公开事件').length,
    simulatedCases: cases.filter((item) => item.track === '教学情景').length,
    sourcedCases: cases.filter((item) => item.sources.length > 0).length,
  },
  labs,
  cases,
};

const output = path.join(root, 'data/catalog/practice.json');
fs.writeFileSync(output, JSON.stringify(payload, null, 2), 'utf8');
console.log(JSON.stringify(payload.counts));
