import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_PATH } from '@/lib/site';

/**
 * Keeps the admin area out of every index, whatever a page's own metadata says.
 *
 * There is deliberately no cookie check here. The auth cookie is set by the
 * Express API, which lives on its own domain in production — this middleware
 * runs on the site's domain and cannot see it, so a cookie test would either
 * pass for everyone or lock out the real admin. The guard that matters is the
 * API verifying the JWT on every write; the dashboard layout additionally
 * calls /auth/me before rendering.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith(ADMIN_PATH)) {
    const res = NextResponse.next();
    res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)'],
};
