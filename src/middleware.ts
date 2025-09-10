import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get authentication status from cookies
  const isLoggedIn = request.cookies.get('isLoggedIn')?.value === 'true';
  const userEmail = request.cookies.get('userEmail')?.value;
  

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/register'];
  const isPublicRoute = publicRoutes.includes(pathname);

  // Root path handling
  if (pathname === '/') {
    if (isLoggedIn && userEmail) {
      // Redirect authenticated users to sales dashboard
      return NextResponse.redirect(new URL('/sales', request.url));
    } else {
      // Redirect unauthenticated users to login
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Handle public routes (login, register)
  if (isPublicRoute) {
    if (isLoggedIn && userEmail) {
      // If user is already logged in, redirect to dashboard
      return NextResponse.redirect(new URL('/sales', request.url));
    }
    // Allow access to login/register pages
    return NextResponse.next();
  }

  // Protected routes (admin, sales)
  const isProtectedRoute = pathname.startsWith('/admin') || pathname.startsWith('/sales');
  
  if (isProtectedRoute) {
    if (!isLoggedIn || !userEmail) {
      // Redirect unauthenticated users to login
      return NextResponse.redirect(new URL('/login', request.url));
    }
    // Allow access to protected routes
    return NextResponse.next();
  }

  // For any other routes, allow normal processing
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