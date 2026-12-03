import Link from '@/components/ui/Link';
import { sectionHref } from '@/lib/curriculum';
import type { Chapter, Section } from '@/lib/types';

export function SectionArc({ chapter, currentId }: { chapter: Chapter; currentId?: string }) {
  return (
    <div className="arc">
      {chapter.sections.map((section) => (
        <Link
          key={section.sectionId}
          href={sectionHref(chapter, section)}
          className={`arc-step${section.sectionId === currentId ? ' current' : ''}`}
        >
          <span className="i">{String(section.order).padStart(2, '0')}</span>
          <span className="r">{section.roleLabel}</span>
          <span className="m">{section.minutes} 分钟</span>
        </Link>
      ))}
    </div>
  );
}

export function SectionArcCompact({ chapter, current }: { chapter: Chapter; current?: Section }) {
  return <SectionArc chapter={chapter} currentId={current?.sectionId} />;
}
