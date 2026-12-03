'use client';

import { useEffect, useState } from 'react';
import type { TocItem } from '@/lib/content';

function TocList({ items, active }: { items: TocItem[]; active?: string }) {
  return (
    <nav className="toc-list" aria-label="本页目录">
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className={active === item.id ? 'current' : undefined}
          data-level={item.level}
        >
          {item.text}
        </a>
      ))}
    </nav>
  );
}

export function LessonToc({ items, mode = 'desktop' }: { items: TocItem[]; mode?: 'desktop' | 'mobile' }) {
  const [active, setActive] = useState(items[0]?.id ?? '');

  useEffect(() => {
    if (mode !== 'desktop' || !items.length) return;
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((heading): heading is HTMLElement => Boolean(heading));

    const sync = () => {
      const line = 104;
      let current = items[0]?.id ?? '';
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) current = heading.id;
        else break;
      }
      setActive(current);
    };

    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [items, mode]);

  if (!items.length) return null;

  if (mode === 'mobile') {
    return (
      <details className="toc-mobile">
        <summary>
          <span>本页目录</span>
          <span className="faint">{items.length} 节</span>
        </summary>
        <TocList items={items} />
      </details>
    );
  }

  return (
    <aside className="lesson-toc" aria-label="本页目录">
      <div className="toc-label">本页目录</div>
      <TocList items={items} active={active} />
      <div className="toc-note">本节共 {items.length} 个部分</div>
    </aside>
  );
}
