import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import { ArrowLeft, Network } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { MindMap } from '@/components/mindmap/MindMap';
import { STAGES, getStage } from '@/lib/curriculum';
import { stageTree } from '@/lib/mindmap';

export const dynamicParams = false;

export function generateStaticParams() {
  return STAGES.map((stage) => ({ stage: `s${stage.no}` }));
}

export async function generateMetadata({ params }: { params: Promise<{ stage: string }> }): Promise<Metadata> {
  const { stage } = await params;
  const no = Number(stage.replace('s', ''));
  return { title: `S${no} 阶段导图`, description: getStage(no).goal };
}

export default async function StageMindmapPage({ params }: { params: Promise<{ stage: string }> }) {
  const { stage } = await params;
  const no = Number(stage.replace('s', ''));
  const meta = getStage(no);

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '思维导图', href: '/mindmap/' },
            { label: `S${no}` },
          ]}
        />
        <span className="eyebrow">阶段导图</span>
        <h1 className="display">{meta.short} {meta.name}</h1>
        <p className="lead">{meta.goal}</p>
        <div className="row mt-3">
          <Link href="/mindmap/" className="btn small ghost"><ArrowLeft size={14} /> 总图</Link>
          <Link href={`/stage/s${no}/`} className="btn small"><Network size={14} /> 阶段页</Link>
        </div>
      </section>

      <section className="container section-block">
        <MindMap tree={stageTree(meta)} />
      </section>
    </>
  );
}
