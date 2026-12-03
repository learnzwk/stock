import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { legacyTerms, termHref } from '@/lib/glossary';
import { getChapterByCode, chapterHref } from '@/lib/curriculum';

export const dynamicParams = false;

export function generateStaticParams() {
  return legacyTerms.map((term) => ({ id: String(term.i) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const term = legacyTerms.find((item) => item.i === Number(id));
  return { title: term?.t ?? '术语', description: term?.d };
}

export default async function TermPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const term = legacyTerms.find((item) => item.i === Number(id));
  if (!term) return null;
  const related = legacyTerms.filter((item) => item.cat === term.cat && item.i !== term.i).slice(0, 6);
  const chapterCode =
    {
      derivatives: 'C7.4',
      macro: 'C8.1',
      psych: 'C9.8',
      system: 'C9.1',
      capital: 'C6.1',
      fundamental: 'C4.1',
      technical: 'C5.2',
      rules: 'C1.1',
      general: 'C1.1',
    }[term.cat] ?? 'C1.1';
  const chapter = getChapterByCode(chapterCode);

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '术语库', href: '/glossary/' },
            { label: term.catName, href: `/glossary/${term.cat}/` },
            { label: term.t },
          ]}
        />
        <div className="row">
          <span className="pill accent">{term.catName}</span>
          <span className="pill">#{term.i}</span>
          {term.core ? <span className="pill">核心</span> : null}
        </div>
        <h1 className="display">{term.t}</h1>
        <p className="lead">{term.d}</p>
      </section>

      <section className="container">
        <div className="lesson-layout">
          <div className="stack">
            <div className="glass lesson-main">
              <span className="eyebrow">定义</span>
              <h2 style={{ margin: '10px 0' }}>定义</h2>
              <p className="prose">{term.d}</p>
              <h2>常见误读</h2>
              <p className="prose" style={{ color: 'var(--warn)' }}>{term.w}</p>
              <h2>用法</h2>
              <p className="prose">
                先把定义放回一个具体场景：它解决什么问题、在哪个环节出现、看到什么信号时使用。能用自己的话说出它什么时候有用，才算真的学会。
              </p>
              <div className="row mt-2">
                <Link href="/glossary/" className="btn small ghost">
                  <ArrowLeft size={14} /> 术语库
                </Link>
                {chapter ? (
                  <Link href={chapterHref(chapter)} className="btn small">
                    <BookOpen size={14} /> 从课程中学
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
          <aside className="lesson-aside">
            <div className="glass aside-card">
              <h3>同分类术语</h3>
              <div className="aside-list">
                {related.map((item) => (
                  <Link key={item.i} href={termHref(item)} className="aside-link">
                    <span>{item.t}</span>
                    <span className="faint">→</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="glass aside-card">
              <h3>来源</h3>
              <p className="muted" style={{ margin: 0, fontSize: 12 }}>
                股票六阶术语库 · {term.catName} · {term.core ? '核心术语' : '术语'}
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
