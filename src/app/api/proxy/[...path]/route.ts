import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL;

if (!BACKEND_URL) {
  throw new Error('NEXT_PUBLIC_API_URL environment variable is not configured');
}

/**
 * API Proxy Route Handler
 *
 * This proxy forwards all requests to the backend server and handles cookies properly.
 * By routing through the same domain, cookies can be set and read by the browser
 * without cross-origin issues.
 *
 * Usage: Instead of calling the backend directly, call /api/proxy/accounts/login
 */

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return handleProxyRequest(request, params.path, 'GET');
}

export async function POST(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return handleProxyRequest(request, params.path, 'POST');
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return handleProxyRequest(request, params.path, 'PUT');
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return handleProxyRequest(request, params.path, 'PATCH');
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return handleProxyRequest(request, params.path, 'DELETE');
}

async function handleProxyRequest(
  request: NextRequest,
  pathSegments: string[],
  method: string
) {
  try {
    // Construct the backend URL
    const path = pathSegments.join('/');
    const searchParams = request.nextUrl.searchParams.toString();
    const backendUrl = `${BACKEND_URL}/${path}${
      searchParams ? `?${searchParams}` : ''
    }`;

    // Log proxy request without exposing backend URL
    console.log(
      `[API Proxy] ${method} /${path}${searchParams ? `?${searchParams}` : ''}`
    );

    // Prepare headers to forward to backend
    const headers: HeadersInit = {};

    // Forward important headers
    const headersToForward = [
      'content-type',
      'accept',
      'accept-language',
      'user-agent',
    ];

    headersToForward.forEach((headerName) => {
      const value = request.headers.get(headerName);
      if (value) {
        headers[headerName] = value;
      }
    });

    // Forward cookies from the incoming request to the backend
    const cookies = request.headers.get('cookie');
    if (cookies) {
      headers['cookie'] = cookies;
      console.log('[API Proxy] Forwarding cookies to backend');
    } else {
      console.log('[API Proxy] No cookies to forward');
    }

    // Prepare request body for methods that support it
    let body: string | undefined;
    if (['POST', 'PUT', 'PATCH'].includes(method)) {
      try {
        const requestBody = await request.text();
        if (requestBody) {
          body = requestBody;
        }
      } catch (error) {
        console.error('[API Proxy] Error reading request body:', error);
      }
    }

    // Make the request to the backend
    const backendResponse = await fetch(backendUrl, {
      method,
      headers,
      body,
      // Note: credentials: 'include' doesn't work in server-side fetch
      // We manually forward cookies via headers above
    });

    // CRITICAL: Clone the response to access both headers and body
    // We need to clone before consuming the body stream
    const clonedResponse = backendResponse.clone();

    const setCookieHeaders =
      'getSetCookie' in clonedResponse.headers
        ? (clonedResponse.headers as any).getSetCookie()
        : [];

    // Create response with the original body stream to avoid corruption
    // This preserves the exact response from backend without re-encoding
    const response = new NextResponse(backendResponse.body, {
      status: backendResponse.status,
      statusText: backendResponse.statusText,
    });

    // Forward response headers (excluding problematic ones and set-cookie which we handle separately)
    const headersToSkip = new Set([
      'content-encoding',
      'transfer-encoding',
      'connection',
      'keep-alive',
      'set-cookie', // We handle this separately below
    ]);

    backendResponse.headers.forEach((value, key) => {
      if (!headersToSkip.has(key.toLowerCase())) {
        response.headers.set(key, value);
      }
    });

    // Handle Set-Cookie headers properly
    // The backend may send multiple Set-Cookie headers
    if (setCookieHeaders.length > 0) {
      setCookieHeaders.forEach((cookie: string) => {
        // Remove domain attribute if present (let browser set it to current domain)
        // Also ensure Path=/ for all cookies
        let modifiedCookie = cookie.replace(/;\s*domain=[^;]+/gi, '');

        // If Path is not set or is not /, force it to Path=/
        if (!/;\s*path=/i.test(modifiedCookie)) {
          modifiedCookie += '; Path=/';
        } else if (!/;\s*path=\//i.test(modifiedCookie)) {
          // Replace any other path with /
          modifiedCookie = modifiedCookie.replace(
            /;\s*path=[^;]+/gi,
            '; Path=/'
          );
        }

        // Ensure SameSite attribute is set properly for production
        // If backend didn't set SameSite, add SameSite=Lax (works for same-site navigation)
        if (!/;\s*samesite=/i.test(modifiedCookie)) {
          modifiedCookie += '; SameSite=Lax';
        }

        console.log(
          '[API Proxy] Setting cookie:',
          modifiedCookie.split('=')[0] +
            '=' +
            modifiedCookie.split('=')[1].split(';')[0],
          '| Attributes:',
          modifiedCookie
            .split(';')
            .slice(1)
            .map((attr) => attr.trim())
            .join('; ')
        );
        response.headers.append('set-cookie', modifiedCookie);
      });

      console.log(
        '[API Proxy] Set-Cookie headers forwarded:',
        setCookieHeaders.length
      );
    }

    return response;
  } catch (error: any) {
    console.error('[API Proxy] Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Proxy request failed',
        message: error.message,
      },
      { status: 500 }
    );
  }
}
