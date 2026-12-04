import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { ArrowRight, Network } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ChapterRow } from '@/components/curriculum/ChapterRow';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { DocsPageFrame } from '@/components/docs/DocsPageFrame';
import { allColleges, getCollege, getCollegeChapters, getCollegeMeta, STAGES } from '@/lib/curriculum';
import { getProjectByCollege } from '@/lib/projects';

export const dynamicParams = false;

export function generateStaticParams() {
  return allColleges.map((college) => ({ college: college.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ college: string }> }): Promise<Metadata> {
  const { college } = await params;
  const data = getCollege(college);
  return {
    title: data?.title ?? '学院',
    description: data ? getCollegeMeta(data.id).desc : undefined,
  };
}

export default async function CollegePage({ params }: { params: Promise<{ college: string }> }) {
  const { college } = await params;
  const data = getCollege(college);
  if (!data) return null;
  const meta = getCollegeMeta(data.id);
  const chapters = getCollegeChapters(data.id);
  const firstChapter = chapters[0];
  const project = getProjectByCollege(data.id);

  return (
    <DocsPageFrame chapter={firstChapter}>
    <DocsPage
      full
      toc={[]}
      breadcrumb={{ enabled: false }}
      footer={{ enabled: false }}
      tableOfContent={{ enabled: false }}
      tableOfContentPopover={{ enabled: false }}
      className="fd-college-page"
    >
      <div className="fd-lesson-crumbs">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '课程', href: '/learn/' }, { label: data.title }]} />
      </div>
      <div className="fd-pill-row">
        <span className="fd-pill fd-pill-accent">学院 {data.no}</span>
        <span className="fd-pill">{data.chapterCount} 章</span>
        <span className="fd-pill">{data.sectionCount} 节</span>
        {data.stageCounts.map((count, index) =>
          count > 0 ? (
            <span className="fd-pill" key={index}>
              S{index + 1} · {count} 章
            </span>
          ) : null,
        )}
      </div>
      <DocsTitle>{data.title}</DocsTitle>
      <DocsDescription>{meta.desc}</DocsDescription>

      <div className="fd-chapter-meta not-prose">
        <Link href={`/mindmap/college/${data.id}/`} className="fd-inline-link">
          <Network size={15} /> 学院导图
        </Link>
      </div>

      <DocsBody>
        <div className="fd-stage-stack not-prose">
          {STAGES.map((stage) => {
            const stageChapters = chapters.filter((chapter) => chapter.stage === stage.no);
            if (!stageChapters.length) return null;
            return (
              <div className="fd-stage-card" key={stage.no}>
                <div className="fd-stage-card-head">
                  <div className="fd-stage-title">
                    <span className="fd-stage-badge" style={{ '--stage-color': stage.color } as CSSProperties}>
                      {stage.short}
                    </span>
                    <h3>{stage.name}</h3>
                    <span className="fd-pill">{stageChapters.length} 章</span>
                  </div>
                  <Link href={`/stage/s${stage.no}/`} className="fd-text-link">
                    本阶全部 <ArrowRight size={14} />
                  </Link>
                </div>
                <div className="fd-chapter-list">
                  {stageChapters.map((chapter) => (
                    <ChapterRow key={chapter.code} chapter={chapter} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <section className="fd-next-stage not-prose">
          <div>
            <span className="fd-eyebrow">学院项目</span>
            <h3>{project?.title ?? '学院项目'}</h3>
            <p>{project?.summary ?? '把本学院的章节合成一份能交付的分析。'}</p>
          </div>
          {project ? (
            <Link href={`/projects/${project.slug}/`} className="fd-button fd-button-primary">
              查看项目 <ArrowRight size={15} />
            </Link>
          ) : null}
        </section>
      </DocsBody>
    </DocsPage>
    </DocsPageFrame>
  );
}

