/**
 * API Client with Token Refresh Interceptor
 * Based on proven implementation from NextJs-Nodejs-Custom-Auth
 *
 * Features:
 * - Uses proxy route for mobile browser compatibility
 * - Automatic token refresh on 401 errors
 * - Preserves user location on auto-logout (improved UX)
 * - Handles race conditions with single refresh promise
 */

import axios from 'axios';
import { tokenManager } from './token-manager';

// Determine base URL based on environment
// In browser, use proxy route to ensure cookies work on mobile
// On server, call backend directly
const getBaseUrl = () => {
  if (typeof window !== 'undefined') {
    // Browser: use proxy to ensure same-origin cookies work
    return '/api/proxy';
  }
  // Server-side: call backend directly
  return process.env.NEXT_PUBLIC_API_URL;
};

// Create axios instance
const api = axios.create({
  baseURL: getBaseUrl(),
  withCredentials: true, // Always send cookies (httpOnly tokens)
  timeout: 30000,
});

// Helper to get locale from cookie
const getLocaleFromCookie = (): string => {
  if (typeof document !== 'undefined') {
    const cookies = document.cookie.split(';');
    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'NEXT_LOCALE') {
        return value || 'de';
      }
    }
  }
  return 'de'; // Default to German
};

// Request interceptor - Add required headers for API requests
api.interceptors.request.use(
  (config) => {
    // Add Accept-Language header for localized API responses
    const locale = getLocaleFromCookie();
    config.headers['Accept-Language'] = locale;

    // Add X-Client-Type header to identify web client (for security logging)
    config.headers['X-Client-Type'] = 'web';

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token refresh on 401 (their exact pattern)
api.interceptors.response.use(
  (response) => {
    // Success response, return as is
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Check if it's a 401 error and we haven't already tried to refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Attempt to refresh tokens
      const refreshResult = await tokenManager.refreshTokens();

      if (refreshResult.success) {
        // Retry the original request with new tokens (cookies are set automatically)
        return api(originalRequest);
      } else {
        // Refresh failed, redirect to login with callback URL
        if (typeof window !== 'undefined') {
          // Store current URL for redirect after login (improve UX)
          const { storeRedirectUrl, buildSignInUrl } = await import(
            '@/utils/auth-redirect'
          );
          storeRedirectUrl();

          // Build sign-in URL with callback parameter
          const signInUrl = buildSignInUrl(
            window.location.pathname + window.location.search
          );

          // Redirect to sign-in page with callback
          window.location.href = signInUrl;
        }
        return Promise.reject(error);
      }
    }

    // Handle 403 Forbidden errors (insufficient permissions/roles)
    if (error.response?.status === 403) {
      // Don't attempt token refresh for 403 errors
      // These indicate valid authentication but insufficient authorization
      // Just pass through the error for proper UI feedback
      return Promise.reject(error);
    }

    // For all other errors, just pass through
    return Promise.reject(error);
  }
);

export default api;
