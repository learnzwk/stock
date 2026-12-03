import { DocsShell } from '@/components/docs/DocsShell';
import { docsTree } from '@/lib/fumadocs';

export default function DocsRouteLayout({ children }: { children: React.ReactNode }) {
  return <DocsShell tree={docsTree}>{children}</DocsShell>;
}
