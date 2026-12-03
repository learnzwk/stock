import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { ArrowRight, Network } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StageRail } from '@/components/curriculum/StageRail';
import { ChapterRow } from '@/components/curriculum/ChapterRow';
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

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '课程', href: '/learn/' }, { label: meta.short }]} />
        <span className="badge-stage" style={{ '--stage-color': meta.color } as CSSProperties}>
          {meta.short} · {meta.name}
        </span>
        <h1 className="display">{meta.name}</h1>
        <p className="lead">{meta.goal}</p>
        <div className="row mt-3">
          <span className="pill accent">{chapters.length} 章</span>
          <span className="pill">{stageSectionCount(no)} 节</span>
          <span className="pill">毕业能力：{meta.graduation}</span>
        </div>
        <div className="row mt-3">
          <Link href={`/mindmap/stage/s${no}/`} className="btn small">
            <Network size={15} /> 本阶导图
          </Link>
          <Link href="/learn/" className="btn small ghost">
            返回矩阵
          </Link>
        </div>
      </section>

      <div className="container">
        <StageRail />
      </div>

      <section className="section-block container">
        <div className="section-head">
          <div>
            <span className="eyebrow">章节</span>
            <h2>{chapters.length} 章 · 按学院分布</h2>
            <p>同一阶内，先看学院归属，再决定学习顺序。</p>
          </div>
        </div>
        <div className="chapter-list">
          {chapters.map((chapter) => (
            <ChapterRow key={chapter.code} chapter={chapter} note={chapter.collegeTitle} />
          ))}
        </div>
      </section>

      <section className="section-block container">
        <div className="glass" style={{ padding: 24 }}>
          <div className="spread">
            <div>
              <span className="eyebrow">下一阶段</span>
              <h3 style={{ margin: '8px 0' }}>
                {no < 6 ? `完成后进入 ${STAGES[no].short} ${STAGES[no].name}` : '完成后进入毕业项目与答辩'}
              </h3>
              <p className="muted" style={{ margin: 0 }}>
                {no < 6 ? STAGES[no].goal : '把前五阶的分析、系统与专题整合成一份可答辩的交易计划。'}
              </p>
            </div>
            <Link href={no < 6 ? `/stage/s${no + 1}/` : '/projects/six-stage-capstone/'} className="btn small primary">
              继续 <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
