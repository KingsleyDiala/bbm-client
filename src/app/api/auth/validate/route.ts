import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Force dynamic rendering for this route since it uses cookies
export const dynamic = 'force-dynamic';

/**
 * Validate authentication status by checking cookies
 * Similar to their validateAuth implementation
 */
export async function GET(_request: NextRequest) {
  try {
    // Get cookies from the request
    const cookieStore = cookies();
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

    // Validate with backend using current cookies
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/accounts/validate`,
      {
        method: 'GET',
        headers: {
          Cookie: cookieHeader,
        },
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
      return NextResponse.json(
        { isAuthenticated: false, user: null, notFound: true },
        { status: 404 }
      );
    }

    // Handle race condition (409)
    if (response.status === 409) {
      const result = (await response.json()) as any;
      if (result.error === 'REFRESH_TOKEN_RACE_CONDITION') {
        // Return a special response that the frontend can handle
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

    return NextResponse.json(
      { isAuthenticated: false, user: null },
      { status: 401 }
    );
  } catch (error: any) {
    console.error('❌ Auth validation error:', error);
    return NextResponse.json(
      { isAuthenticated: false, user: null },
      { status: 500 }
    );
  }
}
