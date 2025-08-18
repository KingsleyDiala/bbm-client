import { pagesOptions } from '@/app/api/auth/[...nextauth]/pages-options';
import { withAuth } from 'next-auth/middleware';

export default withAuth({
  pages: {
    ...pagesOptions,
  },
  callbacks: {
    authorized: ({ token, req }) => {
      // Allow access to public routes
      const publicRoutes = [
        '/welcome',
        '/auth/signin',
        '/auth/signup',
        '/auth/forgot-password',
        '/auth/reset-password',
      ];
      const { pathname } = req.nextUrl;

      if (publicRoutes.some((route) => pathname.startsWith(route))) {
        return true;
      }

      // For protected routes, require authentication
      return !!token;
    },
  },
});

export const config = {
  // restricted routes
  matcher: [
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
    '/support/:path*',
    '/tables/:path*',
    '/widgets/:path*',
    '/multi-step/:path*',
    '/fs-manager/:path*',
    '/api/auth/session',
  ],
};
