import { NextResponse, type NextRequest } from 'next/server';
import { languages } from './lib/i18n-constants';
import { LOCALE_COOKIE_NAME } from '@/utils/cookies';

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip auth checks for OPTIONS and HEAD requests (CORS preflight)
  // These requests don't send cookies and are used by browsers before actual requests
  if (req.method === 'OPTIONS' || req.method === 'HEAD') {
    return NextResponse.next();
  }

  // Redirect home route to /fahrschule
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/fs-manager/fahrschueler', req.url));
  }

  // Create a standard response
  const response = NextResponse.next();

  // Add security headers for production
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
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
    const defaultLocale = languages.includes(browserLang) ? browserLang : 'de';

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

  // Public routes that don't require authentication
  const publicRoutes = [
    '/welcome',
    '/auth',
    '/privacy',
    '/terms',
    '/api/auth/validate', // Our new auth validation endpoint
    '/_next',
    '/favicon.ico',
    '/public',
  ];

  // Check if the route is public
  const isPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isPublicRoute) {
    return response;
  }

  // For protected routes, check if user has auth cookies
  // In our new system, we rely on httpOnly cookies managed by the backend
  const accessToken = req.cookies.get('accessToken')?.value;
  const refreshToken = req.cookies.get('refreshToken')?.value;

  // Debug logging - always log to help diagnose issues
  console.log('[Middleware Debug]', {
    pathname,
    method: req.method,
    hasAccessToken: !!accessToken,
    hasRefreshToken: !!refreshToken,
    cookieNames: Array.from(req.cookies.getAll().map((c) => c.name)),
    url: req.url,
  });

  // Allow access if either token exists (refresh token can be used to get new access token)
  if (!accessToken && !refreshToken) {
    console.log('[Middleware] Redirecting to sign-in - no tokens found');
    return NextResponse.redirect(new URL('/auth/sign-in', req.url));
  }

  // If only refresh token exists, let the client-side auth handle token refresh
  if (!accessToken && refreshToken) {
    console.log(
      '[Middleware] Only refresh token present - allowing access for client-side refresh'
    );
    // Allow access for client-side refresh
  }

  console.log('[Middleware] Auth check passed - allowing access');
  return response;
}

export const config = {
  matcher: [
    // Skip all internal Next.js paths and static files
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*$).*)',
    // Include API auth routes for session management
    '/api/auth/:path*',
  ],
};
