import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';

/**
 * Generic API proxy route that forwards all requests to the backend
 * This ensures cookies (set on Vercel domain) are properly forwarded to the backend
 *
 * This is essential for mobile browser compatibility where:
 * - Cookies are set on the Vercel app domain (same-origin)
 * - API requests need those cookies to authenticate with the backend
 */

async function handleRequest(request: NextRequest, method: string) {
  try {
    // Extract the path from the URL
    const url = new URL(request.url);
    const pathSegments = url.pathname.replace('/api/proxy/', '');
    const searchParams = url.search;

    // Build backend URL
    const backendUrl = `${process.env.NEXT_PUBLIC_API_URL}/${pathSegments}${searchParams}`;

    // Get all cookies and forward them
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    const cookieHeader = allCookies
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join('; ');

    // Prepare headers
    const headers: HeadersInit = {
      Cookie: cookieHeader,
    };

    // Forward content-type if present
    const contentType = request.headers.get('content-type');
    if (contentType) {
      headers['Content-Type'] = contentType;
    }

    // Forward other relevant headers
    const acceptHeader = request.headers.get('accept');
    if (acceptHeader) {
      headers['Accept'] = acceptHeader;
    }

    // Forward Accept-Language header for localized API responses
    const acceptLanguageHeader = request.headers.get('accept-language');
    if (acceptLanguageHeader) {
      headers['Accept-Language'] = acceptLanguageHeader;
    }

    // Build fetch options
    const fetchOptions: RequestInit = {
      method,
      headers,
      credentials: 'include',
    };

    // Add body for methods that support it
    if (method !== 'GET' && method !== 'HEAD') {
      const contentType = request.headers.get('content-type') || '';

      // Handle multipart/form-data (file uploads) - must preserve binary data
      if (contentType.includes('multipart/form-data')) {
        // Clone the request to get the body as a stream
        // We need to pass the raw body to preserve binary file data
        const body = await request.arrayBuffer();
        if (body.byteLength > 0) {
          fetchOptions.body = body;
          // Preserve the original content-type header with boundary
          headers['Content-Type'] = contentType;
        }
      } else {
        // For JSON and other text-based content types
        const body = await request.text();
        if (body) {
          fetchOptions.body = body;
        }
      }
    }

    // Make request to backend
    const response = await fetch(backendUrl, fetchOptions);

    // Get response body
    const responseContentType = response.headers.get('content-type');
    let responseBody: any;

    if (responseContentType?.includes('application/json')) {
      responseBody = await response.json();
    } else if (responseContentType?.includes('text/')) {
      responseBody = await response.text();
    } else {
      // For binary data (like file downloads)
      responseBody = await response.arrayBuffer();
    }

    // Create NextResponse with appropriate content type
    let nextResponse: NextResponse;

    if (responseContentType?.includes('application/json')) {
      nextResponse = NextResponse.json(responseBody, {
        status: response.status,
      });
    } else if (responseContentType?.includes('text/')) {
      nextResponse = new NextResponse(responseBody, {
        status: response.status,
        headers: {
          'Content-Type': responseContentType,
        },
      });
    } else {
      nextResponse = new NextResponse(responseBody, {
        status: response.status,
        headers: {
          'Content-Type': responseContentType || 'application/octet-stream',
        },
      });
    }

    // Forward Set-Cookie headers from backend (important for token refresh)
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
    console.error(`[API Proxy] ${method} error:`, error);
    return NextResponse.json(
      { success: false, message: error.message || 'Proxy request failed' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return handleRequest(request, 'GET');
}

export async function POST(request: NextRequest) {
  return handleRequest(request, 'POST');
}

export async function PUT(request: NextRequest) {
  return handleRequest(request, 'PUT');
}

export async function PATCH(request: NextRequest) {
  return handleRequest(request, 'PATCH');
}

export async function DELETE(request: NextRequest) {
  return handleRequest(request, 'DELETE');
}
