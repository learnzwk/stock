import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Clock3, Network } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { LessonToc } from '@/components/curriculum/LessonToc';
import { SectionArc } from '@/components/curriculum/SectionArc';
import { SectionProgress } from '@/components/study/SectionProgress';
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
  const content = await getSectionContent(data.code, current.slug);
  if (!content) return null;
  const concepts = getChapterConcepts(data.code);
  const nav = getPrevNext(data, current);

  return (
    <section className="container lesson-page">
      <Breadcrumbs
        items={[
          { label: '首页', href: '/' },
          { label: '课程', href: '/learn/' },
          { label: stageLabel(data.stage), href: `/stage/${stage}/` },
          { label: data.title, href: `/learn/${stage}/${data.slug}/` },
          { label: current.roleLabel },
        ]}
      />

      <div className="lesson-shell">
        <aside className="lesson-rail">
          <div className="rail-label">本章 · {data.sections.length} 节</div>
          <div className="rail-chapter">{data.title}</div>
          <div className="rail-sub">
            C{data.collegeNo}.{data.no} · {data.minutes} 分钟
          </div>
          <div className="rail-list">
            {data.sections.map((item) => (
              <Link
                key={item.sectionId}
                href={sectionHref(data, item)}
                className={`rail-item${item.sectionId === current.sectionId ? ' current' : ''}`}
              >
                <span className="rail-no">{String(item.order).padStart(2, '0')}</span>
                <span className="rail-name">{item.roleLabel}</span>
                <span className="rail-min">{item.minutes}</span>
              </Link>
            ))}
          </div>
          <Link href={`/learn/${stage}/${data.slug}/`} className="rail-back">
            返回本章
          </Link>
        </aside>

        <div className="lesson-content">
          <header className="lesson-head">
            <div className="lesson-kicker">
              <span className="kicker-dot" />
              <span>
                {current.sectionId} / {current.roleLabel}
              </span>
            </div>
            <h1 className="lesson-title">{current.title}</h1>
            <p className="lesson-deck">{current.purpose}</p>
            <div className="lesson-toolbar">
              <div className="lesson-meta">
                <span>{data.collegeTitle}</span>
                <span className="meta-sep" />
                <span>
                  <Clock3 size={13} /> 阅读 {current.minutes} 分钟
                </span>
                <span className="meta-sep" />
                <span>
                  本节 {current.order} / {data.sections.length}
                </span>
                <Link href={`/mindmap/chapter/${data.code}/`} className="lesson-context-link">
                  <Network size={13} /> 本章导图
                </Link>
              </div>
              <div className="lesson-progress">
                <SectionProgress sectionId={current.sectionId} />
              </div>
            </div>
          </header>

          <LessonToc items={content.toc} mode="mobile" />

          <article className="lesson-article">
            <div className="prose" dangerouslySetInnerHTML={{ __html: content.html }} />
          </article>

          <nav className="lesson-pager" aria-label="相邻小节">
            {nav.prev ? (
              <Link href={sectionHref(nav.prev.chapter, nav.prev.section)} className="pager-link">
                <span className="pager-label">上一节</span>
                <span className="pager-title">
                  <ArrowLeft size={15} /> {nav.prev.section.roleLabel}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {nav.next ? (
              <Link href={sectionHref(nav.next.chapter, nav.next.section)} className="pager-link pager-next">
                <span className="pager-label">下一节</span>
                <span className="pager-title">
                  {nav.next.section.roleLabel} <ArrowRight size={15} />
                </span>
              </Link>
            ) : null}
          </nav>

          <section className="lesson-context">
            <div className="context-head">
              <div>
                <span className="eyebrow">本章十节</span>
                <h2>把这一节放回本章</h2>
              </div>
              <Link href={`/learn/${stage}/${data.slug}/`} className="context-link">
                本章目录
              </Link>
            </div>
            <SectionArc chapter={data} currentId={current.sectionId} />
            {concepts.length ? (
              <div className="concept-strip">
                <span className="concept-label">相关概念</span>
                {concepts.map((concept) => (
                  <Link key={concept.id} href={`/glossary/concept/${concept.id}/`} className="concept-link">
                    {concept.name}
                  </Link>
                ))}
              </div>
            ) : null}
          </section>
        </div>

        <LessonToc items={content.toc} />
      </div>
    </section>
  );
}
