import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const legacyRedirects: Record<string, string> = {
    '/home/': '/',
    '/home': '/',
    '/rcu-office-bearers/': '/about/office-bearers',
    '/rcu-office-bearers': '/about/office-bearers',
    '/office-bearers/': '/about/office-bearers',
    '/office-bearers': '/about/office-bearers',
    '/rcu-statutory-committees/': '/about/statutory-committees',
    '/rcu-statutory-committees': '/about/statutory-committees',
    '/statutory-committees/': '/about/statutory-committees',
    '/statutory-committees': '/about/statutory-committees',
    '/event/': '/events',
  };
  const legacyBatch = pathname.match(/^\/(\d{4})-(?:2|3)\/?$/);
  if (legacyBatch) return NextResponse.redirect(new URL(`/batches/${legacyBatch[1]}`, request.url), 301);
  if (legacyRedirects[pathname]) return NextResponse.redirect(new URL(legacyRedirects[pathname], request.url), 301);

  if (request.nextUrl.pathname === '/api/users/forgot-password' || request.nextUrl.pathname === '/api/users/reset-password') {
    return new NextResponse(null, { status: 404 });
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const development = process.env.NODE_ENV === 'development';
  const styleSource = development ? "'unsafe-inline'" : `'nonce-${nonce}'`;
  const contentSecurityPolicy = `
    default-src 'self';
    base-uri 'self';
    connect-src 'self'${development ? ' ws: wss:' : ''};
    font-src 'self';
    form-action 'self';
    frame-ancestors 'none';
    img-src 'self' data: https:;
    object-src 'none';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ''};
    style-src 'self' ${styleSource};
    ${development ? '' : 'upgrade-insecure-requests;'}
  `.replace(/\s{2,}/g, ' ').trim();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', contentSecurityPolicy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', contentSecurityPolicy);
  return response;
}

export const config = {
  matcher: [
    '/api/users/forgot-password',
    '/api/users/reset-password',
    {
      source: '/((?!admin|api|graphql|graphql-playground|_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
