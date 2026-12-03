import Link from '@/components/ui/Link';
import type { CSSProperties } from 'react';
import { STAGES, stageChapterCount, stageHref, stageSectionCount } from '@/lib/curriculum';

export function StageRail() {
  return (
    <div className="stage-rail glass">
      {STAGES.map((stage) => (
        <Link
          key={stage.no}
          href={stageHref(stage.no)}
          className="stage-chip"
          style={{ '--stage-color': stage.color } as CSSProperties}
        >
          <span className="n">{stage.short}</span>
          <span>
            <span className="t">{stage.name}</span>
            <span className="c">
              {stageChapterCount(stage.no)} 章 · {stageSectionCount(stage.no)} 节
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
