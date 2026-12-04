import fs from 'node:fs';

const root = 'K:/gp/stock';
const curriculum = JSON.parse(fs.readFileSync(`${root}/planning/curriculum.json`, 'utf8'));
const conceptsDoc = JSON.parse(fs.readFileSync(`${root}/planning/concepts.json`, 'utf8'));
const terms = JSON.parse(fs.readFileSync(`${root}/data/catalog/terms.json`, 'utf8'));
const quiz = JSON.parse(fs.readFileSync(`${root}/public/data/quiz.json`, 'utf8'));

const collegeById = new Map(curriculum.colleges.map((college) => [college.id, college]));
const chapterByCode = new Map(curriculum.chapters.map((chapter) => [chapter.code, chapter]));
const collegeName = (key) => collegeById.get(key)?.title ?? (key === 'general' ? '基础概念' : key);

const overrides = {
  '一手': 'market-rules',
  '大单净额': 'market-rules',
  '对倒': 'market-rules',
  '托单': 'market-rules',
  '压单': 'market-rules',
  '扫单': 'market-rules',
  '拆单': 'market-rules',
  '杂毛': 'capital-sentiment',
  '烂板': 'capital-sentiment',
  '换手板': 'capital-sentiment',
  '空间板': 'capital-sentiment',
  '分歧转一致': 'capital-sentiment',
  '补涨': 'capital-sentiment',
  '梯队': 'capital-sentiment',
  '沪股通': 'market-rules',
  '深股通': 'market-rules',
  '陆股通': 'market-rules',
  '港股通': 'market-rules',
  'ADR': 'market-rules',
  'CDR': 'market-rules',
  'PDT': 'market-rules',
  '询价发行': 'market-rules',
  '战略配售': 'market-rules',
  '绿鞋机制': 'market-rules',
  '增发': 'capital-sentiment',
  '配股': 'capital-sentiment',
  '分拆上市': 'market-rules',
  '并购': 'company-valuation',
  '指数调仓': 'market-rules',
  '多头陷阱': 'technical-analysis',
  '空头陷阱': 'technical-analysis',
  'ATR': 'technical-analysis',
  'VWAP': 'technical-analysis',
  'MFI': 'technical-analysis',
  'EPS': 'company-valuation',
  'BPS': 'company-valuation',
  'TTM': 'company-valuation',
  '有息负债': 'accounting',
  '大宗商品': 'macro-cycle',
  'VIX': 'fixed-income-derivatives',
  '限售股': 'capital-sentiment',
  'Contango': 'fixed-income-derivatives',
  'Backwardation': 'fixed-income-derivatives',
  '升水/贴水': 'fixed-income-derivatives',
  '行权': 'fixed-income-derivatives',
  '指派': 'fixed-income-derivatives',
  '权利金': 'fixed-income-derivatives',
  '自动赎回': 'fixed-income-derivatives',
  '结构化产品': 'fixed-income-derivatives',
  '强制赎回': 'fixed-income-derivatives',
  '场外配资': 'system-risk-psychology',
  '对手方风险': 'fixed-income-derivatives',
  '反身性': 'system-risk-psychology',
  '二阶思维': 'system-risk-psychology',
  '风险模型': 'quant-research-capstone',
  '预期差': 'company-valuation',
  '公司治理': 'capital-sentiment',
  '关联交易': 'capital-sentiment',
  '巨潮资讯': 'market-rules',
  'SEC EDGAR': 'market-rules',
  '内幕交易': 'market-rules',
  '笔': 'technical-analysis',
  'LOF': 'capital-sentiment',
  'REITs': 'capital-sentiment',
  'Taker': 'market-rules',
  'IOC': 'market-rules',
  'FOK': 'market-rules',
  '冰山单': 'market-rules',
  '队列位置': 'market-rules',
  '延迟': 'market-rules',
  'Colocation': 'market-rules',
  '参与率': 'market-rules',
  '逆向选择': 'market-rules',
  '闪崩': 'market-rules',
  'Kill switch': 'market-rules',
  'Layering': 'market-rules',
  '整手': 'market-rules',
  '零股': 'market-rules',
  'T+1': 'market-rules',
  '涨跌停': 'market-rules',
  'ST / *ST': 'market-rules',
  '资产负债率': 'accounting',
  '权益乘数': 'accounting',
  '流动比率': 'accounting',
  '速动比率': 'accounting',
  '存货周转率': 'accounting',
  '应收账款周转率': 'accounting',
  '总资产周转率': 'accounting',
  '商誉': 'accounting',
  '应收账款': 'accounting',
  '合同负债': 'accounting',
  '递延所得税': 'accounting',
  '审计意见': 'accounting',
  '有效税率': 'accounting',
  '三表模型': 'accounting',
  'ROE': 'company-valuation',
  '毛利率': 'company-valuation',
  '净利率': 'company-valuation',
  '市盈率 PE': 'company-valuation',
  '市净率 PB': 'company-valuation',
  'PEG': 'company-valuation',
  '股息率': 'company-valuation',
  '市盈率 TTM': 'company-valuation',
  '市销率 PS': 'company-valuation',
  '市现率 PCF': 'company-valuation',
  'EV/EBITDA': 'company-valuation',
  '估值分位': 'company-valuation',
  '安全边际': 'company-valuation',
  '绝对估值': 'company-valuation',
  '自由现金流': 'company-valuation',
  '资本开支': 'company-valuation',
  '分红率': 'company-valuation',
  '股息支付率': 'company-valuation',
  '总市值 / 流通市值': 'company-valuation',
  '流通市值': 'company-valuation',
  '新业务价值': 'company-valuation',
  '内含价值': 'company-valuation',
  '净息差': 'company-valuation',
  '拨备覆盖率': 'company-valuation',
  '资本配置': 'company-valuation',
  '一致预期': 'company-valuation',
  '卖方研报': 'company-valuation',
  '业绩会': 'company-valuation',
  '股权激励': 'company-valuation',
  'GDP': 'macro-cycle',
  'PMI': 'macro-cycle',
  'CPI': 'macro-cycle',
  'PPI': 'macro-cycle',
  '社融': 'macro-cycle',
  'M1': 'macro-cycle',
  'M2': 'macro-cycle',
  '降准': 'macro-cycle',
  '降息': 'macro-cycle',
  'LPR': 'macro-cycle',
  'MLF': 'macro-cycle',
  '逆回购': 'macro-cycle',
  '财政赤字率': 'macro-cycle',
  '专项债': 'macro-cycle',
  '国债收益率': 'macro-cycle',
  '期限利差': 'macro-cycle',
  '信用利差': 'macro-cycle',
  '美元指数': 'macro-cycle',
  '人民币汇率': 'macro-cycle',
  '美林时钟': 'macro-cycle',
  '全球流动性': 'macro-cycle',
  '美债收益率': 'macro-cycle',
  '非农': 'macro-cycle',
  'FOMC': 'macro-cycle',
  '跨资产相关性': 'macro-cycle',
  '收益率曲线': 'fixed-income-derivatives',
  '久期': 'fixed-income-derivatives',
  '修正久期': 'fixed-income-derivatives',
  '凸性': 'fixed-income-derivatives',
  '另类资产': 'quant-research-capstone',
  '60/40 组合': 'quant-research-capstone',
  '时间窗口': 'technical-analysis',
  '库存风险': 'market-rules',
  '明斯基时刻': 'macro-cycle',
  '到期收益率（YTM）': 'fixed-income-derivatives',
  '压力测试': 'system-risk-psychology',
  '维持担保比例': 'system-risk-psychology',
  '强制平仓': 'system-risk-psychology',
  '强制平仓（衍生品）': 'fixed-income-derivatives',
  'MLOps': 'quant-research-capstone',
  'Black-Litterman': 'quant-research-capstone',
  '算法交易': 'quant-research-capstone',
  'Maker': 'market-rules',
  '操纵市场': 'market-rules',
  '交割单': 'market-rules',
  '北向资金': 'capital-sentiment',
  '动量因子': 'quant-research-capstone',
  '低波因子': 'quant-research-capstone',
  '价值因子': 'quant-research-capstone',
  '质量因子': 'quant-research-capstone',
  '规模因子': 'quant-research-capstone',
  '因子': 'quant-research-capstone',
  '多因子模型': 'quant-research-capstone',
  'Alpha': 'quant-research-capstone',
  'Beta': 'quant-research-capstone',
  '因子暴露': 'quant-research-capstone',
  '共线性': 'quant-research-capstone',
  '回测': 'quant-research-capstone',
  '过拟合': 'quant-research-capstone',
  '前视偏差': 'quant-research-capstone',
  '幸存者偏差': 'quant-research-capstone',
  '数据窥探': 'quant-research-capstone',
  '容量': 'quant-research-capstone',
  '冲击成本': 'quant-research-capstone',
  'PIT 数据': 'quant-research-capstone',
  '跟踪误差': 'quant-research-capstone',
  'TWAP': 'quant-research-capstone',
  '程序化交易': 'quant-research-capstone',
  '高频交易': 'quant-research-capstone',
  '数据泄漏': 'quant-research-capstone',
  '标签': 'quant-research-capstone',
  'Purged CV': 'quant-research-capstone',
  'Embargo': 'quant-research-capstone',
  'Walk-Forward': 'quant-research-capstone',
  'Deflated Sharpe': 'quant-research-capstone',
  '数据漂移': 'quant-research-capstone',
  '概念漂移': 'quant-research-capstone',
  '另类数据': 'quant-research-capstone',
  '强化学习': 'quant-research-capstone',
  'Transformer': 'quant-research-capstone',
  '集成学习': 'quant-research-capstone',
  '特征工程': 'quant-research-capstone',
  '因子 IC': 'quant-research-capstone',
  'OFI': 'quant-research-capstone',
  'VPIN': 'quant-research-capstone',
  'Kyle λ': 'quant-research-capstone',
  'Amihud 非流动性': 'quant-research-capstone',
  '微价格': 'quant-research-capstone',
  '订单流 Delta': 'fixed-income-derivatives',
  'CVD': 'market-rules',
};

const rules = [
  ['fixed-income-derivatives', /(期权|期货|合约|保证金|交割|展期|基差|套保|认沽|备兑|领口|波动率|Delta|Gamma|Theta|Vega|偏斜|期限结构|雪球|敲入|敲出|权证|可转债|转股价|转股溢价|强赎|债底|CDS|互换|ISDA|清算|CTD|债券|纯债|可交换债|收益率曲线|久期|凸性|到期收益率|修正久期)/i],
  ['accounting', /(会计|三表|资产负债|权益乘|流动比率|速动|周转率|商誉|应收账款|合同负债|递延所得税|审计意见|有效税率|可供分配金额)/],
  ['company-valuation', /(市盈率|市净率|PEG|股息|毛利|净利|ROE|分红|市销率|市现率|EV\/EBITDA|估值|安全边际|自由现金流|资本开支|总市值|流通市值|资本配置|一致预期|研报|业绩会|股权激励|拨备|净息差|新业务价值|内含价值)/],
  ['macro-cycle', /(GDP|PMI|CPI|PPI|社融|M1|M2|降准|降息|LPR|MLF|逆回购|赤字|专项债|国债收益率|利差|美元指数|人民币汇率|美林|流动性|美债|非农|FOMC|跨资产|宏观|周期|明斯基|库存周期)/],
  ['technical-analysis', /(K ?线|均线|金叉|死叉|多头排列|MACD|KDJ|BOLL|RSI|分时|一字板|T字板|分型|线段|中枢|背驰|买卖点|包含处理|一目|转换线|基准线|云层|点数图|格值|谐波|XABCD|斐波那契|江恩|威科夫|派发|POC|价值区|VSA|复权|打板|低吸|半路|首板|连板|炸板|接力|龙头|跟风|卡位|弱转强|断板|首阴|核按钮|竞价抢筹|尾盘偷袭|战法)/],
  ['quant-research-capstone', /(因子|回测|过拟合|前视|幸存者|数据|Alpha|Beta|共线性|容量|冲击成本|PIT|Black|跟踪误差|算法|TWAP|程序化|高频|MLOps|机器学习|强化学习|Transformer|集成学习|特征工程|标签|漂移|OFI|VPIN|Kyle|Amihud|微价格)/i],
  ['capital-sentiment', /(融资|融券|两融|北向|龙虎榜|解禁|大宗交易|换手率|量比|委比|委差|筹码|股东|持股|机构|基金|私募|国家队|社保|保险|产业资本|减持|定增|再融资|ETF|折价|溢价|主力|游资|席位|情绪|冰点|退潮|高潮|主线|资金)/],
  ['market-rules', /(一手|整手|零股|T\+1|涨跌停|集合竞价|连续竞价|做多|做空|IPO|注册制|ST|回购|除权除息|封单|价格笼子|申报|限价|市价|价格优先|交割单|可用资金|可取资金|冻结资金|成本价|浮动盈亏|已实现盈亏|成交额|振幅|买一|卖一|内盘|外盘|盘口|订单簿|订单流|做市商|滑点|价差|市场冲击|Level-2)/],
  ['system-risk-psychology', /(仓位|建仓|加仓|减仓|清仓|补仓|套牢|割肉|回撤|盈亏比|期望值|时间止损|交易频率|交易计划|赔率|胜率|风险预算|压力测试|情景分析|尾部风险|反脆弱|资金曲线|规模扩张|能力圈|证伪|强制平仓|维持担保|隔夜风险|心理|认知)/],
  ['financial-math', /(期望值|均值方差|敏感性分析|波动率目标|风险平价|复利|概率|统计)/],
];

function classify(term) {
  const name = term.t;
  if (overrides[name]) return overrides[name];
  for (const [cat, re] of rules) if (re.test(name)) return cat;
  return 'general';
}

for (const term of terms) {
  const cat = classify(term);
  term.cat = cat;
  term.catName = collegeName(cat);
  term.url = `/glossary/term/${term.i}/`;
  term.coreUrl = `/glossary/term/${term.i}/`;
}

const termFixes = {
  0: {
    d: 'A 股买卖的最小申报单位通常称为“手”。沪深主板、创业板通常 100 股为 1 手；科创板最低申报数量为 200 股，其他板块与券商规则可能不同。',
    w: '把“1 手 = 100 股”当成所有板块的统一规则；科创板等板块存在最低 200 股的例外。',
  },
  144: {
    d: '国内生产总值（GDP）是一定时期内一个国家或地区生产活动的最终成果，通常用支出法、生产法或收入法核算；它衡量经济总量，不直接等于经济增速。',
    w: '把 GDP 总量当成 GDP 增速；季度数据有滞后，不能当实时指标。',
  },
  155: {
    d: '逆回购是央行通过买入有价证券、向市场投放流动性并约定未来回售的操作；正回购才是回笼流动性。',
    w: '把逆回购说成“投放或回笼”都行；逆回购只投放，回笼是正回购。',
  },
  166: {
    d: '公募基金是面向不特定公众公开募集、由基金管理人管理的基金；销售渠道包括场内和场外，并非都只在交易所销售。',
    w: '把公募基金等同于场内基金；把明星基金当“稳赚”，忽略风格与回撤。',
  },
  407: {
    d: '强制赎回是可转债触发募集说明书约定条件后，发行人按约定价格赎回未转股部分的行为。',
    w: '把“未转股份额”写成固定术语；实际应说“未转股部分/未转股债券”。',
  },
};

for (const [id, patch] of Object.entries(termFixes)) {
  Object.assign(terms[Number(id)], patch);
}

for (const concept of conceptsDoc.concepts) {
  const chapter = chapterByCode.get(concept.homeChapter);
  if (chapter) concept.category = chapter.collegeId;
  concept.notes = '';
  concept.assessment = [];
}

const quizIds = new Set(quiz.questions.map((q) => q.id));
// Keep only assessment ids that really exist; currently this removes all stale ids.
const removedAssessment = conceptsDoc.concepts.flatMap((c) => c.assessment).filter((id) => !quizIds.has(id));

fs.writeFileSync(`${root}/data/catalog/terms.json`, JSON.stringify(terms, null, 2) + '\n');
fs.writeFileSync(`${root}/planning/concepts.json`, JSON.stringify(conceptsDoc, null, 2) + '\n');

const dist = {};
for (const t of terms) dist[t.cat] = (dist[t.cat] ?? 0) + 1;
console.log(JSON.stringify({ terms: terms.length, dist, general: terms.filter((t) => t.cat === 'general').map((t) => t.t), removedAssessment: removedAssessment.length }, null, 2));

