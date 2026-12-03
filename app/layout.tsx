import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';

export const metadata: Metadata = {
  metadataBase: new URL('https://stock.stray.fun'),
  title: {
    default: '股票六阶成长体系 · 10 学院 / 100 章 / 1,000 节',
    template: '%s · 股票六阶',
  },
  description:
    '从市场规则、财务数学、会计与估值，一路走到交易系统、衍生品和实战整合。10 个学院、100 章、1,000 节，六阶课程。',
  keywords: ['股票', '投资教育', '六阶成长体系', '思维导图', '知识库', '交易系统'],
  authors: [{ name: 'learnzwk' }],
  openGraph: {
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: '股票六阶成长体系：从看见市场到实战整合' }],
    locale: 'zh_CN',
    siteName: '股票六阶成长体系',
    title: '股票六阶成长体系',
    description: '10 个学院、100 章、1,000 节：从看见市场到实战整合。',
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og.png'],
    title: '股票六阶成长体系',
    description: '10 个学院、100 章、1,000 节：从看见市场到实战整合。',
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    shortcut: '/favicon.svg',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

const themeScript = `try{var s=localStorage.getItem('stock-theme');var d=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;var t=(s==='light'||s==='dark')?s:(d?'dark':'light');document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          跳到主要内容
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
