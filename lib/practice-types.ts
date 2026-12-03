export interface PracticeStep {
  title: string;
  detail: string;
}

export interface PracticeCheckpoint {
  item: string;
  standard: string;
}

export interface PracticeRubric {
  dimension: string;
  weight: string;
  standard: string;
}

export interface PracticeSource {
  label: string;
  url: string;
}

export interface PracticeLab {
  id: string;
  chapterCode: string;
  chapterTitle: string;
  chapterSlug: string;
  stage: number;
  collegeId: string;
  collegeTitle: string;
  title: string;
  summary: string;
  question: string;
  minutes: number;
  difficulty: string;
  materials: string[];
  steps: PracticeStep[];
  checkpoints: PracticeCheckpoint[];
  deliverable: string;
  rubric: PracticeRubric[];
  concepts: string[];
  chapterUrl: string;
  sectionUrl: string;
  stageLabel: string;
  metric: string;
  custom: boolean;
  focus?: string;
  hardPart?: string;
}

export interface PracticeCase {
  id: string;
  chapterCode: string;
  chapterTitle: string;
  stage: number;
  collegeId: string;
  collegeTitle: string;
  sequence: number;
  type: string;
  track: string;
  title: string;
  shortTitle: string;
  summary: string;
  setting: string;
  decision: string;
  evidence: string[];
  outcome: string;
  review: string[];
  lesson: string;
  question: string;
  sourceNote: string;
  sources: PracticeSource[];
}

export interface PracticePayload {
  version: number;
  generatedAt: string;
  counts: {
    labs: number;
    customLabs: number;
    cases: number;
    realCases: number;
    simulatedCases: number;
    sourcedCases: number;
  };
  labs: PracticeLab[];
  cases: PracticeCase[];
}
