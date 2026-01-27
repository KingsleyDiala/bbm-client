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

  // Redirect home route to driving school dashboard
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/driving-school', req.url));
  }

  // Set locale cookie for i18n (without affecting routing)
  let currentLocale = req.cookies.get(LOCALE_COOKIE_NAME)?.value;
  let needsLocaleCookie = false;

  if (
    !currentLocale ||
    !languages.includes(currentLocale as (typeof languages)[number])
  ) {
    // Detect browser language preference from Accept-Language header
    const acceptLanguage = req.headers.get('accept-language') || '';
    const browserLang = acceptLanguage.split(',')[0]?.split('-')[0]; // Get primary language
    currentLocale = languages.includes(
      browserLang as (typeof languages)[number]
    )
      ? browserLang
      : 'de';
    needsLocaleCookie = true;
  }

  // Create request headers with locale for server components
  // This is the correct way to pass data from middleware to server components
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-locale', currentLocale);

  // Create response with modified request headers
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Set locale cookie if it was missing or invalid
  if (needsLocaleCookie) {
    response.cookies.set(LOCALE_COOKIE_NAME, currentLocale, {
      path: '/',
      maxAge: 365 * 24 * 60 * 60, // 1 year
      sameSite: 'lax',
      httpOnly: false, // Allow client-side access
    });
  }

  // Add cache control headers to ensure locale changes are reflected immediately
  // This prevents the browser from serving stale cached pages after locale switch
  response.headers.set(
    'Cache-Control',
    'private, no-cache, no-store, must-revalidate'
  );
  response.headers.set('Pragma', 'no-cache');
  response.headers.set('Expires', '0');

  // Add security headers for production
  if (process.env.NODE_ENV === 'production') {
    // Allow framing from same origin (needed for S3 document previews)
    response.headers.set('X-Frame-Options', 'SAMEORIGIN');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains'
    );

    // Content Security Policy - permissive for Next.js/Tailwind/S3 compatibility
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';
    response.headers.set(
      'Content-Security-Policy',
      [
        "default-src 'self' https://*.amazonaws.com",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://vercel.live https://*.vercel.live", // Required for Next.js + Vercel
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", // Required for Tailwind + Google Fonts
        "img-src 'self' data: https: http: blob:",
        "font-src 'self' data: https:",
        `connect-src 'self' https: wss: ${apiUrl}`.trim(),
        "frame-src 'self' https://*.amazonaws.com blob: data:", // Allow S3 document embedding and data URLs for PDF preview
        "media-src 'self' https://*.amazonaws.com blob:",
        "object-src 'self' https://*.amazonaws.com blob:",
        "worker-src 'self' blob:",
        "frame-ancestors 'self'", // Allow same-origin framing
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; ')
    );
  }

  // Public routes that don't require authentication
  const publicRoutes = [
    '/welcome',
    '/auth',
    '/privacy',
    '/terms',
    '/api/auth', // All auth API routes (validate, login, logout, refresh)
    '/api/proxy', // API proxy route for backend requests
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

  // ⚠️ IMPORTANT: Cross-Origin Cookie Architecture
  //
  // The authentication cookies (accessToken, refreshToken, deviceId) are:
  // - Set by backend (ba-server-ltvb.onrender.com) as httpOnly cookies
  // - Scoped to the backend domain, NOT the Vercel app domain
  // - Only sent when making requests TO the backend API
  //
  // This middleware CANNOT check these cookies because they're not sent
  // to Vercel. Instead, authentication is handled client-side:
  //
  // 1. AuthContext calls /accounts/validate with credentials: 'include'
  // 2. Browser sends httpOnly cookies to backend API
  // 3. Backend validates and returns user data
  // 4. Client-side handles redirects if not authenticated
  //
  // This middleware now only handles:
  // - Public route access control
  // - Security headers (CSP, HSTS, etc.)
  // - i18n locale management

  return response;
}

export const config = {
  matcher: [
    // Skip all internal Next.js paths and static files
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*$).*)',
    // Include API auth routes for session management
    '/api/auth/:path*',
    // Include API proxy routes for backend requests
    '/api/proxy/:path*',
  ],
};
