import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { ArrowRight, Network } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StageRail } from '@/components/curriculum/StageRail';
import { ChapterRow } from '@/components/curriculum/ChapterRow';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { DocsPageFrame } from '@/components/docs/DocsPageFrame';
import {
  STAGES,
  getStage,
  getStageChapters,
  stageSectionCount,
} from '@/lib/curriculum';

export const dynamicParams = false;

export function generateStaticParams() {
  return STAGES.map((stage) => ({ stage: `s${stage.no}` }));
}

export async function generateMetadata({ params }: { params: Promise<{ stage: string }> }): Promise<Metadata> {
  const { stage } = await params;
  const no = Number(stage.replace('s', ''));
  const meta = getStage(no);
  return { title: `${meta.short} ${meta.name}`, description: meta.goal };
}

export default async function StagePage({ params }: { params: Promise<{ stage: string }> }) {
  const { stage } = await params;
  const no = Number(stage.replace('s', ''));
  const meta = getStage(no);
  const chapters = getStageChapters(no);
  const firstChapter = chapters[0];

  return (
    <DocsPageFrame chapter={firstChapter}>
    <DocsPage
      full
      toc={[]}
      breadcrumb={{ enabled: false }}
      footer={{ enabled: false }}
      tableOfContent={{ enabled: false }}
      tableOfContentPopover={{ enabled: false }}
      className="fd-stage-page"
    >
      <div className="fd-lesson-crumbs">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '课程', href: '/learn/' }, { label: meta.short }]} />
      </div>
      <div className="fd-pill-row">
        <span className="fd-stage-badge" style={{ '--stage-color': meta.color } as CSSProperties}>
          {meta.short} · {meta.name}
        </span>
        <span className="fd-pill fd-pill-accent">{chapters.length} 章</span>
        <span className="fd-pill">{stageSectionCount(no)} 节</span>
      </div>
      <DocsTitle>{meta.name}</DocsTitle>
      <DocsDescription>{meta.goal}</DocsDescription>

      <div className="fd-chapter-meta not-prose">
        <span>毕业能力：{meta.graduation}</span>
        <Link href={`/mindmap/stage/s${no}/`} className="fd-inline-link">
          <Network size={15} /> 本阶导图
        </Link>
        <Link href="/learn/" className="fd-inline-link">返回矩阵</Link>
      </div>

      <DocsBody>
        <div className="not-prose">
          <StageRail />
        </div>

        <section className="fd-learn-section not-prose">
          <div className="fd-section-head">
            <div>
              <span className="fd-eyebrow">章节</span>
              <h2>{chapters.length} 章 · 按学院分布</h2>
              <p>同一阶内，先看学院归属，再决定学习顺序。</p>
            </div>
          </div>
          <div className="fd-chapter-list">
            {chapters.map((chapter) => (
              <ChapterRow key={chapter.code} chapter={chapter} note={chapter.collegeTitle} />
            ))}
          </div>
        </section>

        <section className="fd-next-stage not-prose">
          <div>
            <span className="fd-eyebrow">下一阶段</span>
            <h3>
              {no < 6 ? `完成后进入 ${STAGES[no].short} ${STAGES[no].name}` : '完成后进入毕业项目与答辩'}
            </h3>
            <p>
              {no < 6 ? STAGES[no].goal : '把前五阶的分析、系统与专题整合成一份可答辩的交易计划。'}
            </p>
          </div>
          <Link href={no < 6 ? `/stage/s${no + 1}/` : '/projects/six-stage-capstone/'} className="fd-button fd-button-primary">
            继续 <ArrowRight size={15} />
          </Link>
        </section>
      </DocsBody>
    </DocsPage>
    </DocsPageFrame>
  );
}

