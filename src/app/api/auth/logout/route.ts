import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';

/**
 * Proxy logout request to backend and clear cookies
 * This ensures cookies are properly cleared on the same domain
 */
export async function POST(_request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();

    // Create cookie header to forward to backend
    const cookieHeader = allCookies
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join('; ');

    // Forward client IP and User-Agent for accurate audit trails
    const forwardHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      Cookie: cookieHeader,
    };
    const clientIp =
      _request.headers.get('x-forwarded-for') || _request.ip || '';
    if (clientIp) {
      forwardHeaders['X-Forwarded-For'] = clientIp;
    }
    const userAgent = _request.headers.get('user-agent');
    if (userAgent) {
      forwardHeaders['User-Agent'] = userAgent;
    }

    // Forward logout request to backend
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/accounts/logout`,
      {
        method: 'POST',
        headers: forwardHeaders,
        credentials: 'include',
      }
    );

    const result = await response.json().catch(() => ({ success: true }));

    // Create response
    const nextResponse = NextResponse.json(result, {
      status: response.ok ? 200 : response.status,
    });

    // Clear all auth-related cookies on the Vercel app domain
    const authCookieNames = ['accessToken', 'refreshToken', 'deviceId'];

    authCookieNames.forEach((cookieName) => {
      nextResponse.cookies.set(cookieName, '', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 0, // Expire immediately
      });
    });

    return nextResponse;
  } catch (error: any) {
    console.error('[Auth API] Logout error:', error);

    // Even if backend fails, clear local cookies
    const nextResponse = NextResponse.json(
      { success: true, message: 'Logged out locally' },
      { status: 200 }
    );

    const authCookieNames = ['accessToken', 'refreshToken', 'deviceId'];

    authCookieNames.forEach((cookieName) => {
      nextResponse.cookies.set(cookieName, '', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 0,
      });
    });

    return nextResponse;
  }
}
