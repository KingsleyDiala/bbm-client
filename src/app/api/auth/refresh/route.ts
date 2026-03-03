import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { forwardBackendCookies } from '@/utils/proxy-cookies';

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';

/**
 * Proxy refresh token request to backend and forward Set-Cookie headers
 * This ensures cookies are refreshed on the same domain (Vercel app domain)
 */
export async function POST(_request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();

    // Create cookie header to forward to backend
    const cookieHeader = allCookies
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join('; ');

    // Forward client IP and User-Agent so the backend records accurate device info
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

    // Forward refresh request to backend
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/accounts/refresh-token`,
      {
        method: 'POST',
        headers: forwardHeaders,
        credentials: 'include',
      }
    );

    const result = await response.json();

    // Create response with the same status
    const nextResponse = NextResponse.json(result, {
      status: response.status,
    });

    // Forward Set-Cookie headers from backend to client
    forwardBackendCookies(response, nextResponse);

    return nextResponse;
  } catch (error: any) {
    console.error('[Auth API] Refresh token error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Token refresh failed' },
      { status: 500 }
    );
  }
}
