import { NextRequest, NextResponse } from 'next/server';
import { forwardBackendCookies } from '@/utils/proxy-cookies';

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';

/**
 * Proxy login request to backend and forward Set-Cookie headers
 * This ensures cookies are set on the same domain (Vercel app domain)
 * which is essential for mobile browsers that block third-party cookies
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Forward client IP and User-Agent so the backend can record accurate
    // device/location info in sessions, device sessions, and login logs.
    const forwardHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const clientIp =
      request.headers.get('x-forwarded-for') || request.ip || '';
    if (clientIp) {
      forwardHeaders['X-Forwarded-For'] = clientIp;
    }
    const userAgent = request.headers.get('user-agent');
    if (userAgent) {
      forwardHeaders['User-Agent'] = userAgent;
    }

    // Forward login request to backend
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/accounts/login`,
      {
        method: 'POST',
        headers: forwardHeaders,
        body: JSON.stringify({ email, password }),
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
    console.error('[Auth API] Login error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Login failed' },
      { status: 500 }
    );
  }
}
