import termsData from '@/data/catalog/terms.json';
import glossaryMetaData from '@/data/catalog/glossary-meta.json';
import conceptsData from '@/planning/concepts.json';
import type { Concept, LegacyTerm } from '@/lib/types';

export const legacyTerms = termsData as LegacyTerm[];
export const legacyGlossaryMeta = glossaryMetaData as {
  counts: Record<string, number>;
  cats: Array<{ key: string; name: string; desc: string; count: number }>;
  core: Array<{ i: number; t: string }>;
};
export const concepts = conceptsData.concepts as Concept[];

export interface GlossaryCategory {
  key: string;
  name: string;
  desc: string;
  count: number;
  conceptCount: number;
  color: string;
}

const CATEGORY_META: Record<string, { name: string; desc: string; color: string }> = {
  'market-rules': { name: '市场与制度', desc: '产品、发行、交易、结算、监管与指数。', color: '#5eead4' },
  'financial-math': { name: '财务数学与统计', desc: '时间价值、概率、统计、回归与仓位数学。', color: '#7dd3fc' },
  accounting: { name: '会计与财报', desc: '三表勾稽、收入、现金流、税务与造假识别。', color: '#93c5fd' },
  'company-valuation': { name: '公司与估值', desc: '商业模式、ROIC、DCF、倍数与公司行为。', color: '#c4b5fd' },
  technical: { name: '技术分析', desc: '结构、量价、筹码、多周期与回测边界。', color: '#f0abfc' },
  'capital-sentiment': { name: '资金、情绪与参与者', desc: '参与者、筹码、题材、情绪周期与博弈。', color: '#fda4af' },
  'fixed-income-derivatives': { name: '固定收益与衍生品', desc: '债券、久期、期货、期权与波动率。', color: '#fdba74' },
  'macro-cycle': { name: '宏观与周期', desc: '增长、通胀、利率、信用、汇率与 regime。', color: '#fcd34d' },
  'trading-system': { name: '交易系统、风控与心理', desc: '组合、执行、压力测试与行为偏差。', color: '#a3e635' },
  'quant-research': { name: '量化、研究与实战', desc: '数据、因子、回测、ML 与研究流水线。', color: '#67e8f9' },
  'products-participants': { name: '产品与参与者', desc: '股票、ETF、债券、衍生品与市场角色。', color: '#2dd4bf' },
  'price-chart': { name: '价格与图表', desc: 'K 线、均线、成交量与图表阅读。', color: '#38bdf8' },
  'volume-microstructure': { name: '量能与微观结构', desc: '订单、盘口、冲击成本与流动性。', color: '#818cf8' },
  'fundamental-valuation': { name: '基本面与估值', desc: '财报、估值、行业与公司分析。', color: '#a78bfa' },
  'derivatives-volatility': { name: '衍生品与波动率', desc: '期货、期权、希腊字母与波动率。', color: '#fb923c' },
  'system-risk': { name: '系统与风险', desc: '仓位、回撤、组合与压力测试。', color: '#84cc16' },
  'psychology-execution': { name: '心理与执行', desc: '偏差、纪律、日志与执行质量。', color: '#f472b6' },
  'data-research': { name: '数据与研究', desc: '数据、因子、回测与研究复现。', color: '#22d3ee' },
};

const conceptCountByCategory = new Map<string, number>();
for (const concept of concepts) {
  conceptCountByCategory.set(concept.category, (conceptCountByCategory.get(concept.category) ?? 0) + 1);
}

const legacyCountByCategory = new Map<string, number>();
const legacyNameByCategory = new Map<string, string>();
const legacyDescByCategory = new Map<string, string>();
for (const term of legacyTerms) {
  legacyCountByCategory.set(term.cat, (legacyCountByCategory.get(term.cat) ?? 0) + 1);
}
for (const cat of legacyGlossaryMeta.cats) {
  legacyNameByCategory.set(cat.key, cat.name);
  legacyDescByCategory.set(cat.key, cat.desc);
}

const allKeys = Array.from(
  new Set([
    ...Object.keys(CATEGORY_META),
    ...legacyGlossaryMeta.cats.map((cat) => cat.key),
    ...concepts.map((concept) => concept.category),
  ]),
);

export const glossaryCategories: GlossaryCategory[] = allKeys
  .map((key) => {
    const meta = CATEGORY_META[key] ?? {
      name: legacyNameByCategory.get(key) ?? key,
      desc: legacyDescByCategory.get(key) ?? '',
      color: '#94a3b8',
    };
    return {
      key,
      name: meta.name,
      desc: meta.desc,
      color: meta.color,
      count: legacyCountByCategory.get(key) ?? 0,
      conceptCount: conceptCountByCategory.get(key) ?? 0,
    };
  })
  .filter((category) => category.count > 0 || category.conceptCount > 0)
  .sort((a, b) => b.count + b.conceptCount - (a.count + a.conceptCount));

export function getGlossaryCategory(key: string): GlossaryCategory | undefined {
  return glossaryCategories.find((category) => category.key === key);
}

export function termsByCategory(key: string): LegacyTerm[] {
  return legacyTerms.filter((term) => term.cat === key);
}

export function conceptsByCategory(key: string): Concept[] {
  return concepts.filter((concept) => concept.category === key);
}

export function termHref(term: LegacyTerm): string {
  return `/glossary/term/${term.i}/`;
}

export function conceptHref(concept: Concept): string {
  return `/glossary/concept/${concept.id}/`;
}

export const termCount = legacyTerms.length;
export const conceptCount = concepts.length;
export const coreTermCount = legacyTerms.filter((term) => term.core).length;
export const glossaryCount = termCount + conceptCount;
