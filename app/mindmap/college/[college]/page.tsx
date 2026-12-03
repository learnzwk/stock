import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import { ArrowLeft, Network } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { MindMap } from '@/components/mindmap/MindMap';
import { allColleges, collegeHref, getCollege, getCollegeMeta } from '@/lib/curriculum';
import { collegeTree } from '@/lib/mindmap';

export const dynamicParams = false;

export function generateStaticParams() {
  return allColleges.map((college) => ({ college: college.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ college: string }> }): Promise<Metadata> {
  const { college } = await params;
  const data = getCollege(college);
  return { title: `${data?.title ?? '学院'}导图`, description: data ? getCollegeMeta(data.id).desc : undefined };
}

export default async function CollegeMindmapPage({ params }: { params: Promise<{ college: string }> }) {
  const { college } = await params;
  const data = getCollege(college);
  if (!data) return null;

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '思维导图', href: '/mindmap/' },
            { label: data.title },
          ]}
        />
        <span className="eyebrow">学院导图</span>
        <h1 className="display">{data.title}</h1>
        <p className="lead">{getCollegeMeta(data.id).desc}</p>
        <div className="row mt-3">
          <Link href="/mindmap/" className="btn small ghost"><ArrowLeft size={14} /> 总图</Link>
          <Link href={collegeHref(data)} className="btn small"><Network size={14} /> 学院页</Link>
        </div>
      </section>

      <section className="container section-block">
        <MindMap tree={collegeTree(data)} />
      </section>
    </>
  );
}
