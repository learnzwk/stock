'use client';

import Link from '@/components/ui/Link';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { SearchItem, SearchKind } from '@/lib/search-types';

const KIND_LABEL: Record<SearchKind, string> = {
  chapter: '章',
  section: '节',
  concept: '概念',
  term: '术语',
  project: '项目',
  lab: '实验室',
  case: '案例',
};

export function SearchClient({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get('q');
    if (initial) setQuery(initial);
  }, []);

  const results = useMemo(() => {
    if (!deferredQuery) {
      return items.filter((item) => item.kind === 'chapter').slice(0, 12);
    }
    const tokens = deferredQuery.split(/\s+/).filter(Boolean);
    return items
      .map((item) => {
        const haystack = `${item.title} ${item.subtitle} ${item.keywords} ${item.meta ?? ''}`.toLowerCase();
        const title = item.title.toLowerCase();
        let score = 0;
        for (const token of tokens) {
          if (!haystack.includes(token)) return { item, score: -1 };
          if (title.startsWith(token)) score += 8;
          else if (title.includes(token)) score += 4;
          else score += 1;
        }
        if (item.kind === 'chapter') score += 2;
        return { item, score };
      })
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 60)
      .map((entry) => entry.item);
  }, [deferredQuery, items]);

  return (
    <div>
      <div className="search-bar">
        <Search size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
        <input
          className="input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜章节、节、实验室、案例、概念、术语，例如：久期 / 回撤 / 仓位"
          autoFocus
          aria-label="搜索全站"
        />
        {query ? (
          <button type="button" className="btn small ghost" onClick={() => setQuery('')}>
            清空
          </button>
        ) : null}
      </div>

      <div className="row mt-2">
        <span className="pill">{deferredQuery ? `${results.length} 个结果` : '先看 12 个章'}</span>
        <span className="pill">索引 {items.length} 条</span>
      </div>

      <div className="search-results">
        {results.map((item) => (
          <Link key={item.id} href={item.href} className="search-result">
            <span>
              <span className="row" style={{ gap: 8 }}>
                <span className="kind">{KIND_LABEL[item.kind]}</span>
                <strong style={{ fontSize: 14 }}>{item.title}</strong>
              </span>
              <span className="muted" style={{ display: 'block', fontSize: 12, marginTop: 2 }}>
                {item.subtitle}
              </span>
            </span>
            <span className="faint mono" style={{ fontSize: 11 }}>{item.meta}</span>
          </Link>
        ))}
      </div>

      {!results.length ? (
        <div className="glass" style={{ padding: 28, marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>没有匹配结果</h3>
          <p className="muted" style={{ marginBottom: 0 }}>
            试试更短的关键词，或去 <Link href="/glossary/">术语库</Link> / <Link href="/learn/">课程矩阵</Link> / <Link href="/labs/">实验室</Link> / <Link href="/cases/">案例库</Link> 浏览。
          </p>
        </div>
      ) : null}
    </div>
  );
}
