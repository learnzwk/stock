import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import { ArrowRight, GitBranch } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { concepts, conceptHref, getGlossaryCategory } from '@/lib/glossary';
import { chapterHref, getChapterByCode, getChapterConcepts, stageLabel } from '@/lib/curriculum';

const progressionLabels: Record<string, string> = {
  seed: '首次出现',
  formal: '正式定义',
  apply: '应用练习',
  integrate: '跨章整合',
};

const conceptById = new Map(concepts.map((concept) => [concept.id, concept]));

export const dynamicParams = false;

export function generateStaticParams() {
  return concepts.map((concept) => ({ id: concept.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const concept = concepts.find((item) => item.id === id);
  return { title: concept?.name ?? '概念', description: concept?.definition };
}

export default async function ConceptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const concept = concepts.find((item) => item.id === id);
  if (!concept) return null;
  const home = getChapterByCode(concept.homeChapter);
  const category = getGlossaryCategory(concept.category);
  const siblings = (getChapterConcepts(concept.homeChapter) ?? []).filter((item) => item.id !== concept.id);

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '术语库', href: '/glossary/' },
            { label: category?.name ?? '概念', href: `/glossary/${concept.category}/` },
            { label: concept.name },
          ]}
        />
        <div className="row">
          <span className="pill accent">{concept.status === 'anchor' ? '核心概念' : '延伸概念'}</span>
          <span className="pill">{concept.homeChapter}</span>
          {home ? <span className="pill">{stageLabel(home.stage)}</span> : null}
        </div>
        <h1 className="display">{concept.name}</h1>
        <p className="lead">{concept.definition}</p>
      </section>

      <section className="container">
        <div className="lesson-layout">
          <div className="stack">
            <div className="glass lesson-main">
              <span className="eyebrow">定义</span>
              <h2 style={{ margin: '10px 0' }}>定义</h2>
              <p className="prose">{concept.definition}</p>

              <h2>出现轨迹</h2>
              <div className="stack" style={{ gap: 6 }}>
                {Object.entries(concept.progression).map(([key, value]) => {
                  const chapter = getChapterByCode(value.chapter);
                  const section = chapter?.sections.find((item) => item.slug === value.section);
                  return (
                    <div className="chapter-row" key={key} style={{ gridTemplateColumns: '80px 1fr auto' }}>
                      <span className="pill">{progressionLabels[key] ?? key}</span>
                      <span>
                        <strong>{chapter?.title ?? value.chapter}</strong>
                        <span className="sub"> · {section?.roleLabel ?? value.section}</span>
                      </span>
                      {chapter && section ? (
                        <Link href={chapterHref(chapter).replace(/\/$/, `/${section.slug}/`)} className="arrow">
                          →
                        </Link>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              <h2>前置概念</h2>
              {concept.prerequisites.length ? (
                <div className="row">
                  {concept.prerequisites.map((item) => (
                    <span className="pill" key={item}>{conceptById.get(item)?.name ?? item}</span>
                  ))}
                </div>
              ) : (
                <p className="muted">无前置；它是本章的起点概念。</p>
              )}

              {concept.notes ? (
                <>
                  <h2>学习提示</h2>
                  <p className="prose">{concept.notes}</p>
                </>
              ) : null}

              {home ? (
                <div className="row mt-2">
                  <Link href={chapterHref(home)} className="btn small primary">
                    回到 {home.title} <ArrowRight size={14} />
                  </Link>
                </div>
              ) : null}
            </div>
          </div>

          <aside className="lesson-aside">
            <div className="glass aside-card">
              <h3>同章概念</h3>
              <div className="aside-list">
                {siblings.map((item) => (
                  <Link key={item.id} href={conceptHref(item)} className="aside-link">
                    <span>{item.name}</span>
                    <span className="faint">{item.status === 'anchor' ? '核心' : '延伸'}</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="glass aside-card">
              <h3>概念卡</h3>
              <div className="stack" style={{ gap: 6 }}>
                <div className="spread"><span className="muted">分类</span><span>{category?.name ?? concept.category}</span></div>
                <div className="spread"><span className="muted">状态</span><span>{concept.status === 'anchor' ? '核心' : '延伸'}</span></div>
                <div className="spread"><span className="muted">归属章</span><span>{home?.title ?? concept.homeChapter}</span></div>
                {concept.assessment.length ? (
                  <div className="spread">
                    <span className="muted">关联题目</span>
                    <Link href={`/study/?chapter=${concept.homeChapter}#exam`} className="fd-text-link">
                      {concept.assessment.length} 道 <ArrowRight size={12} />
                    </Link>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="glass aside-card">
              <h3>层级</h3>
              <p className="muted" style={{ margin: 0, fontSize: 12 }}>
                <GitBranch size={13} /> 阶 → 学院 → 章 → 节。每个概念有一个主场章节，也可以在后续章节再次出现。
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
