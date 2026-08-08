import type { Metadata } from 'next';

/**
 * Admin route group — Section 04/16.
 *
 * `noindex, nofollow` on everything below this layout, reinforcing the
 * robots.txt disallow and the X-Robots-Tag header set in middleware.ts.
 */
export const metadata: Metadata = {
  title: 'Studio',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
