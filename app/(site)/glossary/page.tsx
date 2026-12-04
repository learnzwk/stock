import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { ArrowUpRight, BookMarked, Search } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import {
  concepts,
  coreTermCount,
  glossaryCategories,
  glossaryCount,
  legacyGlossaryMeta,
  legacyTerms,
  termCount,
  termHref,
} from '@/lib/glossary';

export const metadata: Metadata = {
  title: '术语库',
  description: `${termCount} 张术语卡与 ${concepts.length} 个概念，按课程学院整理。`,
};

const coreTerms = legacyGlossaryMeta.core
  .map((item) => legacyTerms.find((term) => term.i === item.i))
  .filter((term): term is (typeof legacyTerms)[number] => Boolean(term))
  .slice(0, 12);

export default function GlossaryPage() {
  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '术语库' }]} />
        <span className="eyebrow">术语库</span>
        <h1 className="display">遇到不熟的词，先来这里</h1>
        <p className="lead">
          {termCount} 张术语卡和 {concepts.length} 个概念，一共 {glossaryCount} 条。术语按课程学院归类，概念保留主场章节与跨章轨迹。
        </p>
        <div className="row mt-3">
          <span className="pill accent">{glossaryCount} 条</span>
          <span className="pill">{glossaryCategories.length} 类</span>
          <span className="pill">{coreTermCount} 个核心术语</span>
          <Link href="/search/" className="btn small">
            <Search size={14} /> 搜索全站
          </Link>
        </div>
      </section>

      <section className="section-block container">
        <div className="section-head">
          <div>
            <span className="eyebrow">按主题</span>
            <h2>按主题找</h2>
            <p>{glossaryCategories.length} 个分类，对应课程里的 10 个学院；每个分类都给出术语与概念。</p>
          </div>
        </div>
        <div className="card-grid">
          {glossaryCategories.map((category) => (
            <Link
              key={category.key}
              href={`/glossary/${category.key}/`}
              className="college-card"
              style={{ '--card-glow': `${category.color}22` } as CSSProperties}
            >
              <div className="topline">
                <span className="pill" style={{ color: category.color, borderColor: `${category.color}33` }}>
                  {category.count + category.conceptCount} 条
                </span>
                <ArrowUpRight size={16} className="arrow" />
              </div>
              <h3>{category.name}</h3>
              <p>{category.desc}</p>
              <div className="card-meta">
                {category.count ? <span className="pill">{category.count} 术语</span> : null}
                {category.conceptCount ? <span className="pill">{category.conceptCount} 概念</span> : null}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block container">
        <div className="section-head">
          <div>
            <span className="eyebrow">高频词</span>
            <h2>先认识的 12 个词</h2>
            <p>这些词在多个章节反复出现，早点弄懂会省很多时间。</p>
          </div>
        </div>
        <div className="glossary-grid">
          {coreTerms.map((term) => (
            <Link key={term.i} href={termHref(term)} className="term-card">
              <h3>{term.t}</h3>
              <p>{term.d}</p>
              <div className="warn">常见误读：{term.w}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block container">
        <div className="glass" style={{ padding: 24 }}>
          <div className="spread">
            <div>
              <span className="eyebrow">概念卡</span>
              <h3 style={{ margin: '8px 0' }}>
                {concepts.filter((item) => item.status === 'anchor').length} 个核心概念，
                {concepts.filter((item) => item.status === 'candidate').length} 个延伸概念
              </h3>
              <p className="muted" style={{ margin: 0 }}>
                300 个概念都有定义、主场章节与跨章轨迹；题目标记只在有真实关联题目时显示。
              </p>
            </div>
            <span className="pill"><BookMarked size={14} /> 300 个概念</span>
          </div>
        </div>
      </section>
    </>
  );
}
