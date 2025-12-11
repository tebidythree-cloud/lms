
import { NextResponse, type NextRequest } from 'next/server';
import { getAuth, Role } from '@/app/auth/actions';

export async function middleware(request: NextRequest) {
  const { user, role } = await getAuth();
  const { pathname } = request.nextUrl;

  const protectedRoutes: Record<Role, string[]> = {
    admin: ['/dashboard', '/courses', '/requests', '/learners', '/reports', '/settings'],
    trainee: ['/learn'],
    partner: ['/portal'],
    none: [],
  };

  const isProtected = (path: string) => {
    for (const key in protectedRoutes) {
        const roleKey = key as Role;
        if(protectedRoutes[roleKey].some(p => path.startsWith(p))) return true;
    }
    return false;
  }
  
  if (!user && isProtected(pathname)) {
    // If not authenticated and trying to access a protected route, redirect to login
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (user) {
    const userAllowedPaths = protectedRoutes[role];
    const isAccessingAllowedPath = userAllowedPaths.some(p => pathname.startsWith(p));
    
    if (pathname.startsWith('/login')) {
      // If authenticated, redirect from login to their respective dashboard
      const redirectUrl = role === 'admin' ? '/dashboard' : role === 'trainee' ? '/learn' : '/portal';
      return NextResponse.redirect(new URL(redirectUrl, request.url));
    }

    if (isProtected(pathname) && !isAccessingAllowedPath) {
       // If trying to access a protected route they don't have permission for, redirect them.
       // For simplicity, we can redirect to login or a generic forbidden page.
       // Here we redirect to their main dashboard page.
      const redirectUrl = role === 'admin' ? '/dashboard' : role === 'trainee' ? '/learn' : '/portal';
      return NextResponse.redirect(new URL(redirectUrl, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
