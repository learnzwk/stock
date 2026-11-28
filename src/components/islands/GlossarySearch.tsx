import { useMemo, useState } from 'react';
import terms from '@/data/terms.json';
import glossaryMeta from '@/data/glossary-meta.json';

export default function GlossarySearch() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');

  const cats = useMemo<Array<[string, string, number]>>(
    () => glossaryMeta.cats.filter((entry) => entry.count > 0).map((entry) => [entry.key, entry.name, entry.count]),
    [],
  );

  const results = useMemo(() => {
    const key = q.trim().toLowerCase();
    return terms.filter((t) => {
      if (cat !== 'all' && t.cat !== cat) return false;
      if (!key) return true;
      return `${t.t} ${t.d} ${t.w || ''}`.toLowerCase().includes(key);
    });
  }, [q, cat, terms]);

  return (
    <div className="not-content glossary-search">
      <div className="glossary-search__bar">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`搜索 ${terms.length} 条术语，例如：换手率、回撤、可转债`}
          aria-label="搜索术语"
        />
        <span aria-live="polite">{results.length} 条</span>
      </div>
      <div className="glossary-search__cats">
        <button
          type="button"
          aria-pressed={cat === 'all'}
          className={cat === 'all' ? 'is-on' : ''}
          onClick={() => setCat('all')}
        >
          全部 {terms.length}
        </button>
        {cats.map(([key, label, count]) => (
          <button
            type="button"
            key={key}
            aria-pressed={cat === key}
            className={cat === key ? 'is-on' : ''}
            onClick={() => setCat(key)}
          >
            {label} {count}
          </button>
        ))}
      </div>
      <div className="glossary-search__list">
        {results.slice(0, 80).map((t) => (
          <a key={t.i} href={t.core ? t.coreUrl : t.url} className="glossary-search__item">
            <b>
              {t.t}
              {t.core && <i>核心</i>}
            </b>
            <span>{t.d}</span>
            {t.w && <small>误区：{t.w}</small>}
          </a>
        ))}
        {results.length > 80 && <p className="glossary-search__more">还有 {results.length - 80} 条，请缩小关键词。</p>}
        {results.length === 0 && <p className="glossary-search__more">没有匹配项，试试更短的关键词。</p>}
      </div>
    </div>
  );
}
