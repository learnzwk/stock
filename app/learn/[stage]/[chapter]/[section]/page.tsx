import Link from 'next/link';
import type { Metadata } from 'next';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { ArrowLeft, ArrowRight, Clock3, Layers3, Network } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionArc } from '@/components/curriculum/SectionArc';
import { SectionProgress } from '@/components/study/SectionProgress';
import { mdxComponents } from '@/components/mdx/MdxComponents';
import { getSectionContent } from '@/lib/content';
import {
  allChapters,
  getChapterByRoute,
  getChapterConcepts,
  getPrevNext,
  sectionHref,
  stageLabel,
} from '@/lib/curriculum';

export const dynamicParams = false;

export function generateStaticParams() {
  return allChapters.flatMap((chapter) =>
    chapter.sections.map((section) => ({
      stage: `s${chapter.stage}`,
      chapter: chapter.slug,
      section: section.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ stage: string; chapter: string; section: string }>;
}): Promise<Metadata> {
  const { stage, chapter, section } = await params;
  const data = getChapterByRoute(stage, chapter);
  const current = data?.sections.find((item) => item.slug === section);
  return {
    title: current?.title ?? '小节',
    description: current?.purpose,
  };
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ stage: string; chapter: string; section: string }>;
}) {
  const { stage, chapter, section } = await params;
  const data = getChapterByRoute(stage, chapter);
  const current = data?.sections.find((item) => item.slug === section);
  if (!data || !current) return null;
  const content = getSectionContent(data.code, current.slug);
  if (!content) return null;
  const body = content.content.replace(/^# .+\n+/, '');
  const concepts = getChapterConcepts(data.code);
  const nav = getPrevNext(data, current);

  return (
    <>
      <section className="container" style={{ paddingTop: 28 }}>
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '课程', href: '/learn/' },
            { label: stageLabel(data.stage), href: `/stage/${stage}/` },
            { label: data.title, href: `/learn/${stage}/${data.slug}/` },
            { label: current.roleLabel },
          ]}
        />
      </section>

      <section className="container" style={{ paddingTop: 16 }}>
        <div className="lesson-head">
          <div>
            <div className="row" style={{ gap: 6 }}>
              <span className="pill accent">{current.sectionId}</span>
              <span className="pill">{current.roleLabel}</span>
              <span className="pill"><Clock3 size={13} /> {current.minutes} 分钟</span>
            </div>
            <h1 className="lesson-title">{current.title}</h1>
            <p className="muted" style={{ margin: 0, maxWidth: '68ch' }}>
              {current.purpose}
            </p>
            <div className="lesson-meta">
              <span className="pill">C{data.collegeNo}.{data.no}</span>
              <span className="pill">{data.collegeTitle}</span>
              <Link href={`/mindmap/chapter/${data.code}/`} className="pill accent">
                <Network size={13} /> 本章导图
              </Link>
            </div>
          </div>
          <SectionProgress sectionId={current.sectionId} />
        </div>
      </section>

      <section className="container">
        <div className="lesson-layout">
          <div>
            <article className="glass lesson-main">
              <div className="prose">
                <MDXRemote source={body} components={mdxComponents} />
              </div>
            </article>

            <div className="row mt-3" style={{ justifyContent: 'space-between' }}>
              {nav.prev ? (
                <Link href={sectionHref(nav.prev.chapter, nav.prev.section)} className="btn small">
                  <ArrowLeft size={14} /> {nav.prev.section.roleLabel}
                </Link>
              ) : (
                <span />
              )}
              {nav.next ? (
                <Link href={sectionHref(nav.next.chapter, nav.next.section)} className="btn small primary">
                  {nav.next.section.roleLabel} <ArrowRight size={14} />
                </Link>
              ) : null}
            </div>
          </div>

          <aside className="lesson-aside">
            <div className="glass aside-card aside-sections">
              <h3>本章 10 节</h3>
              <div className="aside-list">
                {data.sections.map((item) => (
                  <Link
                    key={item.sectionId}
                    href={sectionHref(data, item)}
                    className="aside-link"
                    style={item.sectionId === current.sectionId ? { background: 'rgba(94,234,212,0.09)', color: 'var(--accent)' } : undefined}
                  >
                    <span>
                      {String(item.order).padStart(2, '0')} · {item.roleLabel}
                    </span>
                    <span className="faint">{item.minutes} 分</span>
                  </Link>
                ))}
              </div>
            </div>

            {concepts.length ? (
              <div className="glass aside-card">
                <h3>本章概念</h3>
                <div className="aside-list">
                  {concepts.map((concept) => (
                    <Link key={concept.id} href={`/glossary/concept/${concept.id}/`} className="aside-link">
                      <span>{concept.name}</span>
                      <span className="faint">{concept.status === 'anchor' ? '核心' : '延伸'}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="glass aside-card">
              <h3>章节位置</h3>
              <div className="aside-list">
                <Link href={`/learn/${stage}/${data.slug}/`} className="aside-link">
                  <span>← 返回本章</span>
                  <Layers3 size={14} />
                </Link>
                <Link href={`/stage/${stage}/`} className="aside-link">
                  <span>← {stageLabel(data.stage)}</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="container section-block">
        <div className="glass" style={{ padding: 24 }}>
          <div className="spread" style={{ marginBottom: 12 }}>
            <div>
              <span className="eyebrow">本章十节</span>
              <h2 style={{ margin: '8px 0', fontSize: 22 }}>本章 10 节</h2>
            </div>
            <Link href={`/learn/${stage}/${data.slug}/`} className="btn small">
              本章目录
            </Link>
          </div>
          <SectionArc chapter={data} currentId={current.sectionId} />
        </div>
      </section>
    </>
  );
}
