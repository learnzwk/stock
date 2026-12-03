import {
  STAGES,
  chapterHref,
  getCollege,
  getCollegeChapters,
  getCollegeMeta,
  getStage,
  getStageChapters,
  sectionHref,
  stageLabel,
} from '@/lib/curriculum';
import type { Chapter } from '@/lib/types';

export interface AtlasSection {
  id: string;
  slug: string;
  title: string;
  roleLabel: string;
  order: number;
  minutes: number;
  purpose: string;
  href: string;
}

export interface AtlasChapter {
  code: string;
  slug: string;
  title: string;
  stage: number;
  stageName: string;
  collegeTitle: string;
  minutes: number;
  href: string;
  sections: AtlasSection[];
}

export interface AtlasStage {
  no: number;
  short: string;
  name: string;
  goal: string;
  graduation: string;
  color: string;
  chapters: AtlasChapter[];
}

export interface AtlasCollege {
  id: string;
  title: string;
  desc: string;
  chapters: AtlasChapter[];
}

export function toAtlasChapter(chapter: Chapter): AtlasChapter {
  return {
    code: chapter.code,
    slug: chapter.slug,
    title: chapter.title,
    stage: chapter.stage,
    stageName: stageLabel(chapter.stage),
    collegeTitle: chapter.collegeTitle,
    minutes: chapter.minutes,
    href: chapterHref(chapter),
    sections: chapter.sections.map((section) => ({
      id: section.sectionId,
      slug: section.slug,
      title: section.title,
      roleLabel: section.roleLabel,
      order: section.order,
      minutes: section.minutes,
      purpose: section.purpose,
      href: sectionHref(chapter, section),
    })),
  };
}

export function toAtlasStage(no: number): AtlasStage {
  const meta = getStage(no);
  return {
    no,
    short: meta.short,
    name: meta.name,
    goal: meta.goal,
    graduation: meta.graduation,
    color: meta.color,
    chapters: getStageChapters(no).map(toAtlasChapter),
  };
}

export function atlasRoot(): AtlasStage[] {
  return STAGES.map((stage) => toAtlasStage(stage.no));
}

export function toAtlasCollege(id: string): AtlasCollege | undefined {
  const college = getCollege(id);
  if (!college) return undefined;
  return {
    id: college.id,
    title: college.title,
    desc: getCollegeMeta(college.id).desc,
    chapters: getCollegeChapters(college.id).map(toAtlasChapter),
  };
}
