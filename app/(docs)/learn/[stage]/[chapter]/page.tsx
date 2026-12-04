import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import { ArrowRight, Clock3, Network, Target } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionArc } from '@/components/curriculum/SectionArc';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { DocsPageFrame } from '@/components/docs/DocsPageFrame';
import {
  allChapters,
  chapterHref,
  chapterHasFormula,
  getChapterByRoute,
  getChapterConcepts,
  sectionHref,
  stageLabel,
} from '@/lib/curriculum';
import { getCasesByChapter, getLabByChapter, labHref } from '@/lib/practice';

export const dynamicParams = false;

export function generateStaticParams() {
  return allChapters.map((chapter) => ({ stage: `s${chapter.stage}`, chapter: chapter.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ stage: string; chapter: string }>;
}): Promise<Metadata> {
  const { stage, chapter } = await params;
  const data = getChapterByRoute(stage, chapter);
  return {
    title: data?.title ?? '章节',
    description: data ? `第 ${data.code} 章，${data.sectionCount} 节，约 ${data.minutes} 分钟。` : undefined,
  };
}

export default async function ChapterPage({ params }: { params: Promise<{ stage: string; chapter: string }> }) {
  const { stage, chapter } = await params;
  const data = getChapterByRoute(stage, chapter);
  if (!data) return null;
  const concepts = getChapterConcepts(data.code);
  const lab = getLabByChapter(data.code);
  const chapterCases = getCasesByChapter(data.code);
  const hasFormula = chapterHasFormula(data.code);
  const eventChapter = chapterCases.some((item) => item.track === '公开事件');

  return (
    <DocsPageFrame chapter={data}>
    <DocsPage
      toc={[]}
      breadcrumb={{ enabled: false }}
      footer={{ enabled: false }}
      tableOfContent={{ enabled: false }}
      tableOfContentPopover={{ enabled: false }}
      className="fd-chapter-page"
    >
      <div className="fd-lesson-crumbs">
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '课程', href: '/learn/' },
            { label: stageLabel(data.stage), href: `/stage/${stage}/` },
            { label: data.title },
          ]}
        />
      </div>

      <div className="fd-pill-row">
        <span className="fd-pill fd-pill-accent">C{data.collegeNo}.{data.no}</span>
        <span className="fd-pill">{data.stage === 1 ? '基础' : data.stage === 2 ? '进阶' : data.stage < 6 ? '系统' : '整合'}</span>
        <span className="fd-pill">{data.collegeTitle}</span>
      </div>
      <DocsTitle>{data.title}</DocsTitle>
      <DocsDescription>
        本章固定 10 节：先暴露问题，再给定义、机制{hasFormula ? '、公式' : ''}，然后算账、练习、看案例、做决策、交证据。
      </DocsDescription>

      <div className="fd-chapter-meta not-prose">
        <span><Clock3 size={15} /> {data.minutes} 分钟</span>
        <span><Target size={15} /> {data.sectionCount} 节</span>
        <Link href={`/mindmap/chapter/${data.code}/`} className="fd-inline-link">
          <Network size={15} /> 本章导图
        </Link>
      </div>

      <DocsBody>
        <section className="fd-chapter-sections not-prose">
          <div className="fd-section-head">
            <div>
              <span className="fd-eyebrow">本章十节</span>
              <h2>本章 10 节</h2>
            </div>
            <Link href={sectionHref(data, data.sections[0])} className="fd-button fd-button-primary">
              从第 1 节开始 <ArrowRight size={15} />
            </Link>
          </div>
          <SectionArc chapter={data} />
        </section>

        <section className="fd-chapter-guide">
          <span className="fd-eyebrow">本章导读</span>
          <h2>这一章要解决什么</h2>
          <p>
            本章在 <strong>{stageLabel(data.stage)}</strong>，属于 {data.collegeTitle}。第一次接触这个主题，建议从第 1 节顺着走；
            如果已经熟悉，可以直接看{hasFormula ? '公式、案例和证据' : '案例和证据'}。
          </p>
          <div className="row" style={{ alignItems: 'center', gap: 12 }}>
            <p style={{ margin: 0 }}>
              {data.assessments.chapterTest > 0 ? `章末题库有 ${data.assessments.chapterTest} 道题；节级检查尚未上线。` : '章末题库暂无本章题目；先完成节内练习。'}
            </p>
            {data.assessments.chapterTest > 0 ? (
              <Link href={`/study/?chapter=${data.code}#exam`} className="fd-text-link">
                开始本章测验 <ArrowRight size={13} />
              </Link>
            ) : null}
          </div>

          <h3>核心概念</h3>
          <div className="fd-concept-strip not-prose">
            <span className="fd-concept-label">{concepts.length ? '本章概念' : '术语库'}</span>
            {concepts.length ? (
              concepts.map((concept) => (
                <Link key={concept.id} href={`/glossary/concept/${concept.id}/`} className="fd-concept-link">
                  {concept.name}
                </Link>
              ))
            ) : (
              <Link href="/glossary/" className="fd-concept-link">
                在术语库查看本章概念
              </Link>
            )}
          </div>

          <h3>学习建议</h3>
          <ul>
            <li>先做前测，不要先看答案；把不会的题记下来。</li>
            <li>概念与机制连起来读，别只背定义。</li>
            {hasFormula ? <li>公式节必须动手算一遍，哪怕用简化数字。</li> : <li>这一章没有强行套公式；把口径、变量和反例写清楚。</li>}
            <li>案例节要写反例；证据节要能复现。</li>
          </ul>
        </section>

        {lab || chapterCases.length ? (
          <div className="fd-practice-strip not-prose">
            {lab ? (
              <Link href={labHref(data.code)} className="fd-practice-card">
                <span className="fd-eyebrow">本章实验室</span>
                <h3>{lab.title}</h3>
                <p>{lab.minutes} 分钟 · {lab.deliverable}</p>
                <span className="fd-text-link">进入实验室 →</span>
              </Link>
            ) : null}
            {chapterCases.length ? (
              <Link href={`/cases/${data.code}/`} className="fd-practice-card">
                <span className="fd-eyebrow">本章案例</span>
                <h3>{chapterCases.length} 个{eventChapter ? '公开事件' : '案例：正例、反例与失败链条'}</h3>
                <p>{eventChapter ? '先写判断，再看公开记录；区分事实、推断与事后解释。' : '先写判断，再看复盘；别只挑正例。'}</p>
                <span className="fd-text-link">进入案例库 →</span>
              </Link>
            ) : null}
          </div>
        ) : null}
      </DocsBody>
    </DocsPage>
    </DocsPageFrame>
  );
}
