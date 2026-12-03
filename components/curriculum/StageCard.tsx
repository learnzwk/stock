import Link from '@/components/ui/Link';
import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { stageChapterCount, stageHref, stageSectionCount } from '@/lib/curriculum';
import type { StageMeta } from '@/lib/types';

export function StageCard({ stage }: { stage: StageMeta }) {
  return (
    <Link
      href={stageHref(stage.no)}
      className="stage-card"
      style={{ '--card-glow': stage.tint } as CSSProperties}
    >
      <div className="topline">
        <span className="pill accent">{stage.short}</span>
        <ArrowUpRight size={16} className="arrow" />
      </div>
      <h3>{stage.name}</h3>
      <p>{stage.goal}</p>
      <div className="card-meta">
        <span className="pill">{stageChapterCount(stage.no)} 章</span>
        <span className="pill">{stageSectionCount(stage.no)} 节</span>
        <span className="pill">{stage.graduation}</span>
      </div>
    </Link>
  );
}
