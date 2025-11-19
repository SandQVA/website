import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextRequest, NextResponse } from 'next/server';

const nextIntlMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Block access to any blog route (with or without locale)
  const isBlogPath =
    pathname === '/blog' ||
    pathname.startsWith('/blog/') ||
    /^\/(fr|en)\/blog(\/|$)/.test(pathname);

  if (isBlogPath) {
    const url = request.nextUrl.clone();
    const localeMatch = pathname.match(/^\/(fr|en)(?:\/|$)/);
    const locale = (localeMatch && localeMatch[1]) || 'en';
    url.pathname = `/${locale}`;
    url.search = '';
    return NextResponse.redirect(url);
  }

  return nextIntlMiddleware(request);
}

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(fr|en)/:path*'],
};
