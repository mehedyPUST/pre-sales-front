import { NextResponse } from 'next/server';

const staticPrefixes = ['/_next', '/favicon.ico', '/static', '/images'];

function decodeJwtPayload(token) {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const json =
      typeof atob === 'function'
        ? atob(b64)
        : Buffer.from(b64, 'base64').toString('utf8');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function dashboardForRole(role) {
  const roleMap = {
    boss: '/boss/dashboard',
    project_manager: '/manager/dashboard',
    engineer: '/engineer/dashboard',
  };
  return roleMap[role] || null;
}

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Static assets — always allow
  if (staticPrefixes.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Home page always loads (http://localhost:3000 → /)
  if (pathname === '/') {
    return NextResponse.next();
  }

  const cookieToken = request.cookies.get('token')?.value;
  const payload = cookieToken ? decodeJwtPayload(cookieToken) : null;

  // Logged-in user on login/register → their dashboard
  if (
    payload?.role &&
    (pathname.startsWith('/auth/login') || pathname.startsWith('/auth/register'))
  ) {
    const dest = dashboardForRole(payload.role);
    if (dest) {
      return NextResponse.redirect(new URL(dest, request.url));
    }
  }

  // Soft role guard only when cookie role is known
  if (payload?.role) {
    if (pathname.startsWith('/boss') && payload.role !== 'boss') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
    if (pathname.startsWith('/manager') && payload.role !== 'project_manager') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
    if (pathname.startsWith('/engineer') && payload.role !== 'engineer') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }

  // Nav paths and other routes proceed normally
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
