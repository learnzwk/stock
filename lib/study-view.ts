import { allChapters } from '@/lib/curriculum';

export interface StudySectionView {
  id: string;
  title: string;
  roleLabel: string;
  slug: string;
  minutes: number;
}

export interface StudyChapterView {
  code: string;
  title: string;
  stage: number;
  collegeTitle: string;
  slug: string;
  sections: StudySectionView[];
}

export function buildStudyChapters(): StudyChapterView[] {
  return allChapters.map((chapter) => ({
    code: chapter.code,
    title: chapter.title,
    stage: chapter.stage,
    collegeTitle: chapter.collegeTitle,
    slug: chapter.slug,
    sections: chapter.sections.map((section) => ({
      id: section.sectionId,
      title: section.title,
      roleLabel: section.roleLabel,
      slug: section.slug,
      minutes: section.minutes,
    })),
  }));
}
