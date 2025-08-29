import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import { languages } from './lib/i18n-constants';
import { LOCALE_COOKIE_NAME } from '@/utils/cookies';

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;

    // Redirect home route to /fahrschule
    if (pathname === '/') {
      return NextResponse.redirect(
        new URL('/fs-manager/fahrschueler', req.url)
      );
    }

    // Create a standard response
    const response = NextResponse.next();

    // Add security headers for production
    if (process.env.NODE_ENV === 'production') {
      response.headers.set('X-Frame-Options', 'DENY');
      response.headers.set('X-Content-Type-Options', 'nosniff');
      response.headers.set(
        'Referrer-Policy',
        'strict-origin-when-cross-origin'
      );
      response.headers.set('X-XSS-Protection', '1; mode=block');
      response.headers.set(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains'
      );
    }

    // Set locale cookie for i18n (without affecting routing)
    const locale = req.cookies.get(LOCALE_COOKIE_NAME)?.value;
    if (!locale || !languages.includes(locale)) {
      // Detect browser language preference from Accept-Language header
      const acceptLanguage = req.headers.get('accept-language') || '';
      const browserLang = acceptLanguage.split(',')[0]?.split('-')[0]; // Get primary language
      const defaultLocale = languages.includes(browserLang)
        ? browserLang
        : 'de';

      // Set locale cookie based on browser preference, fallback to 'de'
      response.cookies.set(LOCALE_COOKIE_NAME, defaultLocale, {
        path: '/',
        maxAge: 365 * 24 * 60 * 60, // 1 year
        sameSite: 'lax',
        httpOnly: false, // Allow client-side access
      });
    }

    // Set locale header for next-intl (this is key for server-side rendering)
    const currentLocale = req.cookies.get(LOCALE_COOKIE_NAME)?.value || 'de';
    response.headers.set('x-locale', currentLocale);

    return response;
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // Public routes that don't require authentication
        const publicRoutes = [
          '/welcome',
          '/auth/sign-in',
          '/auth/signup',
          '/auth/forgot-password',
          '/auth/reset-password',
          '/auth/sign-in',
          '/auth/sign-up',
          '/auth/error',
          '/privacy',
          '/terms',
          '/api/auth',
          '/_next',
          '/favicon.ico',
          '/public',
        ];

        // Check if the route is public
        const isPublicRoute = publicRoutes.some((route) =>
          pathname.startsWith(route)
        );

        if (isPublicRoute) {
          return true;
        }

        // For protected routes, check if user has a valid token
        if (!token) {
          console.log(`🚫 No token for protected route: ${pathname}`);
          return false;
        }

        // Check for token errors
        if (token.error === 'RefreshTokenError') {
          console.log(`❌ Token refresh error for route: ${pathname}`);
          return false;
        }

        return true;
      },
    },
    pages: {
      signIn: '/auth/sign-in',
      error: '/auth/error',
    },
  }
);

export const config = {
  matcher: [
    // Skip all internal Next.js paths and static files
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*$).*)',
    // Include API auth routes for session management
    '/api/auth/:path*',
  ],
};
