import { NextRequest, NextResponse } from 'next/server';

/**
 * Shared helper for proxying 2FA requests to the backend.
 * Handles partial token forwarding and Set-Cookie header forwarding.
 */
export async function proxy2FARequest(
  request: NextRequest,
  backendPath: string,
  method: 'POST' | 'GET' = 'POST'
) {
  try {
    const body = method === 'POST'
      ? (await request.json()) as Record<string, unknown>
      : undefined;

    // Build headers - forward the partial token as Authorization header
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // The partial token can come from:
    // 1. The request body (partialToken field)
    // 2. The Authorization header (forwarded from client)
    const partialToken =
      body?.partialToken || request.headers.get('Authorization')?.replace('Bearer ', '');

    if (partialToken) {
      headers['Authorization'] = `Bearer ${partialToken}`;
    }

    // Forward cookies for authenticated requests (setup/management endpoints)
    const cookieHeader = request.headers.get('cookie');
    if (cookieHeader) {
      headers['Cookie'] = cookieHeader;
    }

    // Forward client IP and User-Agent so the backend records accurate device info
    const clientIp =
      request.headers.get('x-forwarded-for') || request.ip || '';
    if (clientIp) {
      headers['X-Forwarded-For'] = clientIp;
    }
    const userAgent = request.headers.get('user-agent');
    if (userAgent) {
      headers['User-Agent'] = userAgent;
    }

    // Remove partialToken from body before forwarding (backend reads it from header)
    const forwardBody = body ? { ...body } : undefined;
    if (forwardBody) {
      delete forwardBody.partialToken;
    }

    const response = await fetch(
      `${process.env.API_URL || process.env.NEXT_PUBLIC_API_URL}${backendPath}`,
      {
        method,
        headers,
        body: forwardBody ? JSON.stringify(forwardBody) : undefined,
        credentials: 'include',
      }
    );

    const result = await response.json();

    // Create response with the same status
    const nextResponse = NextResponse.json(result, {
      status: response.status,
    });

    // Forward Set-Cookie headers (for verification endpoints that complete login)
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
              options.sameSite = trimmedAttr.split('=')[1] as 'lax' | 'strict' | 'none';
            }
          });

          nextResponse.cookies.set(name.trim(), value.trim(), options);
        }
      });
    }

    return nextResponse;
  } catch (error: any) {
    console.error(`[2FA Proxy] Error proxying to ${backendPath}:`, error);
    return NextResponse.json(
      { success: false, message: error.message || 'Request failed' },
      { status: 500 }
    );
  }
}
