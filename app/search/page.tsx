import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SearchClient } from '@/components/search/SearchClient';
import { buildSearchIndex } from '@/lib/search-index';

export const metadata: Metadata = {
  title: '全站搜索',
  description: '搜索 100 章、1,000 节、100 个实验室、300 个案例、300 个概念与 433 张术语卡。',
};

export default function 搜索Page() {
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
