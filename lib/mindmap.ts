import type { Chapter, College, StageMeta } from '@/lib/types';
import {
  STAGES,
  allColleges,
  chapterHref,
  collegeHref,
  getChapterByCode,
  getCollegeChapters,
  getStageChapters,
  sectionHref,
  stageHref,
} from '@/lib/curriculum';

export type MindKind = 'root' | 'stage' | 'college' | 'chapter' | 'section';

export interface MindTree {
  id: string;
  label: string;
  kind: MindKind;
  meta?: string;
  href?: string;
  color?: string;
  children?: MindTree[];
}

export function overviewTree(): MindTree {
  return {
    id: 'root',
    label: '股票六阶',
    kind: 'root',
    meta: '100 章 · 1,000 节',
    href: '/learn/',
    color: '#5eead4',
    children: STAGES.map((stage: StageMeta) => ({
      id: `s${stage.no}`,
      label: `${stage.short} ${stage.name}`,
      kind: 'stage' as const,
      meta: `${getStageChapters(stage.no).length} 章 · ${getStageChapters(stage.no).reduce((sum, chapter) => sum + chapter.sectionCount, 0)} 节`,
      href: stageHref(stage.no),
      color: stage.color,
    })),
  };
}

export function stageTree(stage: StageMeta): MindTree {
  return {
    id: `s${stage.no}`,
    label: `${stage.short} ${stage.name}`,
    kind: 'stage',
    meta: `${getStageChapters(stage.no).length} 章`,
    href: stageHref(stage.no),
    color: stage.color,
    children: getStageChapters(stage.no).map((chapter: Chapter) => ({
      id: chapter.code,
      label: chapter.title,
      kind: 'chapter' as const,
      meta: `${chapter.code} · ${chapter.sectionCount} 节`,
      href: chapterHref(chapter),
      color: stage.color,
    })),
  };
}

export function collegeTree(college: College): MindTree {
  return {
    id: college.id,
    label: college.title,
    kind: 'college',
    meta: `${college.chapterCount} 章 · ${college.sectionCount} 节`,
    href: collegeHref(college),
    color: '#7dd3fc',
    children: getCollegeChapters(college.id).map((chapter: Chapter) => ({
      id: chapter.code,
      label: chapter.title,
      kind: 'chapter' as const,
      meta: `${chapter.code} · S${chapter.stage} · ${chapter.sectionCount} 节`,
      href: chapterHref(chapter),
      color: '#7dd3fc',
    })),
  };
}

export function chapterTree(chapter: Chapter): MindTree {
  return {
    id: chapter.code,
    label: chapter.title,
    kind: 'chapter',
    meta: `${chapter.code} · ${chapter.sectionCount} 节`,
    href: chapterHref(chapter),
    color: '#c4b5fd',
    children: chapter.sections.map((section) => ({
      id: section.sectionId,
      label: `${section.order}. ${section.roleLabel}`,
      kind: 'section' as const,
      meta: `${section.minutes} 分钟`,
      href: sectionHref(chapter, section),
      color: section.role === 'evidence' ? '#5eead4' : '#c4b5fd',
    })),
  };
}

export function chapterByCode(code: string): Chapter | undefined {
  return getChapterByCode(code);
}

export const mindmapColleges = allColleges;
