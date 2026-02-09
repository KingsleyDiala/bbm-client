import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Force dynamic rendering for this route since it uses cookies
export const dynamic = 'force-dynamic';

/**
 * Clear auth cookies on the response to prevent redirect loops.
 * When validation fails permanently (revoked session, expired tokens),
 * stale cookies must be removed so the sign-in page doesn't redirect back.
 */
function clearAuthCookies(response: NextResponse): NextResponse {
  const authCookieNames = ['accessToken', 'refreshToken'];
  authCookieNames.forEach((cookieName) => {
    response.cookies.set(cookieName, '', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
    });
  });
  return response;
}

/**
 * Validate authentication status by checking cookies
 * Similar to their validateAuth implementation
 */
export async function GET(_request: NextRequest) {
  try {
    // Get cookies from the request
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();

    // Check if we have required auth cookies (accessToken)
    const accessToken = cookieStore.get('accessToken')?.value;

    if (!accessToken) {
      return NextResponse.json(
        { isAuthenticated: false, user: null },
        { status: 401 }
      );
    }

    // Create cookie header to forward to backend
    const cookieHeader = allCookies
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join('; ');

    // Forward client IP and User-Agent for accurate device tracking
    const forwardHeaders: Record<string, string> = {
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

    // Validate with backend using current cookies
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/accounts/validate`,
      {
        method: 'GET',
        headers: forwardHeaders,
        credentials: 'include',
      }
    );

    if (response.ok) {
      const result = (await response.json()) as any;

      if (result.success && result.data?.account) {
        const user = {
          id: result.data.account.entity_id || result.data.account.id,
          email: result.data.account.email,
          name:
            result.data.account.first_name && result.data.account.last_name
              ? result.data.account.first_name +
                ' ' +
                result.data.account.last_name
              : result.data.account.email,
          entityType: result.data.account.entity_type,
          entityId: result.data.account.entity_id,
          userId: result.data.account.user_id || result.data.account.id,
          account: result.data.account,
          permissions: result.data.permissions || [],
          tokenInfo: result.data.tokenInfo,
          refreshed: result.data.refreshed || false,
        };

        return NextResponse.json({
          isAuthenticated: true,
          user,
        });
      }
    }

    if (response.status === 404) {
      // Session not found — clear stale cookies
      return clearAuthCookies(
        NextResponse.json(
          { isAuthenticated: false, user: null, notFound: true },
          { status: 404 }
        )
      );
    }

    // Handle race condition (409)
    if (response.status === 409) {
      const result = (await response.json()) as any;
      if (result.error === 'REFRESH_TOKEN_RACE_CONDITION') {
        // Return a special response that the frontend can handle
        // Don't clear cookies here — the client will retry
        return NextResponse.json(
          {
            isAuthenticated: false,
            user: null,
            retryable: true,
            retryAfter: result.retryAfter || 1000,
          },
          { status: 409 }
        );
      }
    }

    // Auth failed permanently (401, or non-retryable error) — clear stale cookies
    // This prevents the redirect loop: sign-in sees cookie → redirects to / → validate fails → sign-in → loop
    return clearAuthCookies(
      NextResponse.json(
        { isAuthenticated: false, user: null },
        { status: 401 }
      )
    );
  } catch (error: any) {
    // Network/server error — clear cookies to avoid getting stuck in a loop
    return clearAuthCookies(
      NextResponse.json(
        { isAuthenticated: false, user: null },
        { status: 500 }
      )
    );
  }
}
