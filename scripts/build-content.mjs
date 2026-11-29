/**
 * Content migration: legacy content source in scripts/source/
 * (source.json + static.json + enrichment.json)
 * → Starlight MDX/MD pages, structure.json and sidebar.json.
 *
 * Run from the project root:  node scripts/build-content.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { htmlToMarkdown } from './lib/html-to-mdx.mjs';

import src from './source/source.json' with { type: 'json' };
import stat from './source/static.json' with { type: 'json' };
import enrichment from './source/enrichment.json' with { type: 'json' };
import entities from './source/entities.json' with { type: 'json' };
import playbook from './source/playbook.json' with { type: 'json' };

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'src/content/docs');
const DATA = path.join(ROOT, 'src/data');
const PUBLIC = path.join(ROOT, 'public');
const LEGACY = path.join(ROOT, 'scripts/source');
const STRUCTURE_FILE = path.join(DATA, 'structure.json');
const storedStructure = fs.existsSync(STRUCTURE_FILE) ? JSON.parse(fs.readFileSync(STRUCTURE_FILE, 'utf8')) : {};
const IS_WORKERS_CI = process.env.WORKERS_CI === '1';
const DEFAULT_WORKERS_SITE = 'https://stock.stray.fun';
const DEFAULT_PAGES_SITE = 'https://learnzwk.github.io';
const rawBase = process.env.BASE ?? (IS_WORKERS_CI ? '/' : '/stock/');
const normalizedBase = String(rawBase).replace(/^\/+|\/+$/g, '');
const BASE = normalizedBase ? `/${normalizedBase}` : '';
const HOME = BASE || '/';
const SITE = String(process.env.SITE ?? (IS_WORKERS_CI ? DEFAULT_WORKERS_SITE : DEFAULT_PAGES_SITE)).replace(/\/$/, '');
const RULE_DATE = storedStructure.ruleDate ?? '2026-11-26';
const ENR = enrichment.sections;
const generatedFiles = [];
const PROVENANCE = path.join(DATA, 'provenance.json');
const previousGenerated = fs.existsSync(PROVENANCE)
  ? JSON.parse(fs.readFileSync(PROVENANCE, 'utf8')).generatedFiles || []
  : [];

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

const SOURCE_HASHES = Object.fromEntries(
  ['source.json', 'static.json', 'enrichment.json', 'entities.json', 'playbook.json'].map((name) => [
    `scripts/source/${name}`,
    sha256(path.join(LEGACY, name)),
  ]),
);
const GENERATOR_HASH = sha256(fileURLToPath(import.meta.url));

/* ------------------------------------------------------------------ model */
const stages = src.DATA;
const chapters = [];
const points = [];
let n = 0;
stages.forEach((stage, si) => {
  stage.modules.forEach((mod, mi) => {
    n += 1;
    const ch = { no: n, si, mi, key: `${si + 1}-${mi + 1}`, mod, stage, points: [] };
    mod.points.forEach((p, pi) => {
      const sec = Object.assign({}, p, {
        pi,
        key: `${n}.${pi + 1}`,
        slug: `${n}-${pi + 1}`,
        chapter: ch,
      });
      ch.points.push(sec);
      points.push(sec);
    });
    chapters.push(ch);
  });
});
const chByNo = Object.fromEntries(chapters.map((c) => [c.no, c]));

function validateSourceStructure() {
  const problems = [];
  if (!Array.isArray(stages) || stages.length === 0) problems.push('source.DATA must be a non-empty array of stages');
  for (const [si, stage] of stages.entries()) {
    if (!Array.isArray(stage.modules) || stage.modules.length === 0)
      problems.push(`stage ${si + 1}: modules must be non-empty`);
    if (typeof stage.name !== 'string' || !stage.name.trim()) problems.push(`stage ${si + 1}: name is required`);
    if (typeof stage.output !== 'string' || !stage.output.trim()) problems.push(`stage ${si + 1}: output is required`);
    for (const field of ['tag', 'period', 'goal', 'desc', 'taskNote', 'examNote']) {
      if (typeof stage[field] !== 'string' || !stage[field].trim())
        problems.push(`stage ${si + 1}: ${field} is required`);
    }
    if (!Array.isArray(stage.tasks) || !stage.tasks.length) problems.push(`stage ${si + 1}: tasks must be non-empty`);
    else {
      for (const [ti, task] of stage.tasks.entries()) {
        if (typeof task.t !== 'string' || !task.t.trim() || typeof task.d !== 'string' || !task.d.trim()) {
          problems.push(`stage ${si + 1}.task ${ti + 1}: t/d are required`);
        }
      }
    }
    if (!Array.isArray(stage.exam) || !stage.exam.length) problems.push(`stage ${si + 1}: exam must be non-empty`);
    else if (stage.exam.some((item) => typeof item !== 'string' || !item.trim())) {
      problems.push(`stage ${si + 1}: exam entries must be non-empty strings`);
    }
    for (const [mi, mod] of (stage.modules || []).entries()) {
      if (typeof mod.name !== 'string' || !mod.name.trim())
        problems.push(`stage ${si + 1}.${mi + 1}: chapter name is required`);
      if (!Array.isArray(mod.points) || mod.points.length === 0)
        problems.push(`stage ${si + 1}.${mi + 1}: sections must be non-empty`);
    }
  }
  for (const ch of chapters) {
    if (!src.DEEP || typeof src.DEEP[ch.key] !== 'string' || !src.DEEP[ch.key].trim()) {
      problems.push(`chapter ${ch.no}: DEEP["${ch.key}"] is required`);
    } else if (!deepMarkdown(ch.key).intro) {
      problems.push(`chapter ${ch.no}: DEEP["${ch.key}"] must include a 本章要解决的问题 paragraph`);
    }
    for (const [pi, p] of ch.points.entries()) {
      const where = `chapter ${ch.no}.${pi + 1}`;
      for (const field of ['t', 'plain', 'en', 'sum', 'fit', 'fail', 'trap']) {
        if (typeof p[field] !== 'string' || !p[field].trim()) problems.push(`${where}: ${field} is required`);
      }
      for (const field of ['logic', 'use']) {
        if (p[field] != null && !Array.isArray(p[field])) problems.push(`${where}: ${field} must be an array`);
      }
    }
  }
  if (src.DEEP && Object.keys(src.DEEP).length !== chapters.length) {
    problems.push(`DEEP has ${Object.keys(src.DEEP).length} keys but there are ${chapters.length} chapters`);
  }
  for (const [key, value] of Object.entries(PREREQ)) {
    if (!chByNo[Number(key)]) problems.push(`PREREQ key ${key}: chapter does not exist`);
    if (!chByNo[value]) problems.push(`PREREQ ${key} -> ${value}: chapter does not exist`);
  }
  for (const [key, values] of Object.entries(RELATED)) {
    if (!chByNo[Number(key)]) problems.push(`RELATED key ${key}: chapter does not exist`);
    for (const value of values) if (!chByNo[value]) problems.push(`RELATED ${key} -> ${value}: chapter does not exist`);
  }
  if (problems.length) {
    console.error('\n✖ Source structure failed:\n');
    for (const problem of problems) console.error(`  ${problem}`);
    console.error('\nFix scripts/source/source.json before generating.\n');
    process.exit(1);
  }
}

const PREREQ = {
  2: 1,
  3: 2,
  4: 3,
  5: 4,
  6: 5,
  7: 6,
  8: 7,
  9: 8,
  10: 9,
  11: 10,
  12: 11,
  13: 12,
  14: 13,
  15: 14,
  16: 15,
  17: 15,
  18: 14,
  19: 16,
  20: 19,
  21: 20,
  22: 16,
  23: 20,
  24: 23,
  25: 23,
  26: 2,
  27: 19,
  28: 2,
  29: 20,
  30: 23,
  31: 25,
  32: 9,
  33: 28,
  34: 26,
  35: 27,
  36: 30,
  37: 31,
  38: 36,
  39: 38,
  40: 16,
  41: 17,
  42: 33,
  43: 30,
  44: 21,
  45: 25,
  46: 36,
  47: 20,
  48: 23,
  49: 10,
  50: 10,
  51: 2,
  52: 27,
};
const RELATED = {
  16: [40],
  17: [41],
  21: [44],
  25: [45],
  28: [33, 42],
  30: [43],
  33: [42],
  36: [46],
  37: [46],
  40: [16],
  41: [17],
  42: [28, 33],
  43: [30],
  44: [21],
  45: [25],
  46: [36, 37],
};
validateSourceStructure();

/* Legacy content corrections now live in scripts/source/source.json itself.
 * Keep this coercion helper so generated templates never interpolate null. */
function fixText(s) {
  return String(s == null ? '' : s);
}

/* ---------------------------------------------------------------- helpers */
const pad = (x) => String(x).padStart(2, '0');
const cnNum = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const stageLabel = (si) => cnNum[si + 1] || String(si + 1);
const stageUrl = (si) => `${BASE}/stage/${si + 1}/`;
const chapterUrl = (ch) => `${BASE}/chapter/${pad(ch.no)}/`;
const sectionUrl = (sec) => `${chapterUrl(sec.chapter)}${sec.slug}/`;
const termUrl = (t) => `${BASE}/glossary/${t.cat}/#term-${t.i}`;
const entityUrl = (e) => `${BASE}/entity/${e.slug}/`;
const ENTITY_TYPE = { person: '人物', institution: '机构' };

function plain(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function clipText(s, max) {
  const text = plain(s);
  if (text.length <= max) return text;
  const cut = text.slice(0, Math.max(0, max - 1)).replace(/[，。；：、,.;:！？!?\s]+$/, '');
  return `${cut}…`;
}
function escText(s) {
  return String(s == null ? '' : s)
    .replace(/\\/g, '\\\\')
    .replace(/([*_[\]`<>{}])/g, '\\$1');
}
/** inline markdown: keep **bold** markers, escape everything else MDX would eat */
function md(s) {
  const str = String(s == null ? '' : s);
  let out = '';
  let last = 0;
  for (const m of str.matchAll(/\*\*(.+?)\*\*/g)) {
    out += escText(str.slice(last, m.index)) + '**' + escText(m[1]) + '**';
    last = m.index + m[0].length;
  }
  out += escText(str.slice(last));
  return out;
}
/** remap Markdown headings so legacy pages start at the requested level without skipping. */
function normalizeHeadings(markdown, start = 2) {
  const levels = [...markdown.matchAll(/^(#{1,6}) /gm)].map((match) => match[1].length);
  const unique = [...new Set(levels)].sort((a, b) => a - b);
  const mapped = new Map(unique.map((level, index) => [level, Math.min(6, start + index)]));
  return markdown.replace(/^(#{1,6}) /gm, (_, hashes) => `${'#'.repeat(mapped.get(hashes.length) ?? start)} `);
}
function yamlValue(v) {
  if (Array.isArray(v)) return JSON.stringify(v);
  if (v !== null && typeof v === 'object') return JSON.stringify(v);
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return JSON.stringify(String(v));
}
function fm(obj) {
  const meta = { ...obj };
  if (typeof meta.description === 'string') {
    const description = meta.description.trim();
    if (description.length < 110 && !description.includes('股票六阶成长体系')) {
      meta.description = clipText(
        `${description} 股票六阶成长体系：从零基础到顶尖交易者的系统教程，覆盖交易规则、K 线、基本面、估值、风控、战法卡与工具。`,
        150,
      );
    }
  }
  const lines = ['---'];
  for (const [k, v] of Object.entries(meta)) {
    if (v === undefined || v === null) continue;
    lines.push(`${k}: ${yamlValue(v)}`);
  }
  lines.push('---');
  return lines.join('\n') + '\n\n';
}
function write(rel, content) {
  const file = path.resolve(DOCS, rel);
  if (!file.startsWith(`${DOCS}${path.sep}`)) {
    throw new Error(`Generated page escapes src/content/docs: ${rel}`);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n'), 'utf8');
  generatedFiles.push(rel);
  return file;
}
function pruneEmptyDirs(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const child = path.join(dir, entry.name);
    pruneEmptyDirs(child);
    if (fs.readdirSync(child).length === 0) fs.rmdirSync(child);
  }
}
function pruneGeneratedPages() {
  const keep = new Set(generatedFiles);
  let removed = 0;
  for (const rel of previousGenerated) {
    if (keep.has(rel)) continue;
    const abs = path.join(DOCS, rel.replace(/\\/g, '/'));
    if (!abs.startsWith(`${DOCS}${path.sep}`)) continue;
    if (fs.existsSync(abs)) {
      fs.rmSync(abs, { force: true });
      removed += 1;
    }
  }
  pruneEmptyDirs(DOCS);
  if (removed) console.log(`pruned ${removed} stale generated page(s)`);
}
function readMins(ch) {
  const len = ch.points.reduce(
    (a, p) =>
      a +
      plain([p.plain, p.analogy, ...(p.logic || []), ...(p.use || []), p.fit, p.fail, p.trap, p.sum].join('')).length,
    0,
  );
  return Math.max(3, Math.round((len + plain(src.DEEP[ch.key] || '').length) / 340));
}
function sectionMins(sec) {
  const len = plain(
    [sec.plain, sec.analogy, ...(sec.logic || []), ...(sec.use || []), sec.fit, sec.fail, sec.trap, sec.sum].join(''),
  ).length;
  return Math.max(1, Math.round(len / 330));
}

/* -------------------------------------------------------------- glossary */
const CATS = [
  {
    key: 'derivatives',
    name: '衍生品与波动率',
    desc: '期货、期权、结构化与希腊字母：把“非线性风险”讲清楚。',
    re: /期权|期货|远期|掉期|互换|基差|波动率|Delta|Gamma|Theta|Vega|希腊|保证金|行权|合约|套利|对冲|结构化|杠杆|雪球|可转债|权证/i,
  },
  {
    key: 'macro',
    name: '宏观、利率与周期',
    desc: '利率、通胀、汇率与周期：所有资产共同的定价背景。',
    re: /GDP|CPI|PPI|PMI|利率|通胀|通缩|货币政策|财政|汇率|周期|美林|收益率曲线|债券|信用|利差|降准|降息|加息|M2|社融|库存|基钦|康波/i,
  },
  {
    key: 'psych',
    name: '心理与行为金融',
    desc: '贪婪、恐惧、锚定与过度自信：亏损常常发生在脑子里。',
    re: /情绪|心理|认知|锚定|损失厌恶|过度自信|羊群|FOMO|贪婪|恐惧|纪律|偏见|禀赋|确认偏误|沉没成本|处置效应|赌徒/i,
  },
  {
    key: 'system',
    name: '交易系统与风控',
    desc: '仓位、止损、回撤、期望值：把方法变成能活的系统。',
    re: /仓位|止损|止盈|回撤|凯利|资金管理|盈亏比|胜率|期望|赔率|风险预算|头寸|加仓|减仓|清仓|止损单|移动止损|最大回撤|夏普|索提诺|波动率目标/i,
  },
  {
    key: 'capital',
    name: '资金、筹码与参与者',
    desc: '主力、游资、北向、龙虎榜：看清牌桌上是谁。',
    re: /主力|游资|北向|龙虎榜|筹码|换手|融资|融券|大宗|股东|机构|基金|ETF|LOF|REIT|申购|赎回|份额|限售|解禁|质押|增减持|席位|量比|委比/i,
  },
  {
    key: 'fundamental',
    name: '基本面与估值',
    desc: 'PE、PB、ROE、现金流：价格背后的生意。',
    re: /PE|PB|PS|PEG|ROE|ROA|毛利|净利|营收|现金流|负债|估值|市值|股息|分红|EPS|财报|会计|审计|商誉|存货|应收|应付|自由现金流|DCF|折现|净资产|总资产|周转|净利率|毛利率|资产负债|利润|收入|EBIT|EBITDA/i,
  },
  {
    key: 'technical',
    name: '技术分析',
    desc: 'K 线、均线、量能、指标与形态：价格的痕迹。',
    re: /K线|K 线|均线|MA|MACD|KDJ|RSI|BOLL|布林|成交量|量能|形态|趋势|支撑|压力|背离|金叉|死叉|缺口|波浪|缠论|指标|CCI|OBV|ATR|BIAS|DMI|SAR|周期|箱体|颈线|中枢|分型|笔|线段/i,
  },
  {
    key: 'rules',
    name: '交易规则与市场结构',
    desc: '涨跌停、T+1、集合竞价、退市：先活下来，再谈技术。',
    re: /涨停|跌停|涨跌幅|竞价|T\+1|T\+0|结算|一手|股|停牌|退市|ST|IPO|上市|板块|北交所|科创板|创业板|主板|港股|美股|代码|集合|盘前|盘后|交割|印花税|过户|分红除息|除权|除息|配股|增发|回购/i,
  },
  { key: 'general', name: '基础概念', desc: '其余跨主题的通用词汇，按出现顺序收录。', re: /./ },
];
function categorise(term) {
  const hay = `${term.t} ${term.d}`;
  for (const c of CATS) if (c.re.test(hay)) return c.key;
  return 'general';
}

const glossary = src.GLOSSARY.map((g, i) => ({
  i,
  t: g.t,
  d: g.d,
  w: g.w || '',
  cat: categorise(g),
}));
{
  const problems = [];
  const names = new Set();
  for (const [i, term] of glossary.entries()) {
    if (typeof term.t !== 'string' || !term.t.trim()) problems.push(`term ${i}: t is required`);
    if (typeof term.d !== 'string' || !term.d.trim()) problems.push(`term ${term.t || i}: d is required`);
    if (names.has(term.t)) problems.push(`term "${term.t}": duplicate name`);
    names.add(term.t);
  }
  if (problems.length) {
    console.error('\n✖ Glossary source failed:\n');
    for (const problem of problems) console.error(`  ${problem}`);
    console.error('\nFix scripts/source/source.json before generating.\n');
    process.exit(1);
  }
}

/* frequency of every term across all sections */
const termFreq = new Map();
const hayBySection = points.map((p) =>
  plain([p.t, p.plain, p.analogy, ...(p.logic || []), ...(p.use || []), p.sum].join(' ')),
);
for (const g of glossary) {
  let c = 0;
  for (const h of hayBySection) if (h.includes(g.t)) c += 1;
  termFreq.set(g.t, c);
}

/* core terms = named in a section title, or clearly topic-defining */
const coreTerms = glossary
  .map((g) => ({ ...g, freq: termFreq.get(g.t) || 0, inTitle: points.some((p) => p.t.includes(g.t)) }))
  .filter((g) => g.t.length >= 2 && (g.inTitle || g.freq >= 12))
  .sort((a, b) => Number(b.inTitle) - Number(a.inTitle) || b.freq - a.freq)
  .slice(0, 56);

const coreByIndex = new Map(coreTerms.map((t) => [t.i, t]));
glossary.forEach((g) => {
  g.core = coreByIndex.has(g.i);
});

/* inline term cards: specific, not ubiquitous, longest match first */
const STOP = new Set(['股票', '市场', '交易', '价格', '风险', '投资', '资金', '公司', '指数', '时间']);
function termsForSection(sec) {
  const hay = plain([sec.t, sec.plain, ...(sec.logic || []), ...(sec.use || []), sec.sum].join(' '));
  const cands = glossary
    .filter((g) => g.t.length >= 2 && !STOP.has(g.t))
    .filter((g) => (termFreq.get(g.t) || 0) >= 2 && (termFreq.get(g.t) || 0) <= 30)
    .filter((g) => hay.includes(g.t))
    .sort((a, b) => b.t.length - a.t.length);
  const picked = [];
  for (const c of cands) {
    if (picked.some((p) => p.t.includes(c.t))) continue;
    picked.push(c);
    if (picked.length === 3) break;
  }
  return picked;
}

/* ------------------------------------------------------------- deep read */
function deepMarkdown(key) {
  const html = src.DEEP[key] || '';
  const cleaned = html.replace('<h4>逐讲精讲</h5>', '<h4>逐讲精讲</h4>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const introMatch = cleaned.match(/<h4>\s*本章要解决的问题\s*<\/h4>\s*<p>([\s\S]*?)<\/p>/);
  const intro = introMatch ? plain(introMatch[1]) : '';
  const rest = introMatch ? cleaned.replace(introMatch[0], '') : cleaned;
  return { intro, markdown: htmlToMarkdown(rest, { headingShift: -1, components: true }) };
}

/* ----------------------------------------------------------- enrichment */
const FIG_SIZE = {};
function figSize(name) {
  if (FIG_SIZE[name]) return FIG_SIZE[name];
  const file = path.join(LEGACY, 'fig', `${name}.svg`);
  if (!fs.existsSync(file)) {
    throw new Error(`Figure source is missing: scripts/source/fig/${name}.svg`);
  }
  const svg = fs.readFileSync(file, 'utf8');
  const raw = /viewBox="([^"]+)"/.exec(svg)?.[1]?.trim();
  const parts = raw ? raw.split(/\s+/).map(Number) : [];
  const [width, height] = parts.length === 4 ? [parts[2], parts[3]] : [0, 0];
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error(`Figure source has an invalid viewBox: scripts/source/fig/${name}.svg`);
  }
  FIG_SIZE[name] = { w: width, h: height };
  return FIG_SIZE[name];
}

/* ------------------------------------------------------------- embeds */
const CHART_IMPORTS = `import ohlcDemo from '@/data/ohlc-demo.json';
import StockChart from '@/components/islands/StockChart';
import CandleChart from '@/components/islands/CandleChart';`;
const CALC_IMPORTS = `import ValuationCalculator from '@/components/islands/ValuationCalculator';
import PositionCalculator from '@/components/islands/PositionCalculator';
import ReturnCalculator from '@/components/islands/ReturnCalculator';`;

const EMBEDS = {
  4.1: () => `${CHART_IMPORTS}

## 把 K 线读成数据

下面的图使用一份**合成示例行情**（DEMO 标的，{ohlcDemo.length} 个交易日，非真实数据），用来演示组件如何接入：组件只接收 \`symbol\`、\`data\`、\`range\` 三个 props，数据从 \`src/data/ohlc-demo.json\` 注入，不在组件里硬编码任何行情。

<StockChart client:visible symbol="DEMO · 600000" data={ohlcDemo} range={ohlcDemo.length + 'D'} />

同一个数据源也可以切换成 TradingView 的 lightweight-charts 渲染，交互更接近专业看盘软件：

<CandleChart client:visible symbol="DEMO · 600000" data={ohlcDemo} range={ohlcDemo.length + 'D'} />`,
  10.1: () => `${CALC_IMPORTS}

## 用计算器把估值算一遍

读到 PE、PB、股息率时，别只在纸上比划。下面这个估值计算器可以立刻把“价格、每股收益、每股净资产、分红”换成可比较的数字：

<ValuationCalculator client:visible />`,
  15.1: () => `${CALC_IMPORTS}

## 先算能亏多少，再算能赚多少

仓位不是“感觉”，而是三个数字：账户权益、单笔风险比例、止损距离。把它们填进去，得到的是可执行的手数，而不是情绪：

<PositionCalculator client:visible />`,
  17.1: () => `${CALC_IMPORTS}

## 复利与年化：把长期收益拆开

“十年十倍”听起来很美，换算成年化才知道难度。这个收益率计算器同时给出累计收益、年化收益与最大回撤下的恢复难度：

<ReturnCalculator client:visible />`,
};

/* -------------------------------------------------------------- section */
function sectionPage(sec) {
  const ch = sec.chapter;
  const en = ENR[sec.key] || {};
  const mins = sectionMins(sec);
  const terms = termsForSection(sec).map((t) => ({
    t: t.t,
    d: t.d,
    w: t.w,
    url: termUrl(t),
    core: t.core,
  }));
  const chapterTerms = Array.from(new Set(terms.map((t) => t.url.split('#')[0])));
  const links = [
    chapterUrl(ch),
    stageUrl(ch.si),
    ...(points.indexOf(sec) > 0 ? [sectionUrl(points[points.indexOf(sec) - 1])] : []),
    ...(points.indexOf(sec) < points.length - 1 ? [sectionUrl(points[points.indexOf(sec) + 1])] : []),
    ...chapterTerms,
  ];
  const prereq = PREREQ[ch.no] ? chByNo[PREREQ[ch.no]] : null;
  const related = (RELATED[ch.no] || []).map((x) => chByNo[x]).filter(Boolean);
  for (const c of [prereq, ...related]) if (c) links.push(chapterUrl(c));

  let figure = '';
  if (en.fig) {
    figSize(en.fig);
    const caption = en.figCap ? plain(en.figCap) : plain(sec.t);
    const note = en.figNote ? plain(en.figNote) : '';
    figure = `<Figure
  src="${BASE}/fig/${en.fig}.svg"
  alt="${caption.replace(/"/g, '&quot;')}"
  caption="图 ${ch.no}-${ch.points.indexOf(sec) + 1} · ${caption.replace(/"/g, '&quot;')}"
  note="${note.replace(/"/g, '&quot;')}"
/>`;
  }
  const inset = en.inset
    ? `<Inset title="${plain(en.insetTitle || '补充').replace(/"/g, '&quot;')}">

${htmlToMarkdown(en.inset, { components: true })}

</Inset>`
    : '';

  const logic = (sec.logic || []).length
    ? `<Block title="底层原理" kicker="WHY">

${sec.logic.map((x) => `1. ${md(fixText(x))}`).join('\n')}

</Block>`
    : '';
  const use = (sec.use || []).length
    ? `<Block title="实战用法" kicker="HOW">

${sec.use.map((x) => `1. ${md(fixText(x))}`).join('\n')}

</Block>`
    : '';

  const body = `${fm({
    title: `${ch.no}.${sec.pi + 1} ${plain(sec.t)}`,
    description: clipText(fixText(sec.plain), 150),
    links,
    tags: [ch.stage.name],
    tableOfContents: true,
    hideTitle: true,
  })}import SectionHero from '@/components/mdx/SectionHero.astro';
import Figure from '@/components/mdx/Figure.astro';
import Inset from '@/components/mdx/Inset.astro';
import Analogy from '@/components/mdx/Analogy.astro';
import Block from '@/components/mdx/Block.astro';
import Bounds from '@/components/mdx/Bounds.astro';
import Remember from '@/components/mdx/Remember.astro';
import TermCards from '@/components/mdx/TermCards.astro';
import ChapterFoot from '@/components/mdx/ChapterFoot.astro';
import LocalGraph from '@/components/mdx/LocalGraph.astro';
import { Aside } from '@astrojs/starlight/components';
import Case from '@/components/mdx/Case.astro';
import Formula from '@/components/mdx/Formula.astro';

<SectionHero
  no="${ch.no}.${sec.pi + 1}"
  title="${plain(sec.t).replace(/"/g, '&quot;')}"
  en="${plain(sec.en || '').replace(/"/g, '&quot;')}"
  stage={${ch.si + 1}}
  stageName="${ch.stage.name}"
  chapterNo={${ch.no}}
  chapterTitle="${plain(ch.mod.name).replace(/"/g, '&quot;')}"
  chapterHref="${chapterUrl(ch)}"
  minutes={${mins}}
  sectionCount={${ch.points.length}}
  sectionIndex={${sec.pi + 1}}
/>

${md(fixText(sec.plain))}

${figure}

${inset}

${sec.analogy ? `<Analogy>\n\n${md(fixText(sec.analogy))}\n\n</Analogy>` : ''}

${logic}

${use}

<Bounds
  fit="${plain(fixText(sec.fit || '—')).replace(/"/g, '&quot;')}"
  fail="${plain(fixText(sec.fail || '—')).replace(/"/g, '&quot;')}"
  trap="${plain(fixText(sec.trap || '—')).replace(/"/g, '&quot;')}"
/>

<Remember>

${md(fixText(sec.sum))}

</Remember>

${terms.length ? `<TermCards terms={${JSON.stringify(terms)}} />` : ''}

${EMBEDS[sec.key] ? EMBEDS[sec.key]() : ''}

<LocalGraph current="${sectionUrl(sec)}" parent="${chapterUrl(ch)}" stage="${stageUrl(ch.si)}" />

<ChapterFoot
  chapterNo={${ch.no}}
  chapterTitle="${plain(ch.mod.name).replace(/"/g, '&quot;')}"
  chapterHref="${chapterUrl(ch)}"
  stageHref="${stageUrl(ch.si)}"
  stageName="${ch.stage.name}"
/>`;
  return write(`chapter/${pad(ch.no)}/${sec.slug}.mdx`, body);
}

/* -------------------------------------------------------------- chapter */
function chapterPage(ch) {
  const deep = deepMarkdown(ch.key);
  const intro = deep.intro || plain(ch.stage.desc);
  const mins = readMins(ch);
  const sections = ch.points.map((p) => ({
    no: `${ch.no}.${p.pi + 1}`,
    title: plain(p.t),
    en: plain(p.en || ''),
    sum: plain(fixText(p.sum)),
    url: sectionUrl(p),
    mins: sectionMins(p),
  }));
  const prereq = PREREQ[ch.no] ? chByNo[PREREQ[ch.no]] : null;
  const related = (RELATED[ch.no] || []).map((x) => chByNo[x]).filter(Boolean);
  const links = [
    stageUrl(ch.si),
    ...ch.points.map(sectionUrl),
    ...(prereq ? [chapterUrl(prereq)] : []),
    ...related.map(chapterUrl),
  ];
  const review = ch.points.map((p) => `- **${ch.no}.${p.pi + 1} ${plain(p.t)}**：${md(fixText(p.sum))}`).join('\n');
  const ex = ch.points;
  const pairExercise =
    ex.length >= 2
      ? `用一句话分别解释「${plain(ex[0].t)}」与「${plain(ex[1].t)}」`
      : `用一句话解释「${plain(ex[0].t)}」`;
  const appliedSection = ex[2] || ex[1] || ex[0];

  const body = `${fm({
    title: `第 ${ch.no} 章 · ${plain(ch.mod.name)}`,
    description: `${clipText(intro, 120)}${intro.trim() ? ' ' : ''}本章 ${ch.points.length} 节。`,
    links,
    tags: [ch.stage.name],
    hideTitle: true,
  })}import ChapterHero from '@/components/mdx/ChapterHero.astro';
import ChapterMap from '@/components/mdx/ChapterMap.astro';
import Case from '@/components/mdx/Case.astro';
import Formula from '@/components/mdx/Formula.astro';
import Inset from '@/components/mdx/Inset.astro';
import { Aside } from '@astrojs/starlight/components';
import ChapterFoot from '@/components/mdx/ChapterFoot.astro';

<ChapterHero
  no="${ch.no}"
  title="${plain(ch.mod.name).replace(/"/g, '&quot;')}"
  stage={${ch.si + 1}}
  stageName="${ch.stage.name}"
  stageHref="${stageUrl(ch.si)}"
  lead="${intro.replace(/"/g, '&quot;')}"
  sectionCount={${ch.points.length}}
  minutes={${mins}}
  prereqTitle="${prereq ? `第 ${prereq.no} 章 · ${plain(prereq.mod.name).replace(/"/g, '&quot;')}` : ''}"
  prereqHref="${prereq ? chapterUrl(prereq) : ''}"
/>

## 本章 ${ch.points.length} 节

<ChapterMap sections={${JSON.stringify(sections)}} />

## 章末深读

${deep.markdown}

## 本章复盘

${review}

## 章末练习

1. ${pairExercise}，并各举一个反例。
2. 选一只真实标的，用「${plain(appliedSection.t)}」的方法做一次分析，写下判断、依据、反证与失效条件。
3. 从本章挑 3 个「失效」条件，说明哪一个最容易让你亏钱，并写一条对应的 if-then 规则。

${related.length ? `## 同主题继续\n\n${related.map((r) => `- [第 ${r.no} 章 · ${plain(r.mod.name)}](${chapterUrl(r)})`).join('\n')}\n` : ''}

<ChapterFoot
  chapterNo={${ch.no}}
  chapterTitle="${plain(ch.mod.name).replace(/"/g, '&quot;')}"
  chapterHref="${chapterUrl(ch)}"
  stageHref="${stageUrl(ch.si)}"
  stageName="${ch.stage.name}"
/>`;
  return write(`chapter/${pad(ch.no)}/index.mdx`, body);
}

/* ---------------------------------------------------------------- stage */
function stagePage(si) {
  const stage = stages[si];
  const chs = chapters.filter((c) => c.si === si);
  const totalSec = chs.reduce((a, c) => a + c.points.length, 0);
  const totalMin = chs.reduce((a, c) => a + readMins(c), 0);
  const links = [
    ...chs.map(chapterUrl),
    ...(si > 0 ? [stageUrl(si - 1)] : []),
    ...(si < stages.length - 1 ? [stageUrl(si + 1)] : []),
  ];
  const body = `${fm({
    title: `第${stageLabel(si)}阶 · ${plain(stage.name)}`,
    description: clipText(stage.goal, 150),
    links,
    tags: [stage.name],
    hideTitle: true,
  })}import StageHero from '@/components/mdx/StageHero.astro';
import ChapterGrid from '@/components/mdx/ChapterGrid.astro';
import LocalGraph from '@/components/mdx/LocalGraph.astro';

<StageHero
  stage={${si + 1}}
  name="${plain(stage.name)}"
  tag="${plain(stage.tag)}"
  period="${plain(stage.period)}"
  goal="${plain(stage.goal).replace(/"/g, '&quot;')}"
  chapterCount={${chs.length}}
  sectionCount={${totalSec}}
  minutes={${totalMin}}
/>

## 这一阶解决什么

${md(fixText(stage.desc))}

## 学完的产出

${stage.output
  .split(' + ')
  .map((x) => `- ${md(x)}`)
  .join('\n')}

## 章节地图 · ${chs.length} 章 ${totalSec} 节

<ChapterGrid chapters={${JSON.stringify(
    chs.map((c) => ({
      no: c.no,
      title: plain(c.mod.name),
      url: chapterUrl(c),
      sectionCount: c.points.length,
      minutes: readMins(c),
      lead: (deepMarkdown(c.key).intro || '').replace(/\s+/g, ' ').trim(),
    })),
  )}} />

## 训练任务

${stage.tasks.map((t, i) => `${i + 1}. **${md(t.t)}** ${md(t.d)}`).join('\n')}

> ${md(stage.taskNote)}

## 过关标准

${stage.exam.map((e, i) => `${i + 1}. ${md(e)}`).join('\n')}

> ${md(stage.examNote)}

<LocalGraph current="${stageUrl(si)}" />
`;
  return write(`stage/${si + 1}.mdx`, body);
}

/* -------------------------------------------------------------- exports */
function exportData() {
  fs.mkdirSync(DATA, { recursive: true });
  const structure = {
    base: `${BASE}/`,
    site: SITE,
    title: '股票六阶成长体系',
    ruleDate: RULE_DATE,
    counts: {
      stages: stages.length,
      chapters: chapters.length,
      sections: points.length,
      terms: glossary.length,
      entities: entities.length,
      playbook: playbook.length,
    },
    stages: stages.map((s, si) => ({
      n: si + 1,
      cn: stageLabel(si),
      name: plain(s.name),
      tag: plain(s.tag),
      goal: plain(s.goal),
      period: plain(s.period),
      output: plain(s.output),
      url: stageUrl(si),
      chapterCount: chapters.filter((c) => c.si === si).length,
      sectionCount: chapters.filter((c) => c.si === si).reduce((a, c) => a + c.points.length, 0),
      minutes: chapters.filter((c) => c.si === si).reduce((a, c) => a + readMins(c), 0),
      chapters: chapters
        .filter((c) => c.si === si)
        .map((c) => ({
          no: c.no,
          title: plain(c.mod.name),
          url: chapterUrl(c),
          sectionCount: c.points.length,
          minutes: readMins(c),
        })),
    })),
    routes: src.ROUTES.map((r) => ({
      key: r.key,
      tag: plain(r.tag),
      name: plain(r.name),
      sub: plain(r.sub),
      cycle: plain(r.cycle),
      time: plain(r.time),
      core: plain(r.core),
      steps: r.steps,
    })),
  };
  fs.writeFileSync(path.join(DATA, 'structure.json'), JSON.stringify(structure, null, 2), 'utf8');

  const sidebar = [
    {
      label: '开始',
      items: [
        { label: '总览', link: `${BASE}/` },
        { label: '前言与读法', link: `${BASE}/preface/` },
        { label: '知识图谱', link: `${BASE}/graph/` },
        { label: '术语速查', link: `${BASE}/glossary/` },
        { label: '人物与机构', link: `${BASE}/entity/` },
        { label: '工具台', link: `${BASE}/tools/` },
        { label: '模拟交易', link: `${BASE}/tools/simulator/` },
      ],
    },
    ...stages.map((s, si) => ({
      label: `第${stageLabel(si)}阶 · ${plain(s.name)}`,
      collapsed: true,
      items: [
        { label: '阶导览', link: stageUrl(si) },
        ...chapters
          .filter((c) => c.si === si)
          .map((c) => ({
            label: `第 ${c.no} 章 · ${plain(c.mod.name)}`,
            collapsed: true,
            items: [
              { label: '本章导览', link: chapterUrl(c) },
              ...c.points.map((p) => ({ label: `${c.no}.${p.pi + 1} ${plain(p.t)}`, link: sectionUrl(p) })),
            ],
          })),
      ],
    })),
    {
      label: '附录与工具',
      collapsed: true,
      items: [
        { label: '附录总览', link: `${BASE}/appendix/` },
        { label: '指标手册', link: `${BASE}/appendix/indicators/` },
        { label: '公式库', link: `${BASE}/appendix/formulas/` },
        { label: '形态图鉴', link: `${BASE}/appendix/patterns/` },
        { label: '流派地图', link: `${BASE}/appendix/schools/` },
        { label: '战法卡', link: `${BASE}/appendix/playbook/` },
        { label: '衍生品图鉴', link: `${BASE}/appendix/derivatives/` },
        { label: '教学案例', link: `${BASE}/appendix/cases/` },
        { label: '90 天训练', link: `${BASE}/appendix/pro-training/` },
        { label: '数学与统计', link: `${BASE}/appendix/math/` },
        { label: '高频问题', link: `${BASE}/appendix/faq/` },
        { label: '执行清单', link: `${BASE}/appendix/checklist/` },
        { label: '规则速查', link: `${BASE}/appendix/rules/` },
        { label: '来源与证据', link: `${BASE}/appendix/sources/` },
        { label: '两条路线', link: `${BASE}/appendix/routes/` },
        { label: '第 0 篇 · 训练', link: `${BASE}/appendix/training/` },
      ],
    },
  ];
  const stripBase = (items) =>
    items.map((i) => ({
      ...i,
      ...(i.link ? { link: i.link.startsWith(BASE) ? i.link.slice(BASE.length) || '/' : i.link } : {}),
      ...(i.items ? { items: stripBase(i.items) } : {}),
    }));
  const sidebarOut = stripBase(sidebar);
  fs.writeFileSync(path.join(DATA, 'sidebar.json'), JSON.stringify(sidebarOut, null, 2), 'utf8');

  const terms = glossary.map((g) => ({
    ...g,
    catName: CATS.find((c) => c.key === g.cat).name,
    url: `${BASE}/glossary/${g.cat}/#term-${g.i}`,
    coreUrl: g.core ? `${BASE}/glossary/term/${g.i}/` : '',
  }));
  fs.writeFileSync(path.join(DATA, 'terms.json'), JSON.stringify(terms, null, 2), 'utf8');

  const meta = {
    counts: structure.counts,
    cats: CATS.map((c) => ({
      key: c.key,
      name: c.name,
      desc: c.desc,
      count: glossary.filter((g) => g.cat === c.key).length,
    })),
    core: coreTerms.map((t) => ({ i: t.i, t: t.t })),
  };
  fs.writeFileSync(path.join(DATA, 'glossary-meta.json'), JSON.stringify(meta, null, 2), 'utf8');
  return { structure, sidebar };
}

/* --------------------------------------------------------------- assets */
function copyAssets() {
  // Mirror, not merge: a deleted source figure must not leave a stale public
  // asset behind that Figure.astro would happily inline.
  fs.rmSync(path.join(PUBLIC, 'fig'), { recursive: true, force: true });
  fs.mkdirSync(path.join(PUBLIC, 'fig'), { recursive: true });
  fs.cpSync(path.join(LEGACY, 'fig'), path.join(PUBLIC, 'fig'), { recursive: true });
  fs.copyFileSync(path.join(LEGACY, 'favicon.svg'), path.join(PUBLIC, 'favicon.svg'));
  fs.writeFileSync(path.join(PUBLIC, '.nojekyll'), '', 'utf8');
  fs.writeFileSync(
    path.join(PUBLIC, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${SITE}${BASE}/sitemap-index.xml\n`,
    'utf8',
  );
  const manifestPath = path.join(PUBLIC, 'site.webmanifest');
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifest.description = `${stages.length} 阶 · ${chapters.length} 章 · ${points.length} 节 · ${glossary.length} 条术语 · ${entities.length} 个人物/机构 · ${playbook.length} 张战法卡：从零基础到顶尖交易者的股票训练教程。`;
    const manifestBase = `${BASE}/`;
    manifest.id = manifestBase;
    manifest.start_url = manifestBase;
    manifest.scope = manifestBase;
    if (Array.isArray(manifest.icons)) {
      for (const icon of manifest.icons) {
        if (typeof icon.src === 'string') icon.src = `${BASE}/${icon.src.split('/').pop()}`;
      }
    }
    fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  }
}

/* ------------------------------------------------------------ glossary */
function glossaryPages() {
  const cats = CATS.map((c) => ({ ...c, terms: glossary.filter((g) => g.cat === c.key) }));
  const catUrl = (key) => `${BASE}/glossary/${key}/`;
  const coreCards = coreTerms.map((t) => ({
    kicker: CATS.find((c) => c.key === t.cat).name,
    title: t.t,
    desc: plain(t.d).slice(0, 70),
    href: `${BASE}/glossary/term/${t.i}/`,
    meta: `出现 ${termFreq.get(t.t) || 0} 节`,
  }));

  const catCards = cats.map((c) => ({
    kicker: `${c.terms.length} 条`,
    title: c.name,
    desc: c.desc,
    href: catUrl(c.key),
  }));
  const catCardsJson = JSON.stringify(catCards);
  const coreCardsJson = JSON.stringify(coreCards);

  write(
    'glossary/index.mdx',
    `${fm({
      title: '术语速查',
      description: `全书 ${glossary.length} 个概念，按定义 + 常见误区两列给出。核心词条另有独立页面。`,
      links: [HOME, ...cats.map((c) => catUrl(c.key)), ...coreTerms.map((t) => `${BASE}/glossary/term/${t.i}/`)],
      tags: ['术语'],
    })}import GlossarySearch from '@/components/islands/GlossarySearch';
import LinkGrid from '@/components/mdx/LinkGrid.astro';

全书 ${glossary.length} 条术语。输入关键词即时筛选，或按主题进入分类页；标有「核心」的词条有独立页面，包含出处章节与相邻概念。

<GlossarySearch client:visible />

## 按主题查

<LinkGrid items={${catCardsJson}} />

## 核心词条 · ${coreTerms.length}

<LinkGrid items={${coreCardsJson}} />

## 术语表怎么用

- **读到不懂的词**：先在这里查定义，再看「常见误区」，最后回到出处章节读完整上下文。
- **写交易计划**：把计划里出现的每个术语都查一遍，确认自己用的不是“听起来很专业”的空词。
- **交叉验证**：同一概念在不同章节可能有不同侧面，用词条页底部的「出现在」逐条回看。
`,
  );

  for (const c of cats) {
    write(
      `glossary/${c.key}.mdx`,
      `${fm({
        title: c.name,
        description: `${c.desc} 共 ${c.terms.length} 条。`,
        links: [...c.terms.filter((t) => t.core).map((t) => `${BASE}/glossary/term/${t.i}/`)],
        tags: ['术语'],
      })}import TermEntry from '@/components/mdx/TermEntry.astro';

${c.desc}

共 **${c.terms.length}** 条。带 ↗ 的词条有独立页面；其余在此页内以锚点引用。

${c.terms
  .map(
    (t) => `<TermEntry
  id="term-${t.i}"
  term="${plain(t.t).replace(/"/g, '&quot;')}"
  def="${plain(t.d).replace(/"/g, '&quot;')}"
  warn="${plain(t.w || '').replace(/"/g, '&quot;')}"
  href="${t.core ? `${BASE}/glossary/term/${t.i}/` : ''}"
  index={${t.i}}
/>`,
  )
  .join('\n\n')}
`,
    );
  }

  for (const t of coreTerms) {
    const cat = CATS.find((c) => c.key === t.cat);
    const secs = points.filter((p) => hayBySection[points.indexOf(p)].includes(t.t)).slice(0, 10);
    const siblings = glossary
      .filter((g) => g.cat === t.cat && g.i !== t.i)
      .slice(0, 4)
      .map((g) => ({ t: g.t, d: g.d, w: g.w, url: termUrl(g), core: g.core }));
    write(
      `glossary/term/${t.i}.mdx`,
      `${fm({
        title: t.t,
        description: clipText(
          `术语「${plain(t.t)}」：${plain(t.d)}（${cat.name}）。含常见误读、关联术语与局部图谱。`,
          150,
        ),
        links: [catUrl(t.cat), ...secs.map(sectionUrl)],
        tags: ['术语', cat.name],
        hideTitle: true,
      })}import TermHero from '@/components/mdx/TermHero.astro';
import TermCards from '@/components/mdx/TermCards.astro';
import LocalGraph from '@/components/mdx/LocalGraph.astro';

<TermHero
  term="${plain(t.t).replace(/"/g, '&quot;')}"
  cat="${t.cat}"
  catName="${cat.name}"
  catHref="${catUrl(t.cat)}"
  index={${t.i}}
  core={true}
/>

${md(t.d)}

## 常见误区

${t.w ? md(t.w) : '这个词条暂无单独列出的误区，回到出处章节看「陷阱」一栏。'}

## 出现在这些章节

${secs.length ? secs.map((s) => `- [${s.chapter.no}.${s.pi + 1} ${plain(s.t)}](${sectionUrl(s)}) — ${plain(fixText(s.sum)).slice(0, 60)}`).join('\n') : '- 全书暂未在章节正文中直接出现，作为背景概念收录。'}

## 同主题术语

<TermCards terms={${JSON.stringify(siblings)}} />

<LocalGraph current="${BASE}/glossary/term/${t.i}/" />
`,
    );
  }
}

/* --------------------------------------------------------------- entity */
const glossaryByName = new Map(glossary.map((g) => [g.t, g]));

function validateEntityAndPlaybookReferences() {
  const problems = [];
  const slugs = new Set();
  for (const entity of entities) {
    if (!/^[a-z0-9-]+$/.test(entity.slug || ''))
      problems.push(`entity "${entity.name}": invalid slug "${entity.slug}"`);
    if (slugs.has(entity.slug)) problems.push(`entity "${entity.name}": duplicate slug "${entity.slug}"`);
    slugs.add(entity.slug);
    if (!ENTITY_TYPE[entity.type]) problems.push(`entity "${entity.name}": unknown type "${entity.type}"`);
    for (const no of entity.chapters || []) {
      if (!chByNo[no]) problems.push(`entity "${entity.name}": chapter ${no} does not exist`);
    }
    for (const name of entity.terms || []) {
      if (!glossaryByName.has(name)) problems.push(`entity "${entity.name}": term "${name}" does not exist`);
    }
    if (!entity.name || !entity.one || !entity.misread)
      problems.push(`entity "${entity.slug}": name/one/misread is required`);
    for (const field of ['role', 'en', 'life']) {
      if (typeof entity[field] !== 'string' || !entity[field].trim())
        problems.push(`entity "${entity.slug}": ${field} is required`);
    }
    if (!Array.isArray(entity.contributions) || entity.contributions.length === 0) {
      problems.push(`entity "${entity.slug}": contributions must be a non-empty array`);
    } else if (entity.contributions.some((item) => typeof item !== 'string' || !item.trim())) {
      problems.push(`entity "${entity.slug}": contributions entries must be non-empty strings`);
    }
    for (const field of ['method', 'works']) {
      if (entity[field] != null && (!Array.isArray(entity[field]) || !entity[field].length)) {
        problems.push(`entity "${entity.slug}": ${field} must be a non-empty array when present`);
      } else if (
        Array.isArray(entity[field]) &&
        entity[field].some((item) => typeof item !== 'string' || !item.trim())
      ) {
        problems.push(`entity "${entity.slug}": ${field} entries must be non-empty strings`);
      }
    }
  }
  const required = [
    'slug',
    'name',
    'tag',
    'horizon',
    'thesis',
    'setup',
    'entry',
    'exit',
    'risk',
    'fail',
    'backtest',
    'code',
  ];
  const textFields = ['slug', 'name', 'tag', 'horizon', 'thesis', 'entry', 'exit', 'risk', 'fail', 'backtest', 'code'];
  const ids = new Set();
  for (const card of playbook) {
    for (const key of required) {
      if (!card[key] || (Array.isArray(card[key]) && !card[key].length))
        problems.push(`playbook "${card.slug || card.name}": ${key} is required`);
    }
    for (const key of textFields) {
      if (typeof card[key] !== 'string' || !card[key].trim())
        problems.push(`playbook "${card.slug || card.name}": ${key} must be a non-empty string`);
    }
    if (
      !Array.isArray(card.setup) ||
      !card.setup.length ||
      card.setup.some((item) => typeof item !== 'string' || !item.trim())
    ) {
      problems.push(`playbook "${card.slug || card.name}": setup must be a non-empty array of strings`);
    }
    if (ids.has(card.slug)) problems.push(`playbook "${card.slug}": duplicate slug`);
    ids.add(card.slug);
    if (!/^[a-z0-9-]+$/.test(card.slug || '')) problems.push(`playbook "${card.name}": invalid slug "${card.slug}"`);
    for (const no of card.chapters || []) {
      if (!chByNo[no]) problems.push(`playbook "${card.slug}": chapter ${no} does not exist`);
    }
    for (const name of card.terms || []) {
      if (!glossaryByName.has(name)) problems.push(`playbook "${card.slug}": term "${name}" does not exist`);
    }
  }
  if (problems.length) {
    console.error('\n✖ Content references failed:\n');
    for (const problem of problems) console.error(`  ${problem}`);
    console.error('\nFix scripts/source/entities.json or playbook.json before generating.\n');
    process.exit(1);
  }
}
validateEntityAndPlaybookReferences();

function entityContext(entity) {
  const chaptersOf = (entity.chapters || []).map((no) => chByNo[no]).filter(Boolean);
  const termsOf = (entity.terms || []).map((name) => glossaryByName.get(name)).filter(Boolean);
  return { chaptersOf, termsOf };
}

function entityPages() {
  const items = entities.map((entity) => ({
    kicker: `${ENTITY_TYPE[entity.type] || '词条'} · ${entity.role}`,
    title: entity.name,
    desc: plain(entity.one).slice(0, 72),
    href: entityUrl(entity),
    meta: entity.life,
  }));
  const links = [HOME, ...entities.map(entityUrl)];
  write(
    'entity/index.mdx',
    `${fm({
      title: '人物与机构',
      description: `把书里的方法还原到人：${entities.filter((e) => e.type === 'person').length} 位投资者/研究者与 ${entities.filter((e) => e.type !== 'person').length} 个市场机构。`,
      links,
      tags: ['索引'],
    })}import LinkGrid from '@/components/mdx/LinkGrid.astro';
import LocalGraph from '@/components/mdx/LocalGraph.astro';

方法不是从天上掉下来的。每一个框架背后都有一套问题、几次失败和一条被反复验证的路径。这一页把“名字”还原成“可对照的做法”，并接回章节与术语。

<LinkGrid items={${JSON.stringify(items)}} />

## 怎么用这一页

- **先看问题，再看人名**：他们各自在回答什么问题？你的问题和他们是不是同一个？
- **不要造神**：每个人的方法都有失效条件；本页的「常见误读」比「核心贡献」更值得先读。
- **回到章节**：人物页只做导航，完整的方法在对应章节与战法卡里。

<LocalGraph current="${BASE}/entity/" />
`,
  );

  for (const entity of entities) {
    const { chaptersOf, termsOf } = entityContext(entity);
    const termCards = termsOf.map((t) => ({
      t: t.t,
      d: t.d,
      w: t.w,
      url: termUrl(t),
      core: t.core,
    }));
    const chapterLinks = chaptersOf.map((c) => chapterUrl(c));
    const termLinks = termsOf.map(termUrl);
    write(
      `entity/${entity.slug}.mdx`,
      `${fm({
        title: entity.name,
        description: clipText(entity.one, 150),
        links: [`${BASE}/entity/`, ...chapterLinks, ...termLinks],
        tags: [ENTITY_TYPE[entity.type] || '词条'],
        hideTitle: true,
      })}import TermCards from '@/components/mdx/TermCards.astro';
import LocalGraph from '@/components/mdx/LocalGraph.astro';

<section class="not-content entity-hero" id="_top">
  <span class="entity-hero__type">${ENTITY_TYPE[entity.type] || '词条'} · ${plain(entity.role)}</span>
  <h1>${plain(entity.name)}</h1>
  <p class="entity-hero__meta">${plain(entity.en)} · ${plain(entity.life)}</p>
  <p class="entity-hero__one">${plain(entity.one)}</p>
</section>

## 核心贡献

${entity.contributions.map((c) => `- ${md(c)}`).join('\n')}

## 方法关键词

${(entity.method || []).map((m) => `\`${plain(m)}\``).join(' · ')}

## 常见误读

> ${plain(entity.misread)}

## 著作 / 关键节点

${(entity.works || []).map((w) => `- ${plain(w)}`).join('\n')}

## 在本书里怎么读

${chaptersOf.length ? chaptersOf.map((c) => `- [第 ${c.no} 章 · ${plain(c.mod.name)}](${chapterUrl(c)})`).join('\n') : '- 暂无直接对应章节。'}

## 关联术语

${termCards.length ? `<TermCards terms={${JSON.stringify(termCards)}} />` : '这一条目的方法与现有术语库没有直接同名节点，先按章节阅读。'}

<LocalGraph current="${entityUrl(entity)}" />
`,
    );
  }
}

/* ------------------------------------------------------------- playbook */
function playbookPage() {
  const chapterLinks = [...new Set(playbook.flatMap((s) => s.chapters || []))].map((no) => chByNo[no]).filter(Boolean);
  const termNames = [...new Set(playbook.flatMap((s) => s.terms || []))];
  const termLinks = termNames.map((name) => glossaryByName.get(name)).filter(Boolean);
  write(
    'appendix/playbook.mdx',
    `${fm({
      title: '战法卡',
      description: `把 ${playbook.length} 种常见战法拆成同一张模板：成立条件、入场、出场、风控、失效、回测与代码。`,
      links: [`${BASE}/appendix/`, ...chapterLinks.map(chapterUrl), ...termLinks.map(termUrl)],
      tags: ['附录', '战法'],
      tableOfContents: true,
    })}import StrategyCard from '@/components/mdx/StrategyCard.astro';
import LocalGraph from '@/components/mdx/LocalGraph.astro';

同一张卡片回答七个问题：**它在什么条件下成立、什么时候进、什么时候出、错了怎么办、什么时候失效、怎么回测、代码长什么样**。战法不是信号清单，而是一套可以被证伪的假设。

> 以下内容仅用于教学与研究，不构成投资建议。所有收益与胜率都必须用样本外数据自行验证；不写失效条件的战法，一律不要用。

<h2>${playbook.length} 张战法卡：条件、动作与失效</h2>

<div class="strategy-stack">
${playbook.map((s) => `<StrategyCard s={${JSON.stringify(s)}} />`).join('\n\n')}
</div>

## 回测协议：把“感觉”变成可复核的证据

1. **先写假设**：一句话说明“什么条件下，什么信号，期望什么方向的偏离”。写不出，就不要回测。
2. **定义样本**：标的池、时间区间、市场环境（牛/震荡/熊）必须写清楚，避免只挑好年份。
3. **信号与执行分离**：信号用收盘确认，成交用次日开盘或 VWAP，计入手续费、印花税与滑点。
4. **样本外验证**：留出至少 30% 的时间段或标的池，禁止在同一段数据上反复调参。
5. **看分布，不只看均值**：胜率、盈亏比、最大回撤、连续亏损次数、持仓天数，至少五项。
6. **对照基准**：和“买入持有”“随机入场”“等权组合”比较；跑不赢基准的复杂规则没有意义。
7. **容量与成本**：小市值、低流动性标的的滑点会被低估；先算容量，再谈收益。
8. **写下失效条件**：什么市场环境、什么量能结构、什么事件会让它失效；这才是战法的另一半。

## 从战法到交易计划

- 先选 **1 个** 与自己性格、时间、资金匹配的战法，不要同时跑十个。
- 用第 14、15 章的框架写计划：入场、止损、仓位、加仓、退出、复盘。
- 用第 19 章的复盘表记录“信号是否成立、执行是否变形、失效是否提前出现”。

<LocalGraph current="${BASE}/appendix/playbook/" />
`,
  );
}

/* ------------------------------------------------------------- appendix */
const APPENDIX_MAP = [
  { slug: 'cases', idx: 0, kicker: 'G', label: '教学案例', related: ['pro-training', 'faq'] },
  { slug: 'pro-training', idx: 1, kicker: 'H', label: '90 天职业训练', related: ['cases', 'training'] },
  { slug: 'math', idx: 2, kicker: 'I', label: '数学与统计', related: ['formulas', 'indicators'] },
  { slug: 'faq', idx: 3, kicker: 'J', label: '高频问题', related: ['rules', 'checklist'] },
  { slug: 'checklist', idx: 4, kicker: 'K', label: '执行清单', related: ['rules', 'pro-training'] },
  { slug: 'rules', idx: 5, kicker: 'L', label: '规则速查', related: ['sources', 'faq'] },
  { slug: 'sources', idx: 6, kicker: 'M', label: '来源与证据', related: ['rules', 'math'] },
];

function appendixCount(index) {
  const title = plain(stat.appendix[index]?.title || '');
  const match = title.match(/·\s*(\d+)\s*(?:个|问|条|天)?/);
  if (match) return Number(match[1]);
  return (stat.appendix[index]?.body.match(/<li\b/g) || []).length;
}

function validateAppendixStructure() {
  const problems = [];
  if (!Array.isArray(stat.appendix) || stat.appendix.length !== APPENDIX_MAP.length) {
    problems.push(
      `static.appendix has ${stat.appendix?.length ?? 0} entries, but APPENDIX_MAP has ${APPENDIX_MAP.length}`,
    );
  }
  const indices = new Set();
  for (const item of APPENDIX_MAP) {
    if (indices.has(item.idx)) problems.push(`appendix ${item.slug}: duplicate index ${item.idx}`);
    indices.add(item.idx);
    if (!stat.appendix?.[item.idx]) problems.push(`appendix ${item.slug}: missing static entry ${item.idx}`);
    else {
      if (!plain(stat.appendix[item.idx].title).includes(`附录 ${item.kicker}`)) {
        problems.push(`appendix ${item.slug}: static title does not start with 附录 ${item.kicker}`);
      }
      if (typeof stat.appendix[item.idx].body !== 'string' || !stat.appendix[item.idx].body.trim()) {
        problems.push(`appendix ${item.slug}: static body is required`);
      }
    }
  }
  if (!Array.isArray(stat.training) || stat.training.length === 0)
    problems.push('static.training must be a non-empty array');
  else {
    for (const [index, unit] of stat.training.entries()) {
      if (!unit || typeof unit.no !== 'string' || !unit.no.trim())
        problems.push(`static.training[${index}]: no is required`);
      if (!unit || typeof unit.title !== 'string' || !unit.title.trim())
        problems.push(`static.training[${index}]: title is required`);
      if (!unit || typeof unit.body !== 'string' || !unit.body.trim())
        problems.push(`static.training[${index}]: body is required`);
    }
  }
  for (const key of ['preface', 'howto']) {
    const front = stat.front?.[key];
    if (!front || typeof front.html !== 'string' || !front.html.trim()) {
      problems.push(`static.front.${key}: html is required`);
    }
  }
  for (const key of Object.keys(stat.front ?? {})) {
    if (!['preface', 'howto'].includes(key))
      problems.push(`static.front.${key}: unregistered front page (only preface/howto are generated)`);
  }
  if (problems.length) {
    console.error('\n✖ Appendix source failed:\n');
    for (const problem of problems) console.error(`  ${problem}`);
    console.error('\nFix scripts/source/static.json or APPENDIX_MAP before generating.\n');
    process.exit(1);
  }
}
validateAppendixStructure();

function appendixPages() {
  const trainingCount = stat.training.length;
  const rulesIndex = APPENDIX_MAP.find((item) => item.slug === 'rules')?.idx ?? 5;
  const ruleMonth = (plain(stat.appendix[rulesIndex].title).match(/（([^）]+)）/) || [])[1] || '规则';
  const countFor = (slug) => {
    const index = APPENDIX_MAP.find((item) => item.slug === slug)?.idx;
    return index === undefined ? 0 : appendixCount(index);
  };
  const items = [
    {
      kicker: `A · ${glossary.length} 条`,
      title: '术语速查',
      desc: '定义 + 常见误区，支持即时筛选。',
      href: `${BASE}/glossary/`,
    },
    {
      kicker: `B · ${src.INDICATORS.length} 个`,
      title: '指标手册',
      desc: '参数、信号与失效场景。',
      href: `${BASE}/appendix/indicators/`,
    },
    {
      kicker: `C · ${src.FORMULAS.length} 条`,
      title: '公式库',
      desc: '计算式、参数、读数与边界。',
      href: `${BASE}/appendix/formulas/`,
    },
    {
      kicker: `D · ${src.PATTERNS.length} 种`,
      title: '形态图鉴',
      desc: '单 K、组合、反转与整理。',
      href: `${BASE}/appendix/patterns/`,
    },
    {
      kicker: `E · ${src.SCHOOLS.length} 派`,
      title: '流派地图',
      desc: '核心假设、适用、失效、代表。',
      href: `${BASE}/appendix/schools/`,
    },
    {
      kicker: `N · ${playbook.length} 张`,
      title: '战法卡',
      desc: '成立条件、入场、出场、风控、失效与回测。',
      href: `${BASE}/appendix/playbook/`,
    },
    {
      kicker: `F · ${src.DERIVS.length} 种`,
      title: '衍生品图鉴',
      desc: '合约、保证金、用途与风险。',
      href: `${BASE}/appendix/derivatives/`,
    },
    {
      kicker: `G · ${countFor('cases')} 个`,
      title: '教学案例',
      desc: '把方法放进真实情境。',
      href: `${BASE}/appendix/cases/`,
    },
    {
      kicker: 'H · 职业向',
      title: '90 天训练',
      desc: '从复盘到实盘的训练计划。',
      href: `${BASE}/appendix/pro-training/`,
    },
    { kicker: 'I · 基础', title: '数学与统计', desc: '期望值、方差、回归、凯利。', href: `${BASE}/appendix/math/` },
    {
      kicker: `J · ${countFor('faq')} 问`,
      title: '高频问题',
      desc: '零基础最常卡住的地方。',
      href: `${BASE}/appendix/faq/`,
    },
    {
      kicker: `K · ${countFor('checklist')} 条`,
      title: '执行清单',
      desc: '下单前、持仓中、复盘。',
      href: `${BASE}/appendix/checklist/`,
    },
    {
      kicker: `L · ${ruleMonth}`,
      title: '规则速查',
      desc: '交易、退市、税负、披露。',
      href: `${BASE}/appendix/rules/`,
    },
    { kicker: 'M · 证据等级', title: '来源与核对', desc: '每条结论的来源与边界。', href: `${BASE}/appendix/sources/` },
    { kicker: '短 / 长', title: '两条路线', desc: '投入、规则、死法对照。', href: `${BASE}/appendix/routes/` },
    {
      kicker: '第 0 篇',
      title: '学习与训练',
      desc: `诊断、学习循环、${trainingCount} 个训练单元。`,
      href: `${BASE}/appendix/training/`,
    },
  ];

  write(
    'appendix/index.mdx',
    `${fm({
      title: '附录',
      description: '术语、指标、公式、形态、流派、衍生品、规则与清单：写交易计划时从这里取数。',
      links: items.map((i) => i.href),
      tags: ['附录'],
    })}import LinkGrid from '@/components/mdx/LinkGrid.astro';

正文讲「怎么想」，附录回答「查什么」。术语、指标、公式、形态、流派、衍生品、规则、清单与来源，按用途分放在这里。

<LinkGrid items={${JSON.stringify(items)}} />

> 规则与数据基准日 **${RULE_DATE}**。A 股规则会继续调整，实盘以交易所、券商与上市公司最新公告为准。
`,
  );

  for (const a of APPENDIX_MAP) {
    const page = stat.appendix[a.idx];
    const sourceBody =
      a.slug === 'cases'
        ? page.body.replace(/<div class="case"><b>(.*?)<\/b>/g, '<div class="case"><h2>$1</h2>')
        : page.body;
    const html = normalizeHeadings(htmlToMarkdown(sourceBody));
    const related = a.related.map((r) => `${BASE}/appendix/${r}/`);
    write(
      `appendix/${a.slug}.mdx`,
      `${fm({
        title: `${a.kicker} · ${plain(page.title).replace(/^附录 [A-Z] · /, '')}`,
        description: clipText(page.body, 150),
        links: [`${BASE}/appendix/`, ...related],
        tags: ['附录'],
        tableOfContents: true,
      })}${html}
${
  a.slug === 'sources'
    ? `
## 内容流水线（raw → generated）

这本书的正文不是手写 MDX，而是由 \`scripts/source/*.json\` 经 \`scripts/build-content.mjs\` 生成。源文件是唯一事实来源；直接改 \`src/content/docs/\` 会在下次生成时被覆盖。

- 生成器：\`scripts/build-content.mjs\`
- 校验器：\`node scripts/check-provenance.mjs\`
- 源文件哈希（前 12 位）：
${Object.entries(SOURCE_HASHES)
  .map(([name, hash]) => `  - \`${name}\` — \`${hash.slice(0, 12)}\``)
  .join('\n')}
- 生成范围：${stages.length} 阶 / ${chapters.length} 章 / ${points.length} 节 / ${glossary.length} 术语 / ${entities.length} 人物与机构 / ${playbook.length} 张战法卡
- 证据约束：每个页面只通过 frontmatter \`links\` 与正文 wiki 链接建立关系；链接目标不存在时，\`validate-links\` 会直接失败，而不是生成死链。
`
    : ''
}

---

[← 返回附录总览](${BASE}/appendix/) · [术语速查](${BASE}/glossary/)${a.slug === 'rules' ? ` · [来源与证据](${BASE}/appendix/sources/)` : ''}
`,
    );
  }

  /* tables from structured data */
  const escCell = (s) => plain(s).replace(/\|/g, '\\|');
  write(
    'appendix/indicators.mdx',
    `${fm({
      title: '指标手册',
      description: `${src.INDICATORS.length} 个常用技术指标：类别、定义、参数、信号与失效场景。`,
      links: [`${BASE}/appendix/`, `${BASE}/appendix/formulas/`],
      tags: ['附录', '技术分析'],
    })}指标不是“买卖按钮”，而是把价格与成交量压缩成一条可比较的曲线。先看「失效」，再决定要不要用。

| 指标 | 类别 | 定义 | 参数 | 主要信号 | 失效场景 |
| --- | --- | --- | --- | --- | --- |
${src.INDICATORS.map((i) => `| **${escCell(i.t)}** | ${escCell(i.c)} | ${escCell(i.d)} | ${escCell(i.p)} | ${escCell(i.s)} | ${escCell(i.f)} |`).join('\n')}

[← 返回附录总览](${BASE}/appendix/)
`,
  );

  write(
    'appendix/formulas.mdx',
    `${fm({
      title: '公式库',
      description: `${src.FORMULAS.length} 条常用计算式：公式、参数、读数与边界。`,
      links: [`${BASE}/appendix/`, `${BASE}/appendix/math/`],
      tags: ['附录'],
    })}公式的价值不在“算得准”，而在让你知道一个数字由哪些变量决定。改一个变量，结论会怎么变。

| 名称 | 公式 | 参数 | 怎么读 | 边界 |
| --- | --- | --- | --- | --- |
${src.FORMULAS.map((f) => `| **${escCell(f.t)}** | ${escCell(f.f)} | ${escCell(f.p)} | ${escCell(f.r)} | ${escCell(f.n)} |`).join('\n')}

[← 返回附录总览](${BASE}/appendix/)
`,
  );

  write(
    'appendix/schools.mdx',
    `${fm({
      title: '流派地图',
      description: `${src.SCHOOLS.length} 个技术/投资流派：核心假设、适用、失效与代表。`,
      links: [`${BASE}/appendix/`, `${BASE}/appendix/patterns/`],
      tags: ['附录'],
    })}流派是“看世界的角度”，不是信仰。每个流派都有它定价的变量，也有它解释不了的行情。

| 流派 | 核心假设 | 适用 | 失效 | 代表 |
| --- | --- | --- | --- | --- |
${src.SCHOOLS.map((s) => `| **${escCell(s.t)}** | ${escCell(s.core || s.d || '')} | ${escCell(s.fit || '')} | ${escCell(s.fail || '')} | ${escCell(s.rep || s.who || '')} |`).join('\n')}

[← 返回附录总览](${BASE}/appendix/)
`,
  );

  write(
    'appendix/derivatives.mdx',
    `${fm({
      title: '衍生品图鉴',
      description: `${src.DERIVS.length} 种衍生品：合约结构、保证金、用途与风险。`,
      links: [`${BASE}/appendix/`, `${BASE}/glossary/derivatives/`],
      tags: ['附录', '衍生品与波动率'],
    })}衍生品的共同点：用一小笔保证金控制一大笔名义价值。杠杆放大收益，也放大“看错时被迫离场”的速度。

| 品种 | 合约/结构 | 保证金与结算 | 用途 | 主要风险 |
| --- | --- | --- | --- | --- |
${src.DERIVS.map((d) => `| **${escCell(d.t)}** | ${escCell(d.c || d.d || '')} | ${escCell(d.m || '')} | ${escCell(d.u || '')} | ${escCell(d.r || '')} |`).join('\n')}

[← 返回附录总览](${BASE}/appendix/)
`,
  );

  write(
    'appendix/patterns.mdx',
    `${fm({
      title: '形态图鉴',
      description: `${src.PATTERNS.length} 种 K 线形态：结构、位置与失败条件。`,
      links: [`${BASE}/appendix/`, `${BASE}/appendix/indicators/`],
      tags: ['附录', '技术分析'],
    })}import PatternCard from '@/components/mdx/PatternCard.astro';

形态只在“位置 + 量能 + 失败条件”三者同时成立时才有意义。单独背图形，等于给随机波动起名字。

<div class="not-content pattern-grid">
${src.PATTERNS.map(
  (p, i) => `<PatternCard
  name="${plain(p.t).replace(/"/g, '&quot;')}"
  tag="${plain(p.tag).replace(/"/g, '&quot;')}"
  note="${plain(p.note).replace(/"/g, '&quot;')}"
  index={${i}}
  svg={${JSON.stringify(p.svg)}}
/>`,
).join('\n')}
</div>

[← 返回附录总览](${BASE}/appendix/)
`,
  );

  write(
    'appendix/routes.mdx',
    `${fm({
      title: '两条路线对照',
      description: '短线与长线：周期、投入、核心能力、读法顺序与常见死法。',
      links: [`${BASE}/`, `${BASE}/appendix/`, `${BASE}/stage/1/`],
      tags: ['附录'],
    })}同一本书，两种读法。先选路线，不是选“哪个更赚钱”，而是选“哪个更符合你的时间、性格与资金约束”。

${src.ROUTES.map(
  (r) => `## ${plain(r.tag)} · ${plain(r.name)}

**一句话**：${plain(r.sub)}

| 维度 | 内容 |
| --- | --- |
| 持有周期 | ${plain(r.cycle)} |
| 每日投入 | ${plain(r.time)} |
| 核心能力 | ${plain(r.core)} |

**读法顺序**

${r.steps.map((s) => `- ${plain(s)}`).join('\n')}

**常见死法**：把短线做成中线（不止损），或把长线做成短线（一跌就卖）。

`,
).join('\n')}

[← 返回附录总览](${BASE}/appendix/)
`,
  );

  /* training: 10 units in one page */
  write(
    'appendix/training.mdx',
    `${fm({
      title: '第 0 篇 · 学习与训练',
      description: `零基础先读：四级诊断、45 分钟学习循环、短线/长线选择与 ${trainingCount} 个训练单元。`,
      links: [`${BASE}/appendix/`, `${BASE}/appendix/pro-training/`, `${BASE}/appendix/cases/`],
      tags: ['附录'],
    })}先做诊断，再选路线，最后按训练单元把“看懂”变成“会做”。这一篇不教指标，只教怎么学。

${stat.training
  .map(
    (t) => `## ${t.no} · ${plain(t.title)}

${normalizeHeadings(htmlToMarkdown(t.body), 3)}`,
  )
  .join('\n\n')}

[← 返回附录总览](${BASE}/appendix/)
`,
  );
}

/* ---------------------------------------------------------------- front */
const CALCULATOR_NAMES = ['估值', '仓位', '复利与回撤', '交易成本', '期望值与凯利'];
const CALCULATOR_COUNT = CALCULATOR_NAMES.length;

function fillFront(markdown) {
  return markdown
    .replaceAll('五十二章', `${chapters.length} 章`)
    .replaceAll('三百三十五节', `${points.length} 节`)
    .replaceAll('52 章', `${chapters.length} 章`)
    .replaceAll('335 节', `${points.length} 节`)
    .replaceAll('52 个', `${chapters.length} 个`)
    .replaceAll('10 个训练单元', `${stat.training.length} 个训练单元`)
    .replaceAll('2026-11-26', RULE_DATE);
}

function frontPages() {
  const preface = fillFront(normalizeHeadings(htmlToMarkdown(stat.front.preface.html)));
  const howto = fillFront(normalizeHeadings(htmlToMarkdown(stat.front.howto.html)));
  write(
    'preface.mdx',
    `${fm({
      title: '前言与读法',
      description: '为什么写这本书，以及三遍读法：先通读，再精读，最后做。',
      links: [`${BASE}/`, `${BASE}/stage/1/`, `${BASE}/appendix/training/`],
      tags: ['开始'],
    })}${preface}

${howto}

---

[从第一章开始 →](${BASE}/chapter/01/) · [先做诊断 →](${BASE}/appendix/training/)
`,
  );

  write(
    'index.mdx',
    `${fm({
      title: '股票六阶成长体系',
      description: `${stages.length} 阶 · ${chapters.length} 章 · ${points.length} 节 · ${glossary.length} 条术语 · ${entities.length} 个人物/机构 · ${playbook.length} 张战法卡：从零基础到顶尖交易者的股票训练教程。`,
      template: 'splash',
      hero: {
        title: '股票六阶成长体系',
        tagline: `从零基础到顶尖交易者：${stages.length} 阶 · ${chapters.length} 章 · ${points.length} 节 · ${glossary.length} 条术语 · ${entities.length} 个人物/机构 · ${playbook.length} 张战法卡。一张可以按图索骥的知识地图。`,
        actions: [
          { text: '开始阅读', link: `${BASE}/chapter/01/`, variant: 'primary', icon: 'right-arrow' },
          { text: '探索图谱', link: `${BASE}/graph/`, variant: 'secondary' },
          { text: '术语速查', link: `${BASE}/glossary/`, variant: 'minimal' },
        ],
        image: {
          html: `<img src="${BASE}/hero-panel.svg" alt="${stages.length} 阶课程刻度：01 ${plain(stages[0].name).replace(/"/g, '&quot;')} 到 ${String(stages.length).padStart(2, '0')} ${plain(stages.at(-1).name).replace(/"/g, '&quot;')}" width="440" height="440" loading="eager" decoding="async" />`,
        },
      },
      links: [`${BASE}/chapter/01/`, `${BASE}/graph/`, `${BASE}/glossary/`, `${BASE}/tools/`],
      tags: ['开始'],
    })}import HomeDashboard from '@/components/mdx/HomeDashboard.astro';

<HomeDashboard />
`,
  );

  write(
    'graph.mdx',
    `${fm({
      title: '知识图谱',
      description: '全站页面节点：阶、章、节、术语、人物、机构与战法；连线只来自显式引用与阅读顺序。',
      template: 'splash',
      hero: {
        title: '知识图谱',
        tagline: '阶、章、节、术语、人物、机构与战法卡：只有真实存在的引用才会连成边。',
      },
      links: [`${BASE}/`, `${BASE}/glossary/`],
      tags: ['图谱'],
    })}import GraphExplorer from '@/components/mdx/GraphExplorer.astro';

<GraphExplorer />
`,
  );

  write(
    'tools/index.mdx',
    `${fm({
      title: '工具台',
      description: 'K 线图、专业蜡烛图、计算器与模拟交易沙盘：全部以 Astro islands 嵌入，滚动到视口才加载。',
      links: [`${BASE}/tools/stock-chart/`, `${BASE}/tools/calculators/`, `${BASE}/tools/simulator/`],
      tags: ['工具'],
    })}import LinkGrid from '@/components/mdx/LinkGrid.astro';
import LocalGraph from '@/components/mdx/LocalGraph.astro';

交互组件只在需要时下载：首屏是纯静态 HTML，滚动到组件位置才 hydration。

<LinkGrid items={${JSON.stringify([
      {
        kicker: 'CHART · ApexCharts',
        title: 'K 线图组件',
        desc: '蜡烛图 + MA5/MA20，SSR 静态预览，进入视口后接管交互。',
        href: `${BASE}/tools/stock-chart/`,
      },
      {
        kicker: 'CHART · lightweight-charts',
        title: '专业蜡烛图',
        desc: 'Canvas 渲染、成交量副图、十字光标；TradingView 出品。',
        href: `${BASE}/tools/stock-chart/#candle`,
      },
      {
        kicker: `CALC · ${CALCULATOR_COUNT} 个`,
        title: CALCULATOR_NAMES.join(' / '),
        desc: `共 ${CALCULATOR_COUNT} 个独立 React island：从估值到仓位，再到交易成本与期望值。`,
        href: `${BASE}/tools/calculators/`,
      },
      {
        kicker: 'SIM · 训练场',
        title: '模拟交易沙盘',
        desc: '合成行情、T+1、手续费与仓位约束：把战法放进无风险环境跑一遍。',
        href: `${BASE}/tools/simulator/`,
      },
    ])}} />

## 组件规范

- 每个组件一个文件，放在 \`src/components/islands/\`；MDX 里用 \`import\` 引入。
- 图表只接收 \`symbol\`、\`data\`、\`range\`，数据从 \`src/data/*.json\` 注入，组件内不硬编码行情。
- 计算器与沙盘不依赖全局状态，输入输出全部在组件内部完成；行情一律标注“合成数据”。
- 外层容器统一加 \`not-content\`，屏蔽 Starlight 正文排版对图表/表单的影响。

<LocalGraph current="${BASE}/tools/" />
`,
  );

  write(
    'tools/stock-chart.mdx',
    `${fm({
      title: '股票图表',
      description: 'ApexCharts 与 lightweight-charts 两种实现，同一份行情数据，两种交互风格。',
      links: [`${BASE}/tools/`, `${BASE}/chapter/04/`, `${BASE}/chapter/04/4-1/`],
      tags: ['工具', '技术分析'],
    })}import ohlcDemo from '@/data/ohlc-demo.json';
import StockChart from '@/components/islands/StockChart';
import CandleChart from '@/components/islands/CandleChart';

同一份 **合成示例数据**（{ohlcDemo.length} 个交易日）分别交给两个图表库。生产环境把 \`src/data/ohlc-demo.json\` 换成真实行情接口的产物即可，组件本身不感知数据来源。

## ApexCharts：静态预览 + 交互接管

<StockChart client:visible symbol="DEMO · 600000" data={ohlcDemo} range={ohlcDemo.length + 'D'} />

## lightweight-charts：Canvas 与成交量

<div id="candle" />

<CandleChart client:visible symbol="DEMO · 600000" data={ohlcDemo} range={ohlcDemo.length + 'D'} />

## 组件契约

\`\`\`mdx
import StockChart from '@/components/islands/StockChart';
import ohlcDemo from '@/data/ohlc-demo.json';

<StockChart client:visible symbol="DEMO · 600000" data={ohlcDemo} range="90D" />
\`\`\`

| Prop | 类型 | 说明 |
| --- | --- | --- |
| \`symbol\` | string | 图例与标题显示的名字，不参与计算 |
| \`data\` | \`{t,o,h,l,c,v}[]\` | 日期 + OHLC + 成交量；由 JSON 或接口注入 |
| \`range\` | string | 仅用于标注当前区间，例如 \`90D\`、\`1Y\` |

\`client:visible\`：组件进入视口前不下载图表库；进入后才 hydration，首屏保持零图表 JS。
`,
  );

  write(
    'tools/calculators.mdx',
    `${fm({
      title: '计算器',
      description: `估值、仓位、复利、交易成本与期望值：共 ${CALCULATOR_COUNT} 个独立 island，把“感觉”换成可复核的数字。`,
      links: [`${BASE}/tools/`, `${BASE}/chapter/10/10-1/`, `${BASE}/chapter/15/15-1/`],
      tags: ['工具'],
    })}import ValuationCalculator from '@/components/islands/ValuationCalculator';
import PositionCalculator from '@/components/islands/PositionCalculator';
import ReturnCalculator from '@/components/islands/ReturnCalculator';
import CostCalculator from '@/components/islands/CostCalculator';
import EdgeCalculator from '@/components/islands/EdgeCalculator';
import LocalGraph from '@/components/mdx/LocalGraph.astro';

## 估值

<ValuationCalculator client:visible />

## 仓位

<PositionCalculator client:visible />

## 复利与回撤

<ReturnCalculator client:visible />

## 交易成本

<CostCalculator client:visible />

## 期望值与凯利

<EdgeCalculator client:visible />

> 这些计算器都只做算术，不做预测。任何输出都要用手算抽查一遍，再拿去做决策。

<LocalGraph current="${BASE}/tools/calculators/" />
`,
  );

  write(
    'tools/simulator.mdx',
    `${fm({
      title: '模拟交易沙盘',
      description: '260 根合成日线、T+1、手续费与仓位约束：把战法卡放进无风险环境，先跑流程，再谈收益。',
      links: [
        `${BASE}/tools/`,
        `${BASE}/tools/calculators/`,
        `${BASE}/appendix/playbook/`,
        `${BASE}/chapter/14/`,
        `${BASE}/chapter/15/`,
      ],
      tags: ['工具', '战法'],
    })}import simBars from '@/data/sim-bars.json';
import TradeSim from '@/components/islands/TradeSim';

import LocalGraph from '@/components/mdx/LocalGraph.astro';

这里不是荐股软件，也不是收益模拟器。它只做一件事：**让你在没有真实资金风险的环境里，把“入场、止损、仓位、T+1、手续费”完整地走一遍**。

行情为 **{simBars.length} 根合成日线**（DEMO），由确定性随机序列生成，不对应任何真实标的；所有价格、成交量与涨跌都只是训练材料。

<TradeSim client:visible symbol="DEMO · 训练场" data={simBars} />

## 三个训练任务

1. **只做计划内的交易**：先写下入场条件、止损位与仓位上限，再按“下一日”推进；任何一次冲动下单都记在复盘里。
2. **体验 T+1 与成本**：当天买入不能当天卖出；每次卖出都会被收取佣金与印花税。把“手续费吃掉多少收益”算清楚。
3. **记录最大回撤**：不要只看最后赚了多少；在资产曲线里找到最深的一段回撤，问自己“当时会不会砍仓”。

## 沙盘规则

| 项目 | 设定 |
| --- | --- |
| 初始资金 | 100,000 元（可重置） |
| 交易单位 | 100 股 / 手，按手向下取整 |
| 佣金 | 0.03%，最低 5 元（买卖双边） |
| 印花税 | 卖出 0.05% |
| 交收 | T+1：买入当日不可卖出 |
| 行情 | {simBars.length} 根合成日线，逐日推进，可自动播放 |

> 合成数据只用于教学。真实交易的滑点、冲击成本、涨跌停与流动性约束，比这里残酷得多。

<LocalGraph current="${BASE}/tools/simulator/" />
`,
  );
}

/* ---------------------------------------------------------------- build */
exportData();
copyAssets();
for (const ch of chapters) {
  chapterPage(ch);
  for (const sec of ch.points) sectionPage(sec);
}
for (let si = 0; si < stages.length; si += 1) stagePage(si);
glossaryPages();
entityPages();
playbookPage();
appendixPages();
frontPages();
pruneGeneratedPages();

console.log(`generated ${chapters.length} chapters, ${points.length} sections, ${stages.length} stages`);
console.log(
  `glossary: ${glossary.length} terms, ${coreTerms.length} core pages, cats`,
  CATS.map((c) => `${c.key}:${glossary.filter((g) => g.cat === c.key).length}`).join(' '),
);
console.log(`entities: ${entities.length} pages + index; playbook: ${playbook.length} cards`);

/* ------------------------------------------------------------ provenance */
const provenance = {
  version: 1,
  generator: 'scripts/build-content.mjs',
  generatorHash: GENERATOR_HASH,
  contract: 'src/content/docs 全部页面由 scripts/source/*.json 生成；源哈希变化后必须重新生成。',
  sourceHashes: SOURCE_HASHES,
  counts: {
    stages: stages.length,
    chapters: chapters.length,
    sections: points.length,
    terms: glossary.length,
    entities: entities.length,
    playbook: playbook.length,
    generatedFiles: generatedFiles.length,
  },
  generatedFiles: [...generatedFiles].sort(),
};
fs.writeFileSync(path.join(DATA, 'provenance.json'), JSON.stringify(provenance, null, 2), 'utf8');

/* ------------------------------------------------------------------ llms */
const llms = `# 股票六阶成长体系

> 面向中文读者的股票学习知识库：${stages.length} 阶、${chapters.length} 章、${points.length} 节、${glossary.length} 条术语、${entities.length} 个人物/机构条目与 ${playbook.length} 张战法卡。内容按“定义 → 原理 → 用法 → 失效 → 陷阱”组织，全部页面由 scripts/source 的结构化数据生成。

## 核心入口

- [六阶总览](${SITE}${BASE}/)：从零基础到顶级交易者的能力阶梯。
- [知识图谱](${SITE}${BASE}/graph/)：${generatedFiles.length} 个页面节点，按显式引用与阅读顺序连接。
- [术语速查](${SITE}${BASE}/glossary/)：${glossary.length} 条定义 + 常见误区，按 ${CATS.length} 个主题分类。
- [人物与机构](${SITE}${BASE}/entity/)：${entities.filter((e) => e.type === 'person').length} 位投资者/研究者 + ${entities.filter((e) => e.type !== 'person').length} 个市场机构，附关联章节与术语。
- [战法卡](${SITE}${BASE}/appendix/playbook/)：${playbook.length} 张同构卡片，含成立条件、入场、出场、风控、失效与回测。
- [工具台](${SITE}${BASE}/tools/)：K 线组件、计算器与模拟交易沙盘。

## 阅读路线

- [两条路线](${SITE}${BASE}/appendix/routes/)：短线与长线的章节顺序、投入与死法对照。
- [执行清单](${SITE}${BASE}/appendix/checklist/)：下单前、持仓中、复盘。
- [来源与证据](${SITE}${BASE}/appendix/sources/)：结论边界、规则基准日与内容流水线。
- [高频问题](${SITE}${BASE}/appendix/faq/)：零基础最常卡住的地方。

## 内容约定

- 事实与规则以交易所、券商与上市公司最新公告为准；站内规则基准日为 ${RULE_DATE}。
- 所有行情为合成 DEMO 数据，不构成投资建议；战法与计算器仅用于教学与研究。
- 关系图只使用页面 frontmatter 的显式链接；没有真实引用就不会连线。
- 源文件：scripts/source/source.json、static.json、enrichment.json、entities.json、playbook.json。
`;
fs.mkdirSync(PUBLIC, { recursive: true });
fs.writeFileSync(path.join(PUBLIC, 'llms.txt'), llms, 'utf8');
console.log(`provenance: ${generatedFiles.length} files; llms.txt written`);
