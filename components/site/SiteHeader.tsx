'use client';

import Link from '@/components/ui/Link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { ThemeToggle } from '@/components/site/ThemeToggle';

const NAV = [
  { href: '/learn/', label: '课程' },
  { href: '/labs/', label: '实验室' },
  { href: '/cases/', label: '案例' },
  { href: '/projects/', label: '项目' },
  { href: '/mindmap/', label: '思维导图' },
  { href: '/glossary/', label: '术语' },
  { href: '/study/', label: '学习中心' },
  { href: '/tools/', label: '工具' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="container inner">
          <Link className="brand" href="/" aria-label="股票六阶成长体系首页">
            <span className="brand-mark">六</span>
            <span>
              股票六阶
              <small>10 学院 · 100 章</small>
            </span>
          </Link>

          <nav className="header-nav" aria-label="主导航">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={pathname.startsWith(item.href.replace(/\/$/, '')) ? 'active' : ''}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <Link href="/search/" className="icon-button" aria-label="搜索">
              <Search size={17} strokeWidth={1.8} />
            </Link>
            <ThemeToggle />
            <button
              type="button"
              className="icon-button mobile-menu"
              aria-label={open ? '关闭菜单' : '打开菜单'}
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="mobile-sheet">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          <Link href="/search/" onClick={() => setOpen(false)}>
            搜索全站
          </Link>
        </div>
      ) : null}
    </>
  );
}
