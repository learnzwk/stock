export type StudyStatus = 'none' | 'learning' | 'done' | 'review';

export interface PageRecord {
  status: StudyStatus;
  note: string;
  updatedAt: number;
}

export interface StudyState {
  version: 1;
  pages: Record<string, PageRecord>;
  activeDays: string[];
  lastPage?: string;
}

export interface StudyPlanConfig {
  version: 1;
  targetDate: string;
  dailyMinutes: number;
  createdAt: number;
}

export interface ExamCategoryResult {
  key: string;
  name: string;
  correct: number;
  total: number;
}

export interface ExamRecord {
  id: string;
  createdAt: number;
  finishedAt: number;
  name: string;
  length: number;
  scope: 'all' | 'term' | 'section';
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  durationSec: number;
  byCategory: ExamCategoryResult[];
  wrongQuestionIds: string[];
}
