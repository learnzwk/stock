import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StageRail } from '@/components/curriculum/StageRail';
import { ChapterRow } from '@/components/curriculum/ChapterRow';
import { CollegeCard } from '@/components/curriculum/CollegeCard';
import { STAGES, allColleges, getStageChapters, totals } from '@/lib/curriculum';

export const metadata: Metadata = {
  title: '课程矩阵',
  description: '10 学院 × 100 章 × 1,000 节：按六阶查看完整课程矩阵。',
};

export default function LearnPage() {
  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '课程矩阵' }]} />
        <span className="eyebrow">课程矩阵</span>
        <h1 className="display">100 章，按六阶排成一条可走的路</h1>
        <p className="lead">
          每一阶都有明确的毕业能力；每一章固定 10 节；每一个学院都从 S1 到 S6 逐级上升。你可以按阶走，也可以按学院查。
        </p>
        <div className="row mt-3">
          <span className="pill accent">{totals.colleges} 学院</span>
          <span className="pill">{totals.chapters} 章</span>
          <span className="pill">{totals.sections.toLocaleString()} 节</span>
          <span className="pill">{Math.round(totals.minutes / 60)} 小时</span>
        </div>
      </section>

      <div className="container">
        <StageRail />
      </div>

      <section className="section-block container">
        <div className="section-head">
          <div>
            <span className="eyebrow">按阶段</span>
            <h2>按阶浏览</h2>
            <p>S1+S2 打地基，S3–S5 建能力，S6 做整合。</p>
          </div>
        </div>
        <div className="stack" style={{ gap: 18 }}>
          {STAGES.map((stage) => {
            const chapters = getStageChapters(stage.no);
            return (
              <div className="glass" style={{ padding: 20 }} key={stage.no}>
                <div className="spread" style={{ marginBottom: 12 }}>
                  <div className="row">
                    <span className="badge-stage" style={{ '--stage-color': stage.color } as CSSProperties}>
                      {stage.short}
                    </span>
                    <h3 style={{ margin: 0 }}>{stage.name}</h3>
                    <span className="pill">{chapters.length} 章</span>
                  </div>
                  <Link href={`/stage/s${stage.no}/`} className="btn small ghost">
                    阶段页 <ArrowRight size={14} />
                  </Link>
                </div>
                <p className="muted" style={{ margin: '0 0 12px', fontSize: 13 }}>
                  {stage.goal}
                </p>
                <div className="chapter-list">
                  {chapters.map((chapter) => (
                    <ChapterRow key={chapter.code} chapter={chapter} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section-block container" id="colleges">
        <div className="section-head">
          <div>
            <span className="eyebrow">按学院</span>
            <h2>按学院浏览</h2>
            <p>同一学院纵向看，能看到一个主题从入门到实战的完整上升。</p>
          </div>
        </div>
        <div className="card-grid">
          {allColleges.map((college) => (
            <CollegeCard key={college.id} college={college} />
          ))}
        </div>
      </section>
    </>
  );
}
