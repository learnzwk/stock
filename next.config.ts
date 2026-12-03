import type { NextConfig } from 'next';
import legacyRedirects from './data/redirects.json';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  async redirects() {
    const generated = legacyRedirects as Array<{ source: string; destination: string; permanent: boolean }>;
    const normalized = generated.flatMap((item) => {
      const target = { source: item.source, destination: item.destination, statusCode: 301 as const };
      const noSlash = item.source.replace(/\/$/, '');
      if (noSlash === item.source) return [target];
      return [target, { ...target, source: noSlash }];
    });
    return [
      ...normalized,
      { source: '/graph', destination: '/mindmap', statusCode: 301 },
      { source: '/graph/:path*', destination: '/mindmap', statusCode: 301 },
    ];
  },
};

export default nextConfig;
