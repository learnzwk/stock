import Link from '@/components/ui/Link';
import type { CSSProperties } from 'react';
import {
  ArrowUpRight,
  Building2,
  ChartNoAxesCombined,
  FileSpreadsheet,
  FlaskConical,
  Globe2,
  Landmark,
  Library,
  ShieldCheck,
  Sigma,
  TrendingUp,
  Users,
  Waypoints,
} from 'lucide-react';
import { collegeHref, getCollegeMeta } from '@/lib/curriculum';
import type { College } from '@/lib/types';

const ICONS = {
  Landmark,
  Library,
  Sigma,
  FileSpreadsheet,
  Building2,
  ChartNoAxesCombined,
  TrendingUp,
  Users,
  Waypoints,
  Globe2,
  ShieldCheck,
  FlaskConical,
};

export function CollegeCard({ college }: { college: College }) {
  const meta = getCollegeMeta(college.id);
  const Icon = ICONS[meta.icon as keyof typeof ICONS] ?? Landmark;

  return (
    <Link
      href={collegeHref(college)}
      className="college-card"
      style={{ '--card-glow': `${meta.color}22`, '--college-color': meta.color } as CSSProperties}
    >
      <div className="topline">
        <span className="row" style={{ gap: 8 }}>
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 10,
              display: 'grid',
              placeItems: 'center',
              background: `${meta.color}18`,
              color: meta.color,
            }}
          >
            <Icon size={16} strokeWidth={1.8} />
          </span>
          <span className="pill">C{college.no}</span>
        </span>
        <ArrowUpRight size={16} className="arrow" />
      </div>
      <h3>{college.title}</h3>
      <p>{meta.desc}</p>
      <div className="card-meta">
        <span className="pill">{college.chapterCount} 章</span>
        <span className="pill">{college.sectionCount} 节</span>
        {college.stageCounts.map((count, index) =>
          count > 0 ? (
            <span className="pill" key={index}>
              S{index + 1} · {count}
            </span>
          ) : null,
        )}
      </div>
    </Link>
  );
}
