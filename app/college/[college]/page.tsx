import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { ArrowRight, Network } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ChapterRow } from '@/components/curriculum/ChapterRow';
import { allColleges, collegeHref, getCollege, getCollegeChapters, getCollegeMeta, STAGES } from '@/lib/curriculum';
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
  const project = getProjectByCollege(data.id);

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '课程', href: '/learn/' }, { label: data.title }]} />
        <span className="eyebrow">学院 {data.no}</span>
        <h1 className="display">{data.title}</h1>
        <p className="lead">{meta.desc}</p>
        <div className="row mt-3">
          <span className="pill accent">{data.chapterCount} 章</span>
          <span className="pill">{data.sectionCount} 节</span>
          {data.stageCounts.map((count, index) =>
            count > 0 ? (
              <span className="pill" key={index}>
                S{index + 1} · {count} 章
              </span>
            ) : null,
          )}
        </div>
        <div className="row mt-3">
          <Link href={`/mindmap/college/${data.id}/`} className="btn small">
            <Network size={15} /> 学院导图
          </Link>
        </div>
      </section>

      <section className="section-block container">
        <div className="stack" style={{ gap: 20 }}>
          {STAGES.map((stage) => {
            const stageChapters = chapters.filter((chapter) => chapter.stage === stage.no);
            if (!stageChapters.length) return null;
            return (
              <div className="glass" style={{ padding: 22 }} key={stage.no}>
                <div className="spread" style={{ marginBottom: 12 }}>
                  <div className="row">
                    <span className="badge-stage" style={{ '--stage-color': stage.color } as CSSProperties}>
                      {stage.short}
                    </span>
                    <h3 style={{ margin: 0 }}>{stage.name}</h3>
                    <span className="pill">{stageChapters.length} 章</span>
                  </div>
                  <Link href={`/stage/s${stage.no}/`} className="btn small ghost">
                    本阶全部 <ArrowRight size={14} />
                  </Link>
                </div>
                <div className="chapter-list">
                  {stageChapters.map((chapter) => (
                    <ChapterRow key={chapter.code} chapter={chapter} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section-block container">
        <div className="glass" style={{ padding: 24 }}>
          <div className="spread" style={{ alignItems: 'flex-start' }}>
            <div>
              <span className="eyebrow">学院项目</span>
              <h3 style={{ margin: '8px 0' }}>{project?.title ?? '学院项目'}</h3>
              <p className="muted" style={{ margin: 0, maxWidth: '70ch' }}>
                {project?.summary ?? '把本学院的章节合成一份能交付的分析。'}
              </p>
            </div>
            {project ? (
              <Link href={`/projects/${project.slug}/`} className="btn small primary">
                查看项目 <ArrowRight size={14} />
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
