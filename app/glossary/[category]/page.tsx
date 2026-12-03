import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import {
  conceptsByCategory,
  getGlossaryCategory,
  glossaryCategories,
  termHref,
  termsByCategory,
  conceptHref,
} from '@/lib/glossary';

export const dynamicParams = false;

export function generateStaticParams() {
  return glossaryCategories.map((category) => ({ category: category.key }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const data = getGlossaryCategory(category);
  return { title: data?.name ?? '术语分类', description: data?.desc };
}

export default async function GlossaryCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const data = getGlossaryCategory(category);
  if (!data) return null;
  const terms = termsByCategory(category);
  const conceptList = conceptsByCategory(category);

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '术语库', href: '/glossary/' },
            { label: data.name },
          ]}
        />
        <span className="eyebrow">术语分类</span>
        <h1 className="display">{data.name}</h1>
        <p className="lead">{data.desc}</p>
        <div className="row mt-3">
          <span className="pill accent">{terms.length} 术语</span>
          <span className="pill">{conceptList.length} 概念</span>
          <Link href="/glossary/" className="btn small ghost">
            返回术语库
          </Link>
        </div>
      </section>

      {conceptList.length ? (
        <section className="section-block container">
          <div className="section-head">
            <div>
              <span className="eyebrow">概念</span>
              <h2>概念</h2>
              <p>有定义、有章节轨迹的概念；点进去可以看到它在哪一章出现。</p>
            </div>
          </div>
          <div className="glossary-grid">
            {conceptList.map((concept) => (
              <Link key={concept.id} href={conceptHref(concept)} className="term-card">
                <h3>{concept.name}</h3>
                <p>{concept.definition}</p>
                <div className="row mt-1">
                  <span className="pill">{concept.homeChapter}</span>
                  <span className="pill">{concept.status === 'anchor' ? '核心' : '延伸'}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {terms.length ? (
        <section className="section-block container">
          <div className="section-head">
            <div>
              <span className="eyebrow">术语</span>
              <h2>术语卡</h2>
              <p>定义和常见误读都放在一张卡里，方便快速查。</p>
            </div>
          </div>
          <div className="glossary-grid">
            {terms.map((term) => (
              <Link key={term.i} href={termHref(term)} className="term-card">
                <h3>{term.t}</h3>
                <p>{term.d}</p>
                <div className="warn">误读：{term.w}</div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
