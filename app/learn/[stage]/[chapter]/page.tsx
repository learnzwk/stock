import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { ArrowRight, Clock3, Network, Target } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionArc } from '@/components/curriculum/SectionArc';
import {
  allChapters,
  chapterHref,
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

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '课程', href: '/learn/' },
            { label: stageLabel(data.stage), href: `/stage/${stage}/` },
            { label: data.title },
          ]}
        />
        <div className="row">
          <span className="pill accent">C{data.collegeNo}.{data.no}</span>
          <span className="pill">{data.stage === 1 ? '基础' : data.stage === 2 ? '进阶' : data.stage < 6 ? '系统' : '整合'}</span>
          <span className="pill">{data.collegeTitle}</span>
        </div>
        <h1 className="display">{data.title}</h1>
        <p className="lead">
          本章固定 10 节：先暴露问题，再给定义、机制、公式，然后算账、练习、看案例、做决策、交证据。
        </p>
        <div className="row mt-3">
          <span className="pill"><Clock3 size={13} /> {data.minutes} 分钟</span>
          <span className="pill"><Target size={13} /> {data.sectionCount} 节</span>
          <Link href={`/mindmap/chapter/${data.code}/`} className="btn small">
            <Network size={15} /> 本章导图
          </Link>
        </div>
      </section>

      <section className="container">
        <div className="glass" style={{ padding: 24, marginBottom: 20 }}>
          <div className="spread" style={{ marginBottom: 12 }}>
            <div>
              <span className="eyebrow">本章十节</span>
              <h2 style={{ margin: '8px 0', fontSize: 22 }}>本章 10 节</h2>
            </div>
            <Link href={sectionHref(data, data.sections[0])} className="btn small primary">
              从第 1 节开始 <ArrowRight size={14} />
            </Link>
          </div>
          <SectionArc chapter={data} />
        </div>

        <div className="lesson-layout">
          <div className="glass lesson-main">
            <span className="eyebrow">本章导读</span>
            <h2 style={{ margin: '10px 0' }}>这一章要解决什么</h2>
            <div className="prose">
              <p>
                本章在 <strong>{stageLabel(data.stage)}</strong>，属于 {data.collegeTitle}。第一次接触这个主题，建议从第 1 节顺着走；
                如果已经熟悉，可以直接看公式、案例和证据。
              </p>
              <p>
                每节末尾有检查，章末有测验。案例和证据放在最后三节，别跳过。
              </p>
              <h3>核心概念</h3>
              <div className="row">
                {concepts.length ? (
                  concepts.map((concept) => (
                    <Link key={concept.id} href={`/glossary/concept/${concept.id}/`} className="pill accent">
                      {concept.name}
                    </Link>
                  ))
                ) : (
                  <Link href="/glossary/" className="pill accent">
                    在术语库查看本章概念
                  </Link>
                )}
              </div>
              <h3>学习建议</h3>
              <ul>
                <li>先做前测，不要先看答案；把不会的题记下来。</li>
                <li>概念与机制连起来读，别只背定义。</li>
                <li>公式节必须动手算一遍，哪怕用简化数字。</li>
                <li>案例节要写反例；证据节要能复现。</li>
              </ul>
            </div>
          </div>

          <aside className="lesson-aside">
            <div className="glass aside-card">
              <h3>本章信息</h3>
              <div className="stack" style={{ gap: 8 }}>
                <div className="spread"><span className="muted">章节</span><span className="mono">C{data.collegeNo}.{data.no}</span></div>
                <div className="spread"><span className="muted">阶段</span><span>{stageLabel(data.stage)}</span></div>
                <div className="spread"><span className="muted">学院</span><span>{data.collegeTitle}</span></div>
                <div className="spread"><span className="muted">节数</span><span>{data.sectionCount}</span></div>
                <div className="spread"><span className="muted">时长</span><span>{data.minutes} 分钟</span></div>
              </div>
            </div>
            <div className="glass aside-card">
              <h3>快速跳转</h3>
              <div className="aside-list">
                {data.sections.slice(0, 5).map((section) => (
                  <Link key={section.sectionId} href={sectionHref(data, section)} className="aside-link">
                    <span>{section.roleLabel}</span>
                    <span className="faint">{section.minutes} 分</span>
                  </Link>
                ))}
                <Link href={sectionHref(data, data.sections[0])} className="aside-link">
                  <span>全部 10 节</span>
                  <span className="faint">→</span>
                </Link>
              </div>
            </div>
            <div className="glass aside-card">
              <h3>阶段位置</h3>
              <div className="stack" style={{ gap: 6 }}>
                {data.stage > 1 ? (
                  <Link href={`/stage/s${data.stage - 1}/`} className="aside-link">
                    <span>← {stageLabel(data.stage - 1)}</span>
                  </Link>
                ) : null}
                <Link href={`/stage/s${Math.min(6, data.stage + 1)}/`} className="aside-link">
                  <span>{stageLabel(Math.min(6, data.stage + 1))} →</span>
                </Link>
                <Link href={chapterHref(data)} className="aside-link">
                  <span>本章永久链接</span>
                  <span className="faint">↗</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {lab || chapterCases.length ? (
          <div className="practice-strip">
            {lab ? (
              <Link href={labHref(data.code)} className="glass practice-strip-card">
                <span className="eyebrow">本章实验室</span>
                <h3>{lab.title}</h3>
                <p className="muted">{lab.minutes} 分钟 · {lab.deliverable}</p>
                <span className="btn small">进入实验室 →</span>
              </Link>
            ) : null}
            {chapterCases.length ? (
              <Link href={`/cases/${data.code}/`} className="glass practice-strip-card">
                <span className="eyebrow">本章案例</span>
                <h3>{chapterCases.length} 个案例：正例、反例与失败链条</h3>
                <p className="muted">先写判断，再看复盘；别只挑正例。</p>
                <span className="btn small">进入案例库 →</span>
              </Link>
            ) : null}
          </div>
        ) : null}
      </section>
    </>
  );
}
