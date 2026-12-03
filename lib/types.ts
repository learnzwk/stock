export type StageNo = 1 | 2 | 3 | 4 | 5 | 6;

export type SectionRole =
  | 'pre-test'
  | 'concept'
  | 'mechanism'
  | 'formula'
  | 'worked-example'
  | 'guided-practice'
  | 'independent-practice'
  | 'case'
  | 'decision'
  | 'evidence';

export interface Section {
  sectionId: string;
  chapterCode: string;
  chapterTitle: string;
  stage: StageNo;
  order: number;
  role: SectionRole;
  roleLabel: string;
  title: string;
  slug: string;
  url: string;
  minutes: number;
  purpose: string;
}

export interface Chapter {
  code: string;
  chapterId: string;
  collegeNo: number;
  collegeId: string;
  collegeTitle: string;
  no: number;
  title: string;
  slug: string;
  stage: StageNo;
  url: string;
  sectionCount: number;
  minutes: number;
  sections: Section[];
  concepts: string[];
  legacyRefs: number[];
  assessments: {
    sectionCheck: number;
    chapterTest: number;
    lab: number;
    cases: number;
    evidence: number;
  };
}

export interface College {
  no: number;
  id: string;
  title: string;
  stageCounts: number[];
  chapterCount: number;
  sectionCount: number;
  chapters: string[];
}

export interface Curriculum {
  version: string;
  generatedAt: string;
  status: string;
  totals: {
    colleges: number;
    chapters: number;
    sections: number;
    minutes: number;
    anchors: number;
    candidates: number;
  };
  stageSummary: Array<{ stage: StageNo; chapters: number; sections: number; minutes: number }>;
  colleges: College[];
  chapters: Chapter[];
}

export interface Concept {
  id: string;
  name: string;
  aliases: string[];
  category: string;
  core: boolean;
  status: 'anchor' | 'candidate';
  homeChapter: string;
  chapterTitle: string;
  definition: string;
  progression: {
    seed: { stage: number; chapter: string; section: string };
    formal: { stage: number; chapter: string; section: string };
    apply: { stage: number; chapter: string; section: string };
    integrate: { stage: number; chapter: string; section: string };
  };
  prerequisites: string[];
  assessment: string[];
  notes: string;
}

export interface StageMeta {
  no: StageNo;
  name: string;
  short: string;
  goal: string;
  graduation: string;
  color: string;
  tint: string;
}

export interface LegacyTerm {
  i: number;
  t: string;
  d: string;
  w: string;
  cat: string;
  core: boolean;
  catName: string;
  url: string;
  coreUrl: string;
}

export interface LegacyQuizQuestion {
  id: string;
  kind: 'term' | 'section';
  type: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  term?: string;
  category?: string;
  categoryName?: string;
  groupKey?: string;
  stage?: number;
  chapterNo?: number;
  sectionId?: string;
  source?: string;
}

export interface LegacyQuizCard {
  id: string;
  term: string;
  definition: string;
  warning: string;
  category: string;
  categoryName: string;
  url: string;
  coreUrl: string;
  core: boolean;
}

export interface QuizData {
  counts: Record<string, number>;
  questions: LegacyQuizQuestion[];
  cards: LegacyQuizCard[];
}
