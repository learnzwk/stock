import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import { ArrowLeft, Network } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { MindMap } from '@/components/mindmap/MindMap';
import { allChapters, chapterHref, getChapterByCode, stageLabel } from '@/lib/curriculum';
import { chapterTree } from '@/lib/mindmap';

export const dynamicParams = false;

export function generateStaticParams() {
  return allChapters.map((chapter) => ({ chapter: chapter.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ chapter: string }> }): Promise<Metadata> {
  const { chapter } = await params;
  const data = getChapterByCode(chapter);
  return { title: `${data?.title ?? '章'}导图`, description: data ? `${data.sectionCount} 节，按固定顺序排列` : undefined };
}

export default async function ChapterMindmapPage({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  const data = getChapterByCode(chapter);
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
        <span className="eyebrow">章节导图</span>
        <h1 className="display">{data.title}</h1>
        <p className="lead">
          {stageLabel(data.stage)} · {data.collegeTitle} · {data.sectionCount} 节。节点按章节顺序排列。
        </p>
        <div className="row mt-3">
          <Link href="/mindmap/" className="btn small ghost"><ArrowLeft size={14} /> 总图</Link>
          <Link href={chapterHref(data)} className="btn small"><Network size={14} /> 章页</Link>
        </div>
      </section>

      <section className="container section-block">
        <MindMap tree={chapterTree(data)} />
      </section>
    </>
  );
}
