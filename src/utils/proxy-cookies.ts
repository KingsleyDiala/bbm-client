import { NextResponse } from 'next/server';

/**
 * Cookie forwarding options for proxy routes
 */
interface CookieOptions {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: 'lax' | 'strict' | 'none';
  path?: string;
  maxAge?: number;
}

/**
 * Forward Set-Cookie headers from a backend response to a NextResponse.
 *
 * All proxy routes (login, refresh, validate, generic proxy) must call this
 * so that token cookies set by the backend are properly delivered to the browser
 * on the same domain (Vercel / localhost).
 *
 * Without this, the browser keeps stale cookies and the user gets logged out
 * when the backend rotates tokens during validation or refresh.
 */
export function forwardBackendCookies(
  backendResponse: Response,
  nextResponse: NextResponse
): void {
  const setCookieHeaders = backendResponse.headers.getSetCookie();

  if (!setCookieHeaders || setCookieHeaders.length === 0) return;

  setCookieHeaders.forEach((cookieHeader) => {
    const [nameValue, ...attributes] = cookieHeader.split(';');
    const eqIndex = nameValue.indexOf('=');
    const name = nameValue.substring(0, eqIndex);
    const value = nameValue.substring(eqIndex + 1);

    if (!name || !value) return;

    const options: CookieOptions = {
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
  });
}

/**
 * Clear specific auth cookies on the NextResponse (expire immediately).
 * Used when the backend indicates permanent auth failure.
 */
export function clearAuthCookies(
  nextResponse: NextResponse,
  cookieNames: string[] = ['accessToken', 'refreshToken', 'deviceId']
): void {
  cookieNames.forEach((cookieName) => {
    nextResponse.cookies.set(cookieName, '', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
    });
  });
}
