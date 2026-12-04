'use client';

import { ArrowLeft, ArrowRight, Clock3, Network } from 'lucide-react';
import Link from '@/components/ui/Link';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionArc } from '@/components/curriculum/SectionArc';
import { SectionProgress } from '@/components/study/SectionProgress';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { chapterHref, sectionHref, stageLabel } from '@/lib/curriculum';
import type { Chapter, Section } from '@/lib/types';
import type { TocItem } from '@/lib/content';

type PagerItem = { chapter: Chapter; section: Section };

export interface LessonPageProps {
  chapter: Chapter;
  current: Section;
  html: string;
  toc: TocItem[];
  description?: string;
  concepts: { id: string; name: string }[];
  prev?: PagerItem;
  next?: PagerItem;
}

export function LessonPage({ chapter, current, html, toc, description, concepts, prev, next }: LessonPageProps) {
  const crumbs = [
    { label: '首页', href: '/' },
    { label: '课程', href: '/learn/' },
    { label: stageLabel(chapter.stage), href: `/stage/s${chapter.stage}/` },
    { label: chapter.title, href: chapterHref(chapter) },
    { label: current.roleLabel },
  ];

  return (
    <DocsPage
      full
      toc={[...toc.map((item) => ({ title: item.text, url: `#${item.id}`, depth: item.level })), { title: '本章十节目的与位置', url: '#section-arc', depth: 2 }]}
      breadcrumb={{ enabled: false }}
      footer={{ enabled: false }}
      tableOfContent={{ enabled: true }}
      tableOfContentPopover={{ enabled: true }}
      className="fd-lesson-page"
    >
      <div className="fd-lesson-crumbs">
        <Breadcrumbs items={crumbs} />
      </div>

      <div className="fd-lesson-kicker">
        {current.sectionId} / {current.roleLabel}
      </div>
      <DocsTitle>{current.title}</DocsTitle>
      <DocsDescription>{description || current.purpose}</DocsDescription>

      <div className="fd-lesson-toolbar not-prose">
        <div className="fd-lesson-meta">
          <span>{chapter.collegeTitle}</span>
          <span className="fd-meta-sep" />
          <span>
            <Clock3 size={14} /> 阅读 {current.minutes} 分钟
          </span>
          <span className="fd-meta-sep" />
          <span>
            本节 {current.order} / {chapter.sections.length}
          </span>
          <Link href={`/mindmap/chapter/${chapter.code}/`} className="fd-lesson-map-link">
            <Network size={14} /> 本章导图
          </Link>
        </div>
        <SectionProgress sectionId={current.sectionId} />
      </div>

      <DocsBody className="fd-docs-body">
        <div dangerouslySetInnerHTML={{ __html: html }} />

        <nav className="fd-pager not-prose" aria-label="相邻小节">
          {prev ? (
            <Link href={sectionHref(prev.chapter, prev.section)} className="fd-pager-link">
              <span className="fd-pager-label">上一节</span>
              <span className="fd-pager-title">
                <ArrowLeft size={16} /> {prev.section.roleLabel}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={sectionHref(next.chapter, next.section)} className="fd-pager-link fd-pager-next">
              <span className="fd-pager-label">下一节</span>
              <span className="fd-pager-title">
                {next.section.roleLabel} <ArrowRight size={16} />
              </span>
            </Link>
          ) : null}
        </nav>

        <section className="fd-lesson-context not-prose">
          <div className="fd-context-head">
            <div>
              <span className="fd-eyebrow">本章十节</span>
              <h2 id="section-arc">本章十节目的与位置</h2>
            </div>
            <Link href={chapterHref(chapter)} className="fd-context-link">
              本章目录
            </Link>
          </div>
          <SectionArc chapter={chapter} currentId={current.sectionId} />
          {concepts.length ? (
            <div className="fd-concept-strip">
              <span className="fd-concept-label">相关概念</span>
              {concepts.map((concept) => (
                <Link key={concept.id} href={`/glossary/concept/${concept.id}/`} className="fd-concept-link">
                  {concept.name}
                </Link>
              ))}
            </div>
          ) : null}
        </section>
      </DocsBody>
    </DocsPage>
  );
}
