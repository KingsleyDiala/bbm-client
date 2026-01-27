import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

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

    // Forward refresh request to backend
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/accounts/refresh-token`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeader,
        },
        credentials: 'include',
      }
    );

    const result = await response.json();

    // Create response with the same status
    const nextResponse = NextResponse.json(result, {
      status: response.status,
    });

    // Forward Set-Cookie headers from backend to client
    const setCookieHeaders = response.headers.getSetCookie();

    if (setCookieHeaders && setCookieHeaders.length > 0) {
      setCookieHeaders.forEach((cookieHeader) => {
        const [nameValue, ...attributes] = cookieHeader.split(';');
        const [name, value] = nameValue.split('=');

        if (name && value) {
          const options: {
            httpOnly?: boolean;
            secure?: boolean;
            sameSite?: 'lax' | 'strict' | 'none';
            path?: string;
            maxAge?: number;
          } = {
            path: '/',
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
          };

          attributes.forEach((attr) => {
            const trimmedAttr = attr.trim().toLowerCase();
            if (trimmedAttr.startsWith('max-age=')) {
              options.maxAge = parseInt(trimmedAttr.split('=')[1], 10);
            } else if (trimmedAttr.startsWith('path=')) {
              options.path = attr.trim().split('=')[1];
            } else if (trimmedAttr === 'httponly') {
              options.httpOnly = true;
            } else if (trimmedAttr === 'secure') {
              options.secure = true;
            } else if (trimmedAttr.startsWith('samesite=')) {
              const sameSiteValue = trimmedAttr.split('=')[1] as
                | 'lax'
                | 'strict'
                | 'none';
              options.sameSite = sameSiteValue;
            }
          });

          nextResponse.cookies.set(name.trim(), value.trim(), options);
        }
      });
    }

    return nextResponse;
  } catch (error: any) {
    console.error('[Auth API] Refresh token error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Token refresh failed' },
      { status: 500 }
    );
  }
}
