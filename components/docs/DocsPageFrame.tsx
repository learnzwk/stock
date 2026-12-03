import type { Chapter } from '@/lib/types';
import { chapterHref, sectionHref } from '@/lib/curriculum';
import { docsTree } from '@/lib/fumadocs';
import { DocsShell, type ActiveChapterNav } from '@/components/docs/DocsShell';

function chapterNav(chapter: Chapter): ActiveChapterNav {
  return {
    name: `${chapter.code} ${chapter.title}`,
    url: chapterHref(chapter),
    description: chapter.collegeTitle,
    sections: chapter.sections.map((section) => ({
      name: `${String(section.order).padStart(2, '0')} ${section.roleLabel}`,
      url: sectionHref(chapter, section),
      description: section.title,
    })),
  };
}

export function DocsPageFrame({
  children,
  chapter,
}: {
  children: React.ReactNode;
  chapter?: Chapter;
}) {
  return (
    <DocsShell tree={docsTree} activeChapter={chapter ? chapterNav(chapter) : undefined}>
      {children}
    </DocsShell>
  );
}
