import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StageRail } from '@/components/curriculum/StageRail';
import { ChapterRow } from '@/components/curriculum/ChapterRow';
import { CollegeCard } from '@/components/curriculum/CollegeCard';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { DocsPageFrame } from '@/components/docs/DocsPageFrame';
import { STAGES, allColleges, getStageChapters, totals } from '@/lib/curriculum';

export const metadata: Metadata = {
  title: '课程矩阵',
  description: '10 学院 × 100 章 × 1,000 节：按六阶查看完整课程矩阵。',
};

export default function LearnPage() {
  return (
    <DocsPageFrame>
    <DocsPage
      full
      toc={[]}
      breadcrumb={{ enabled: false }}
      footer={{ enabled: false }}
      tableOfContent={{ enabled: false }}
      tableOfContentPopover={{ enabled: false }}
      className="fd-learn-page"
    >
      <div className="fd-lesson-crumbs">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '课程矩阵' }]} />
      </div>
      <div className="fd-pill-row">
        <span className="fd-pill fd-pill-accent">{totals.colleges} 学院</span>
        <span className="fd-pill">{totals.chapters} 章</span>
        <span className="fd-pill">{totals.sections.toLocaleString()} 节</span>
        <span className="fd-pill">{Math.round(totals.minutes / 60)} 小时</span>
      </div>
      <DocsTitle>100 章，按六阶排成一条可走的路</DocsTitle>
      <DocsDescription>
        每一阶有明确毕业能力；每章固定 10 节；学院各有起点，市场/数学从 S1 起，系统从 S3 起。你可以按阶走，也可以按学院查。
      </DocsDescription>

      <DocsBody>
        <div className="not-prose">
          <StageRail />
        </div>

        <section className="fd-learn-section not-prose">
          <div className="fd-section-head">
            <div>
              <span className="fd-eyebrow">按阶段</span>
              <h2>按阶浏览</h2>
              <p>S1+S2 打地基，S3–S5 建能力，S6 做整合。</p>
            </div>
          </div>
          <div className="fd-stage-stack">
            {STAGES.map((stage) => {
              const chapters = getStageChapters(stage.no);
              return (
                <div className="fd-stage-card" key={stage.no}>
                  <div className="fd-stage-card-head">
                    <div className="fd-stage-title">
                      <span className="fd-stage-badge" style={{ '--stage-color': stage.color } as CSSProperties}>
                        {stage.short}
                      </span>
                      <h3>{stage.name}</h3>
                      <span className="fd-pill">{chapters.length} 章</span>
                    </div>
                    <Link href={`/stage/s${stage.no}/`} className="fd-text-link">
                      阶段页 <ArrowRight size={14} />
                    </Link>
                  </div>
                  <p className="fd-stage-goal">{stage.goal}</p>
                  <div className="fd-chapter-list">
                    {chapters.map((chapter) => (
                      <ChapterRow key={chapter.code} chapter={chapter} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="fd-learn-section not-prose" id="colleges">
          <div className="fd-section-head">
            <div>
              <span className="fd-eyebrow">按学院</span>
              <h2>按学院浏览</h2>
              <p>同一学院纵向看，能看到一个主题在其覆盖阶段内的完整上升。</p>
            </div>
          </div>
          <div className="fd-college-grid">
            {allColleges.map((college) => (
              <CollegeCard key={college.id} college={college} />
            ))}
          </div>
        </section>
      </DocsBody>
    </DocsPage>
    </DocsPageFrame>
  );
}

