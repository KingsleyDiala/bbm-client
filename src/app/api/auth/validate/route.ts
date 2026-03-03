import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { forwardBackendCookies, clearAuthCookies } from '@/utils/proxy-cookies';

// Force dynamic rendering for this route since it uses cookies
export const dynamic = 'force-dynamic';

/**
 * Validate authentication status by checking cookies.
 *
 * CRITICAL: When the backend refreshes tokens during validation (access token
 * expired but refresh token still valid), it returns Set-Cookie headers with
 * new tokens. These MUST be forwarded to the browser — otherwise the browser
 * keeps stale/revoked cookies and the user gets logged out on the next request.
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

        const nextResponse = NextResponse.json({
          isAuthenticated: true,
          user,
        });

        // CRITICAL: Forward Set-Cookie headers from backend.
        // When the backend refreshes tokens during validation, the new
        // cookies must reach the browser or it will keep revoked tokens.
        forwardBackendCookies(response, nextResponse);

        return nextResponse;
      }
    }

    if (response.status === 404) {
      // Session not found — clear stale cookies
      const nextResponse = NextResponse.json(
        { isAuthenticated: false, user: null, notFound: true },
        { status: 404 }
      );
      clearAuthCookies(nextResponse);
      return nextResponse;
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

    // Auth failed permanently (401 or non-retryable error).
    // Only clear the accessToken — preserve refreshToken so the client can
    // still attempt a proper refresh through /api/auth/refresh.
    const nextResponse = NextResponse.json(
      { isAuthenticated: false, user: null },
      { status: 401 }
    );
    clearAuthCookies(nextResponse, ['accessToken']);
    return nextResponse;
  } catch (error: any) {
    // Network/server error — only clear accessToken, preserve refreshToken
    console.error('[Auth API] Validate - backend error:', error);
    const nextResponse = NextResponse.json(
      { isAuthenticated: false, user: null },
      { status: 500 }
    );
    clearAuthCookies(nextResponse, ['accessToken']);
    return nextResponse;
  }
}
