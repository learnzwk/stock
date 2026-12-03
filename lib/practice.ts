import practiceData from '@/data/catalog/practice.json';
import type { PracticeCase, PracticeLab, PracticePayload } from '@/lib/practice-types';

const payload = practiceData as unknown as PracticePayload;

export const PRACTICE_COUNTS = payload.counts;
export const LABS: PracticeLab[] = payload.labs;
export const PRACTICE_CASES: PracticeCase[] = payload.cases;

export function labHref(chapterCode: string) {
  return `/labs/${chapterCode}/`;
}

export function caseHref(chapterCode: string, sequence: number) {
  return `/cases/${chapterCode}/${sequence}/`;
}

export function getLabByChapter(chapterCode: string) {
  return LABS.find((lab) => lab.chapterCode === chapterCode);
}

export function getCasesByChapter(chapterCode: string) {
  return PRACTICE_CASES.filter((item) => item.chapterCode === chapterCode).sort((a, b) => a.sequence - b.sequence);
}

export function getCaseById(id: string) {
  return PRACTICE_CASES.find((item) => item.id === id);
}

export function getPracticeCase(chapterCode: string, sequence: string | number) {
  return PRACTICE_CASES.find((item) => item.chapterCode === chapterCode && item.sequence === Number(sequence));
}

export function labsByStage(stage: number) {
  return LABS.filter((lab) => lab.stage === stage);
}

export function casesByStage(stage: number) {
  return PRACTICE_CASES.filter((item) => item.stage === stage);
}
