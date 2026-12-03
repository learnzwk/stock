import type { AnchorHTMLAttributes, ReactNode } from 'react';

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href?: string;
  children?: ReactNode;
  prefetch?: boolean;
};

// The site is fully pre-rendered. A plain anchor keeps every navigation on the
// static HTML path and avoids Next's RSC prefetch requests on Cloudflare's
// 10 ms Workers Free CPU budget.
export default function Link({ href, children, prefetch: _prefetch, ...rest }: LinkProps) {
  return (
    <a href={href ?? '#'} {...rest}>
      {children}
    </a>
  );
}
