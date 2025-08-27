import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
// import createIntlMiddleware from 'next-intl/middleware';
import { LOCALE_COOKIE_NAME } from '@/utils/cookies';
import { languages } from './lib/i18n-constants';

// Create the next-intl middleware
// const intlMiddleware = createIntlMiddleware({
//   locales: languages,
//   defaultLocale: 'de',
//   localePrefix: 'never', // Don't add locale prefix to URLs
// });

export default withAuth(
  function middleware(req) {
    // Skip intl middleware for now to debug
    // const intlResponse = intlMiddleware(req);

    // Add security headers for production
    const response = NextResponse.next();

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

    // Handle locale cookie validation only
    const locale = req.cookies.get(LOCALE_COOKIE_NAME)?.value;
    if (locale && !languages.includes(locale as any)) {
      // Only override if the cookie contains an invalid language
      response.cookies.set(LOCALE_COOKIE_NAME, 'de', {
        path: '/',
        maxAge: 365 * 24 * 60 * 60, // 1 year
        sameSite: 'lax',
        httpOnly: false, // Allow client-side access
      });
    }
    // Don't set default cookies - let client-side detection handle initial setup

    return response;
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // Public routes that don't require authentication
        const publicRoutes = [
          '/',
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
    // Protected routes
    '/',
    '/fahrschule',
    '/analytics',
    '/logistics/:path*',
    '/event-calendar',
    '/chat',
    '/executive',
    '/ecommerce/:path*',
    '/support/:path*',
    '/file/:path*',
    '/file-manager',
    '/invoice/:path*',
    '/forms/profile-settings/:path*',
    '/profile/:path*',
    '/account/:path*',
    '/roles-permissions',
    '/search/:path*',
    '/settings/:path*',
    '/tables/:path*',
    '/widgets/:path*',
    '/multi-step/:path*',
    '/fs-manager/:path*',
    '/api/auth/session',
  ],
};
