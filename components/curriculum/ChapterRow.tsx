import Link from '@/components/ui/Link';
import { ChevronRight } from 'lucide-react';
import { chapterHref } from '@/lib/curriculum';
import type { Chapter } from '@/lib/types';

export function ChapterRow({ chapter, note }: { chapter: Chapter; note?: string }) {
  return (
    <Link href={chapterHref(chapter)} className="chapter-row">
      <span className="chapter-code">C{chapter.collegeNo}.{chapter.no}</span>
      <span>
        <h3>{chapter.title}</h3>
        <span className="sub">
          {note ? `${note} · ` : ''}
          {chapter.sectionCount} 节 · {chapter.minutes} 分钟 · {chapter.concepts.slice(0, 3).join(' / ')}
        </span>
      </span>
      <ChevronRight size={16} className="arrow" />
    </Link>
  );
}
