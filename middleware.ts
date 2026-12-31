import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  if (
    request.nextUrl.pathname.startsWith('/dashboard') ||
    request.nextUrl.pathname === '/profile'
  ) {
    const token = request.cookies.get('auth')?.value;
    if (!token) {
      return NextResponse.redirect(
        new URL(
          '/?continue=' + encodeURIComponent(request.nextUrl.pathname),
          request.url
        )
      );
    }
  }

  if (request.nextUrl.pathname === '/') {
    const token = request.cookies.get('auth')?.value;
    if (token) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/profile', '/dashboard/:path*', '/'],
};
