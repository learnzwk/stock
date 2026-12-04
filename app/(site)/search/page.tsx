import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SearchClient } from '@/components/search/SearchClient';
import { buildSearchIndex } from '@/lib/search-index';
import { allConcepts, totals } from '@/lib/curriculum';
import { legacyTerms } from '@/lib/glossary';
import { PRACTICE_COUNTS } from '@/lib/practice';

export const metadata: Metadata = {
  title: '全站搜索',
  description: `搜索 ${totals.chapters} 章、${totals.sections.toLocaleString()} 节、${PRACTICE_COUNTS.labs} 个实验室、${PRACTICE_COUNTS.cases} 个案例、${allConcepts.length} 个概念与 ${legacyTerms.length} 张术语卡。`,
};

export default function SearchPage() {
  const items = buildSearchIndex();

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '搜索' }]} />
        <span className="eyebrow">搜索</span>
        <h1 className="display">搜一个词，直接落到页</h1>
        <p className="lead">索引章节、节、实验室、案例、概念和术语；按标题优先排序，不搜正文长文。</p>
      </section>

      <section className="container" style={{ paddingBottom: 60 }}>
        <SearchClient items={items} />
      </section>
    </>
  );
}
