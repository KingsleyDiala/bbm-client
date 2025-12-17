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
    const cookieStore = cookies();
    const allCookies = cookieStore.getAll();

    // Create cookie header to forward to backend
    const cookieHeader = allCookies
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join('; ');

    // Forward logout request to backend
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/accounts/logout`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeader,
        },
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
