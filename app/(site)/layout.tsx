import { SiteShell } from '@/components/site/SiteShell';

export default function SiteRouteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
