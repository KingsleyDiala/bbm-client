/**
 * API Client with Token Refresh Interceptor
 * Based on proven implementation from NextJs-Nodejs-Custom-Auth
 *
 * Features:
 * - Uses proxy route for mobile browser compatibility
 * - Automatic token refresh on 401 errors
 * - Preserves user location on auto-logout (improved UX)
 * - Handles race conditions with single refresh promise
 * - Retry logic for 409 race condition errors with exponential backoff
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { tokenManager } from './token-manager';

// =============================================================================
// RETRY CONFIGURATION
// =============================================================================

const RETRY_CONFIG = {
  /** Maximum number of retries for race condition errors */
  MAX_RETRIES: 3,
  /** Initial delay in milliseconds (doubles with each retry) */
  INITIAL_DELAY_MS: 500,
  /** Error code indicating race condition from backend */
  RACE_CONDITION_ERROR: 'REFRESH_TOKEN_RACE_CONDITION',
};

// Extend AxiosRequestConfig to track retry state
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _retryCount?: number;
}

/**
 * Sleep utility for retry delays
 */
const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Check if error is a race condition (409 with specific error code)
 */
const isRaceConditionError = (error: AxiosError): boolean => {
  if (error.response?.status !== 409) return false;
  const data = error.response?.data as { error?: string } | undefined;
  return data?.error === RETRY_CONFIG.RACE_CONDITION_ERROR;
};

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

// Response interceptor - Handle token refresh on 401 and race conditions on 409
api.interceptors.response.use(
  (response) => {
    // Success response, return as is
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as ExtendedAxiosRequestConfig;

    // Handle 409 Race Condition errors with exponential backoff retry
    if (isRaceConditionError(error)) {
      const retryCount = originalRequest._retryCount || 0;

      if (retryCount < RETRY_CONFIG.MAX_RETRIES) {
        // Calculate delay with exponential backoff (500ms, 1000ms, 2000ms)
        const delay = RETRY_CONFIG.INITIAL_DELAY_MS * Math.pow(2, retryCount);

        console.log(
          `[API Client] Race condition detected, retrying in ${delay}ms (attempt ${retryCount + 1}/${RETRY_CONFIG.MAX_RETRIES})`
        );

        // Wait before retrying
        await sleep(delay);

        // Increment retry count and retry the request
        originalRequest._retryCount = retryCount + 1;
        return api(originalRequest);
      }

      // Max retries exceeded, let the error propagate
      console.warn(
        '[API Client] Race condition retry limit exceeded, failing request'
      );
      return Promise.reject(error);
    }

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
