import quizJson from '@/public/data/quiz.json';
import type { LegacyQuizQuestion } from '@/lib/types';

export interface QuizPayload {
  version: number;
  generatedAt: string;
  counts: { questions: number; termQuestions: number; sectionQuestions: number };
  questions: LegacyQuizQuestion[];
}

export const quizData = quizJson as unknown as QuizPayload;
export const quizCounts = quizData.counts;
