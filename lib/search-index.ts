import { allChapters, allSections, allConcepts, chapterHref, sectionHref, collegeHref } from '@/lib/curriculum';
import { legacyTerms, termHref, conceptHref } from '@/lib/glossary';
import { PROJECTS } from '@/lib/projects';
import { LABS, PRACTICE_CASES, caseHref, labHref } from '@/lib/practice';
import type { SearchItem } from '@/lib/search-types';

export function buildSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [];

  for (const project of PROJECTS) {
    items.push({
      id: `project-${project.slug}`,
      kind: 'project',
      title: project.title,
      subtitle: `${project.collegeTitle} · ${project.deliverables.length} 项交付`,
      href: `/projects/${project.slug}/`,
      keywords: [project.title, project.summary, project.question, project.collegeTitle].join(' '),
      meta: project.kind === 'capstone' ? '毕业项目' : '学院项目',
    });
  }

  for (const lab of LABS) {
    items.push({
      id: lab.id,
      kind: 'lab',
      title: lab.title,
      subtitle: `${lab.chapterTitle} · ${lab.minutes} 分钟 · ${lab.difficulty}`,
      href: labHref(lab.chapterCode),
      keywords: [lab.chapterCode, lab.chapterTitle, lab.summary, lab.deliverable, lab.concepts.join(' ')].join(' '),
      meta: '实验室',
    });
  }

  for (const item of PRACTICE_CASES) {
    items.push({
      id: item.id,
      kind: 'case',
      title: item.title,
      subtitle: `${item.chapterTitle} · ${item.type} · ${item.track}`,
      href: caseHref(item.chapterCode, item.sequence),
      keywords: [item.chapterCode, item.chapterTitle, item.summary, item.type, item.lesson].join(' '),
      meta: item.type,
    });
  }

  for (const chapter of allChapters) {
    items.push({
      id: `chapter-${chapter.code}`,
      kind: 'chapter',
      title: chapter.title,
      subtitle: `${chapter.collegeTitle} · S${chapter.stage} · ${chapter.sectionCount} 节`,
      href: chapterHref(chapter),
      keywords: [chapter.code, chapter.collegeTitle, chapter.concepts.join(' ')].join(' '),
      meta: `C${chapter.collegeNo}.${chapter.no}`,
    });
  }

  for (const chapter of allChapters) {
    for (const section of chapter.sections) {
      items.push({
        id: `section-${section.sectionId}`,
        kind: 'section',
        title: section.title,
        subtitle: `${chapter.title} · ${section.roleLabel} · ${section.minutes} 分钟`,
        href: sectionHref(chapter, section),
        keywords: [section.sectionId, section.role, chapter.title, chapter.concepts.join(' ')].join(' '),
        meta: section.sectionId,
      });
    }
  }

  for (const concept of allConcepts) {
    items.push({
      id: `concept-${concept.id}`,
      kind: 'concept',
      title: concept.name,
      subtitle: `${concept.chapterTitle} · ${concept.status === 'anchor' ? '核心概念' : '延伸概念'}`,
      href: conceptHref(concept),
      keywords: [concept.name, concept.aliases.join(' '), concept.definition].join(' '),
      meta: concept.homeChapter,
    });
  }

  for (const term of legacyTerms) {
    items.push({
      id: `term-${term.i}`,
      kind: 'term',
      title: term.t,
      subtitle: `${term.catName} · 术语卡`,
      href: termHref(term),
      keywords: [term.t, term.d, term.w, term.catName].join(' '),
      meta: term.core ? '核心术语' : '术语',
    });
  }

  return items;
}

export function emptySearchIndex(): SearchItem[] {
  return [];
}

export { allSections, chapterHref, sectionHref, collegeHref };
