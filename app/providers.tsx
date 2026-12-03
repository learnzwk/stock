'use client';

import { RootProvider } from 'fumadocs-ui/provider/next';
import Link from '@/components/ui/Link';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <RootProvider
      components={{ Link }}
      theme={{ defaultTheme: 'system', enableSystem: true }}
      search={{ enabled: false }}
    >
      {children}
    </RootProvider>
  );
}
