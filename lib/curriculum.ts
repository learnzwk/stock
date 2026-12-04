import curriculumData from '@/planning/curriculum.json';
import conceptsData from '@/planning/concepts.json';
import contentProfilesData from '@/planning/content-profiles.json';
import type { Chapter, College, Concept, Curriculum, Section, StageMeta, StageNo } from '@/lib/types';

const curriculum = curriculumData as unknown as Curriculum;
const contentProfiles = contentProfilesData as { formulas?: Record<string, unknown> };

export const STAGES: StageMeta[] = [
  {
    no: 1,
    name: '看见市场',
    short: 'S1',
    goal: '建立市场、产品、规则、财务数学、会计、公司、图表、资金与债券入门的第一张地图。',
    graduation: '能解释“我在交易什么、钱怎么流动、风险在哪里”。',
    color: '#5eead4',
    tint: 'rgba(94,234,212,0.12)',
  },
  {
    no: 2,
    name: '读懂市场',
    short: 'S2',
    goal: '正式化基础概念，能读图表、财报、估值、资金、宏观。',
    graduation: '能独立读完一份公司年报与一张周期图。',
    color: '#7dd3fc',
    tint: 'rgba(125,211,252,0.12)',
  },
  {
    no: 3,
    name: '分析市场',
    short: 'S3',
    goal: '多周期技术、基本面深度、资金情绪、宏观定位。',
    graduation: '能写一份有反方的公司/行业分析。',
    color: '#c4b5fd',
    tint: 'rgba(196,181,253,0.12)',
  },
  {
    no: 4,
    name: '构建系统',
    short: 'S4',
    goal: '系统、仓位、回测、执行、组合、心理。',
    graduation: '能设计并回测一套交易系统。',
    color: '#fda4af',
    tint: 'rgba(253,164,175,0.12)',
  },
  {
    no: 5,
    name: '进阶专题',
    short: 'S5',
    goal: '固收、衍生品、微观结构、量化、全球宏观。',
    graduation: '能做对冲、组合与研究复现。',
    color: '#fcd34d',
    tint: 'rgba(252,211,77,0.12)',
  },
  {
    no: 6,
    name: '实战整合',
    short: 'S6',
    goal: '状态识别、组合风险、压力测试、案例、毕业项目。',
    graduation: '能提交完整交易计划并答辩。',
    color: '#f0abfc',
    tint: 'rgba(240,171,252,0.12)',
  },
];

const COLLEGE_META: Record<string, { desc: string; color: string; icon: string }> = {
  'market-rules': {
    desc: '产品全景、发行退市、订单结算、监管、指数与成本。先知道自己在交易什么。',
    color: '#5eead4',
    icon: 'Landmark',
  },
  'financial-math': {
    desc: '时间价值、复利、概率、统计、回归、仓位数学。把“感觉”变成可计算。',
    color: '#7dd3fc',
    icon: 'Sigma',
  },
  'accounting': {
    desc: '三表勾稽、收入存货、租赁、现金流质量、税务与造假识别。',
    color: '#93c5fd',
    icon: 'FileSpreadsheet',
  },
  'company-valuation': {
    desc: '单位经济、行业结构、ROIC/WACC、DCF、倍数、特殊行业与公司行为。',
    color: '#c4b5fd',
    icon: 'Building2',
  },
  'technical-analysis': {
    desc: '多周期、结构、量价、筹码与回测边界。价格痕迹要能被检验。',
    color: '#f0abfc',
    icon: 'ChartNoAxesCombined',
  },
  'capital-sentiment': {
    desc: '参与者地图、资金结构、筹码、题材、情绪周期、博弈与广度。',
    color: '#fda4af',
    icon: 'Users',
  },
  'fixed-income-derivatives': {
    desc: '债券定价、久期、信用、期货基差、期权定价、Greeks 与波动率。',
    color: '#fdba74',
    icon: 'Waypoints',
  },
  'macro-cycle': {
    desc: '增长、通胀、利率、信用、汇率、财政、商品、跨资产与 regime。',
    color: '#fcd34d',
    icon: 'Globe2',
  },
  'system-risk-psychology': {
    desc: '组合理论、相关性、TCA、压力测试、行为偏差与日志。',
    color: '#a3e635',
    icon: 'ShieldCheck',
  },
  'quant-research-capstone': {
    desc: '数据、因子、回测偏差、统计、ML、研究流水线与实战案例。',
    color: '#67e8f9',
    icon: 'FlaskConical',
  },
};

const concepts = conceptsData.concepts as Concept[];

export const allChapters: Chapter[] = curriculum.chapters;
export const allSections: Section[] = curriculum.chapters.flatMap((chapter) => chapter.sections);
export const allColleges: College[] = curriculum.colleges;
export const allConcepts: Concept[] = concepts;

export const totals = curriculum.totals;

const chapterByCode = new Map(allChapters.map((chapter) => [chapter.code, chapter]));
const chapterByRoute = new Map(allChapters.map((chapter) => [`${chapter.stage}/${chapter.slug}`, chapter]));
const conceptByHome = new Map<string, Concept[]>();

for (const concept of concepts) {
  if (!conceptByHome.has(concept.homeChapter)) conceptByHome.set(concept.homeChapter, []);
  conceptByHome.get(concept.homeChapter)!.push(concept);
}

export function getStage(no: number): StageMeta {
  const stage = STAGES.find((item) => item.no === no);
  if (!stage) throw new Error(`Unknown stage: ${no}`);
  return stage;
}

export function getCollege(id: string): College | undefined {
  return allColleges.find((college) => college.id === id);
}

export function getCollegeMeta(id: string) {
  return COLLEGE_META[id] ?? { desc: '', color: '#94a3b8', icon: 'Library' };
}

export function getChapterByCode(code: string): Chapter | undefined {
  return chapterByCode.get(code);
}

export function chapterHasFormula(code: string): boolean {
  return Boolean(contentProfiles.formulas?.[code]);
}

export function getChapterByRoute(stage: string | number, slug: string): Chapter | undefined {
  const stageNo = String(stage).replace(/^s/, '');
  return chapterByRoute.get(`${stageNo}/${slug}`);
}

export function getStageChapters(stage: number): Chapter[] {
  return allChapters.filter((chapter) => chapter.stage === stage);
}

export function getCollegeChapters(collegeId: string): Chapter[] {
  return allChapters.filter((chapter) => chapter.collegeId === collegeId);
}

export function getChapterConcepts(chapterCode: string): Concept[] {
  return conceptByHome.get(chapterCode) ?? [];
}

export function getAnchorConcept(chapterCode: string): Concept | undefined {
  return getChapterConcepts(chapterCode).find((concept) => concept.status === 'anchor');
}

export function chapterHref(chapter: Chapter): string {
  return `/learn/s${chapter.stage}/${chapter.slug}/`;
}

export function sectionHref(chapter: Chapter, section: Section): string {
  return `/learn/s${chapter.stage}/${chapter.slug}/${section.slug}/`;
}

export function collegeHref(college: College): string {
  return `/college/${college.id}/`;
}

export function stageHref(stage: number): string {
  return `/stage/s${stage}/`;
}

export function getSectionLocation(sectionId: string): { chapter: Chapter; section: Section } | undefined {
  for (const chapter of allChapters) {
    const section = chapter.sections.find((item) => item.sectionId === sectionId);
    if (section) return { chapter, section };
  }
  return undefined;
}

export function getPrevNext(chapter: Chapter, section: Section): {
  prev?: { chapter: Chapter; section: Section };
  next?: { chapter: Chapter; section: Section };
} {
  const orderedChapters = [...allChapters].sort(
    (a, b) => a.stage - b.stage || a.collegeNo - b.collegeNo || a.no - b.no,
  );
  const chapterIndex = orderedChapters.findIndex((item) => item.code === chapter.code);
  const sectionIndex = chapter.sections.findIndex((item) => item.sectionId === section.sectionId);
  const prevSection = chapter.sections[sectionIndex - 1];
  const nextSection = chapter.sections[sectionIndex + 1];
  return {
    prev: prevSection
      ? { chapter, section: prevSection }
      : chapterIndex > 0
        ? {
            chapter: orderedChapters[chapterIndex - 1],
            section: orderedChapters[chapterIndex - 1].sections.at(-1)!,
          }
        : undefined,
    next: nextSection
      ? { chapter, section: nextSection }
      : chapterIndex < orderedChapters.length - 1
        ? {
            chapter: orderedChapters[chapterIndex + 1],
            section: orderedChapters[chapterIndex + 1].sections[0],
          }
        : undefined,
  };
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} 分钟`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} 小时 ${rest} 分钟` : `${hours} 小时`;
}

export function stageChapterCount(stage: number): number {
  return getStageChapters(stage).length;
}

export function stageSectionCount(stage: number): number {
  return getStageChapters(stage).reduce((sum, chapter) => sum + chapter.sectionCount, 0);
}

export function collegeStageCount(collegeId: string, stage: number): number {
  return getCollegeChapters(collegeId).filter((chapter) => chapter.stage === stage).length;
}

export function sectionFamilyLabel(role: string): string {
  const labels: Record<string, string> = {
    'pre-test': '前测',
    concept: '概念',
    mechanism: '机制',
    formula: '公式',
    'worked-example': '算账',
    'guided-practice': '引导',
    'independent-practice': '独立',
    case: '案例',
    decision: '决策',
    evidence: '证据',
  };
  return labels[role] ?? role;
}

export function stageLabel(no: number): string {
  const stage = STAGES.find((item) => item.no === no);
  return stage ? `S${stage.no} ${stage.name}` : `S${no}`;
}
