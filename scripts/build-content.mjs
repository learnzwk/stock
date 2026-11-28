/**
 * Content migration: legacy content source in scripts/source/
 * (source.json + static.json + enrichment.json)
 * → Starlight MDX/MD pages, structure.json and sidebar.json.
 *
 * Run from the project root:  node scripts/build-content.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { htmlToMarkdown } from './lib/html-to-mdx.mjs';

import src from './source/source.json' with { type: 'json' };
import stat from './source/static.json' with { type: 'json' };
import enrichment from './source/enrichment.json' with { type: 'json' };

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'src/content/docs');
const DATA = path.join(ROOT, 'src/data');
const PUBLIC = path.join(ROOT, 'public');
const LEGACY = path.join(ROOT, 'scripts/source');
const BASE = '/stock';
const ENR = enrichment.sections;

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

const TEXT_FIX = [
  [
    '收盘集合竞价不能撤单？规则要按交易所最新；不确定就不参与。',
    '收盘集合竞价阶段不接受撤单（以交易所规则为准）；不确定就不参与。',
  ],
  ['**一手** = 100 股（A 股）', '**一手** = 100 股（沪深主板与创业板）；科创板 200 股起，北交所 100 股起、1 股递增'],
  ['A 股 100 股；不同市场规则不同。', '沪深主板/创业板 100 股；科创板 200 股起、北交所 100 股起，均可 1 股递增。'],
];
function fixText(s) {
  let out = String(s == null ? '' : s);
  for (const [a, b] of TEXT_FIX) out = out.split(a).join(b);
  return out;
}

/* ---------------------------------------------------------------- helpers */
const pad = (x) => String(x).padStart(2, '0');
const cnNum = ['零', '一', '二', '三', '四', '五', '六'];
const stageUrl = (si) => `${BASE}/stage/${si + 1}/`;
const chapterUrl = (ch) => `${BASE}/chapter/${pad(ch.no)}/`;
const sectionUrl = (sec) => `${chapterUrl(sec.chapter)}${sec.slug}/`;
const termUrl = (t) => `${BASE}/glossary/${t.cat}/#term-${t.i}`;

function plain(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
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
function yamlValue(v) {
  if (Array.isArray(v)) return JSON.stringify(v);
  if (v !== null && typeof v === 'object') return JSON.stringify(v);
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return JSON.stringify(String(v));
}
function fm(obj) {
  const lines = ['---'];
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    lines.push(`${k}: ${yamlValue(v)}`);
  }
  lines.push('---');
  return lines.join('\n') + '\n\n';
}
function write(rel, content) {
  const file = path.join(DOCS, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n'), 'utf8');
  return file;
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

/* frequency of every term across the 335 sections */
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
  try {
    const svg = fs.readFileSync(path.join(LEGACY, 'fig', `${name}.svg`), 'utf8');
    const m = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
    FIG_SIZE[name] = m ? { w: Number(m[1]), h: Number(m[2]) } : { w: 720, h: 400 };
  } catch {
    FIG_SIZE[name] = { w: 720, h: 400 };
  }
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

下面的图使用一份**合成示例行情**（DEMO 标的，90 个交易日，非真实数据），用来演示组件如何接入：组件只接收 \`symbol\`、\`data\`、\`range\` 三个 props，数据从 \`src/data/ohlc-demo.json\` 注入，不在组件里硬编码任何行情。

<StockChart client:visible symbol="DEMO · 600000" data={ohlcDemo} range="90D" />

同一个数据源也可以切换成 TradingView 的 lightweight-charts 渲染，交互更接近专业看盘软件：

<CandleChart client:visible symbol="DEMO · 600000" data={ohlcDemo} range="90D" />`,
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
    const sz = figSize(en.fig);
    const caption = en.figCap ? plain(en.figCap) : plain(sec.t);
    const note = en.figNote ? plain(en.figNote) : '';
    figure = `<Figure
  src="${BASE}/fig/${en.fig}.svg"
  alt="${caption.replace(/"/g, '&quot;')}"
  caption="图 ${ch.no}-${ch.points.indexOf(sec) + 1} · ${caption.replace(/"/g, '&quot;')}"
  note="${note.replace(/"/g, '&quot;')}"
  width={${sz.w}}
  height={${sz.h}}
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
    description: plain(fixText(sec.plain)).slice(0, 150),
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
  const previewChapters = [ex[0], ex[1] || ex[0], ex[2] || ex[0]];

  const body = `${fm({
    title: `第 ${ch.no} 章 · ${plain(ch.mod.name)}`,
    description: `${intro.slice(0, 120)} 本章 ${ch.points.length} 节。`,
    links,
    tags: [ch.stage.name],
    hideTitle: true,
  })}import ChapterHero from '@/components/mdx/ChapterHero.astro';
import ChapterMap from '@/components/mdx/ChapterMap.astro';
import Case from '@/components/mdx/Case.astro';
import Formula from '@/components/mdx/Formula.astro';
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

1. 用一句话分别解释「${plain(previewChapters[0].t)}」与「${plain(previewChapters[1].t)}」，并各举一个反例。
2. 选一只真实标的，用「${plain(previewChapters[2].t)}」的方法做一次分析，写下判断、依据、反证与失效条件。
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
  const links = [...chs.map(chapterUrl), ...(si > 0 ? [stageUrl(si - 1)] : []), ...(si < 5 ? [stageUrl(si + 1)] : [])];
  const body = `${fm({
    title: `第${cnNum[si + 1]}阶 · ${plain(stage.name)}`,
    description: plain(stage.goal).slice(0, 150),
    links,
    tags: [stage.name],
    hideTitle: true,
  })}import StageHero from '@/components/mdx/StageHero.astro';
import ChapterGrid from '@/components/mdx/ChapterGrid.astro';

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
      lead: (deepMarkdown(c.key).intro || '').slice(0, 60),
    })),
  )}} />

## 训练任务

${stage.tasks.map((t, i) => `${i + 1}. **${md(t.t)}** ${md(t.d)}`).join('\n')}

> ${md(stage.taskNote)}

## 过关标准

${stage.exam.map((e, i) => `${i + 1}. ${md(e)}`).join('\n')}

> ${md(stage.examNote)}
`;
  return write(`stage/${si + 1}.mdx`, body);
}

/* -------------------------------------------------------------- exports */
function exportData() {
  fs.mkdirSync(DATA, { recursive: true });
  const structure = {
    base: BASE,
    title: '股票六阶成长体系',
    counts: { stages: stages.length, chapters: chapters.length, sections: points.length, terms: glossary.length },
    stages: stages.map((s, si) => ({
      n: si + 1,
      cn: cnNum[si + 1],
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
        { label: '工具台', link: `${BASE}/tools/` },
      ],
    },
    ...stages.map((s, si) => ({
      label: `第${cnNum[si + 1]}阶 · ${plain(s.name)}`,
      collapsed: false,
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
  fs.mkdirSync(path.join(PUBLIC, 'fig'), { recursive: true });
  fs.mkdirSync(path.join(PUBLIC, 'pattern'), { recursive: true });
  fs.cpSync(path.join(LEGACY, 'fig'), path.join(PUBLIC, 'fig'), { recursive: true });
  fs.cpSync(path.join(LEGACY, 'pattern'), path.join(PUBLIC, 'pattern'), { recursive: true });
  fs.copyFileSync(path.join(LEGACY, 'favicon.svg'), path.join(PUBLIC, 'favicon.svg'));
  fs.writeFileSync(path.join(PUBLIC, '.nojekyll'), '', 'utf8');
  fs.writeFileSync(
    path.join(PUBLIC, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: https://learnzwk.github.io/stock/sitemap-index.xml\n`,
    'utf8',
  );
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
      links: [BASE, ...cats.map((c) => catUrl(c.key)), ...coreTerms.map((t) => `${BASE}/glossary/term/${t.i}/`)],
      tags: ['术语'],
    })}import GlossarySearch from '@/components/islands/GlossarySearch';
import LinkGrid from '@/components/mdx/LinkGrid.astro';

全书 433 条术语。输入关键词即时筛选，或按主题进入分类页；标有「核心」的词条有独立页面，包含出处章节与相邻概念。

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
        description: plain(t.d).slice(0, 150),
        links: [catUrl(t.cat), ...secs.map(sectionUrl)],
        tags: ['术语', cat.name],
        hideTitle: true,
      })}import TermHero from '@/components/mdx/TermHero.astro';
import TermCards from '@/components/mdx/TermCards.astro';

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
`,
    );
  }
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

function appendixPages() {
  const items = [
    { kicker: 'A · 433 条', title: '术语速查', desc: '定义 + 常见误区，支持即时筛选。', href: `${BASE}/glossary/` },
    { kicker: 'B · 56 个', title: '指标手册', desc: '参数、信号与失效场景。', href: `${BASE}/appendix/indicators/` },
    { kicker: 'C · 67 条', title: '公式库', desc: '计算式、参数、读数与边界。', href: `${BASE}/appendix/formulas/` },
    { kicker: 'D · 16 种', title: '形态图鉴', desc: '单 K、组合、反转与整理。', href: `${BASE}/appendix/patterns/` },
    { kicker: 'E · 28 派', title: '流派地图', desc: '核心假设、适用、失效、代表。', href: `${BASE}/appendix/schools/` },
    {
      kicker: 'F · 28 种',
      title: '衍生品图鉴',
      desc: '合约、保证金、用途与风险。',
      href: `${BASE}/appendix/derivatives/`,
    },
    { kicker: 'G · 20 个', title: '教学案例', desc: '把方法放进真实情境。', href: `${BASE}/appendix/cases/` },
    {
      kicker: 'H · 职业向',
      title: '90 天训练',
      desc: '从复盘到实盘的训练计划。',
      href: `${BASE}/appendix/pro-training/`,
    },
    { kicker: 'I · 基础', title: '数学与统计', desc: '期望值、方差、回归、凯利。', href: `${BASE}/appendix/math/` },
    { kicker: 'J · 127 问', title: '高频问题', desc: '零基础最常卡住的地方。', href: `${BASE}/appendix/faq/` },
    { kicker: 'K · 50 条', title: '执行清单', desc: '下单前、持仓中、复盘。', href: `${BASE}/appendix/checklist/` },
    { kicker: 'L · 2026-11', title: '规则速查', desc: '交易、退市、税负、披露。', href: `${BASE}/appendix/rules/` },
    { kicker: 'M · 证据等级', title: '来源与核对', desc: '每条结论的来源与边界。', href: `${BASE}/appendix/sources/` },
    { kicker: '短 / 长', title: '两条路线', desc: '投入、规则、死法对照。', href: `${BASE}/appendix/routes/` },
    {
      kicker: '第 0 篇',
      title: '学习与训练',
      desc: '诊断、学习循环、10 个训练单元。',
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

> 规则与数据基准日 **2026-11-26**。A 股规则会继续调整，实盘以交易所、券商与上市公司最新公告为准。
`,
  );

  for (const a of APPENDIX_MAP) {
    const page = stat.appendix[a.idx];
    const html = htmlToMarkdown(page.body);
    const related = a.related.map((r) => `${BASE}/appendix/${r}/`);
    write(
      `appendix/${a.slug}.mdx`,
      `${fm({
        title: `${a.kicker} · ${plain(page.title).replace(/^附录 [A-Z] · /, '')}`,
        description: plain(page.body).slice(0, 150),
        links: [`${BASE}/appendix/`, ...related],
        tags: ['附录'],
        tableOfContents: true,
      })}${html}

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
      description: '零基础先读：四级诊断、45 分钟学习循环、短线/长线选择与 10 个训练单元。',
      links: [`${BASE}/appendix/`, `${BASE}/appendix/pro-training/`, `${BASE}/appendix/cases/`],
      tags: ['附录'],
    })}先做诊断，再选路线，最后按训练单元把“看懂”变成“会做”。这一篇不教指标，只教怎么学。

${stat.training
  .map(
    (t) => `## ${t.no} · ${plain(t.title)}

${htmlToMarkdown(t.body)}`,
  )
  .join('\n\n')}

[← 返回附录总览](${BASE}/appendix/)
`,
  );
}

/* ---------------------------------------------------------------- front */
function frontPages() {
  const preface = htmlToMarkdown(stat.front.preface.html);
  const howto = htmlToMarkdown(stat.front.howto.html);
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
      description: '6 阶 · 52 章 · 335 节 · 433 条术语：从零基础到顶尖交易者的股票训练教程。',
      template: 'splash',
      hero: {
        title: '股票六阶成长体系',
        tagline: '从零基础到顶尖交易者：6 阶 · 52 章 · 335 节 · 433 条术语。一张可以按图索骥的知识地图。',
        actions: [
          { text: '开始阅读', link: `${BASE}/chapter/01/`, variant: 'primary', icon: 'right-arrow' },
          { text: '探索图谱', link: `${BASE}/graph/`, variant: 'secondary' },
          { text: '术语速查', link: `${BASE}/glossary/`, variant: 'minimal' },
        ],
        image: {
          html: `<img src="${BASE}/hero-panel.svg" alt="六阶课程刻度：01 零基础筑基到 06 顶级交易者" loading="eager" decoding="async" />`,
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
      description: '480 个页面节点与 2030 条非结构连接：1362 条语义引用 + 668 条阅读顺序。',
      template: 'splash',
      hero: {
        title: '知识图谱',
        tagline: '480 个页面节点：阶、章、节、术语与附录。2030 条连线 = 1362 条语义引用 + 668 条阅读顺序。',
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
      description: 'K 线图、专业蜡烛图、估值、仓位与复利计算器：全部以 Astro islands 嵌入，滚动到视口才加载。',
      links: [`${BASE}/tools/stock-chart/`, `${BASE}/tools/calculators/`],
      tags: ['工具'],
    })}import LinkGrid from '@/components/mdx/LinkGrid.astro';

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
        kicker: 'CALC · 3 个',
        title: '估值 / 仓位 / 复利',
        desc: '三个独立 React island，输入输出与页面解耦。',
        href: `${BASE}/tools/calculators/`,
      },
    ])}} />

## 组件规范

- 每个组件一个文件，放在 \`src/components/islands/\`；MDX 里用 \`import\` 引入。
- 图表只接收 \`symbol\`、\`data\`、\`range\`，数据从 \`src/data/*.json\` 注入，组件内不硬编码行情。
- 计算器不依赖全局状态，输入输出全部在组件内部完成。
- 外层容器统一加 \`not-content\`，屏蔽 Starlight 正文排版对图表/表单的影响。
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

同一份 **合成示例数据**（90 个交易日）分别交给两个图表库。生产环境把 \`src/data/ohlc-demo.json\` 换成真实行情接口的产物即可，组件本身不感知数据来源。

## ApexCharts：静态预览 + 交互接管

<StockChart client:visible symbol="DEMO · 600000" data={ohlcDemo} range="90D" />

## lightweight-charts：Canvas 与成交量

<div id="candle" />

<CandleChart client:visible symbol="DEMO · 600000" data={ohlcDemo} range="90D" />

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
      description: '估值、仓位与复利：三个独立 island，把“感觉”换成可复核的数字。',
      links: [`${BASE}/tools/`, `${BASE}/chapter/10/10-1/`, `${BASE}/chapter/15/15-1/`],
      tags: ['工具'],
    })}import ValuationCalculator from '@/components/islands/ValuationCalculator';
import PositionCalculator from '@/components/islands/PositionCalculator';
import ReturnCalculator from '@/components/islands/ReturnCalculator';

## 估值

<ValuationCalculator client:visible />

## 仓位

<PositionCalculator client:visible />

## 复利与回撤

<ReturnCalculator client:visible />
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
appendixPages();
frontPages();

console.log(`generated ${chapters.length} chapters, ${points.length} sections, ${stages.length} stages`);
console.log(
  `glossary: ${glossary.length} terms, ${coreTerms.length} core pages, cats`,
  CATS.map((c) => `${c.key}:${glossary.filter((g) => g.cat === c.key).length}`).join(' '),
);
