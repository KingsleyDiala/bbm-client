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
import { getSessionId, generateRequestId } from './request-context';
import { LOCALE_COOKIE_NAME } from '@/utils/cookies';
import { getDeviceFingerprint } from './device-fingerprint';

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

// =============================================================================
// TOKEN REVOCATION ERROR CODES
// =============================================================================

/**
 * Error codes that indicate token revocation (not just expiry)
 * These require forced logout rather than token refresh
 */
const REVOCATION_ERROR_CODES = [
  'TOKEN_JTI_REVOKED', // Individual token revoked by JTI
  'TOKEN_REVOKED', // Generic revocation
  'INVALID_REFRESH_TOKEN', // Refresh token invalid (possibly stolen)
  'TOKEN_FAMILY_BREACH', // Possible session hijacking detected
] as const;

/**
 * Check if error indicates token revocation (security event)
 */
const isRevocationError = (error: AxiosError): boolean => {
  if (error.response?.status !== 401) return false;
  const data = error.response?.data as { error?: string } | undefined;
  return REVOCATION_ERROR_CODES.includes(
    data?.error as (typeof REVOCATION_ERROR_CODES)[number]
  );
};

/**
 * Check if error indicates a token family breach (critical security event)
 */
const isTokenFamilyBreachError = (error: AxiosError): boolean => {
  if (error.response?.status !== 401) return false;
  const data = error.response?.data as { error?: string } | undefined;
  return data?.error === 'TOKEN_FAMILY_BREACH';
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
 * Best-effort cleanup of the browser push subscription on forced logout.
 * Unsubscribes from the browser PushManager AND notifies the backend so
 * it stops attempting delivery to a now-invalid endpoint.
 */
async function cleanupPushSubscription(): Promise<void> {
  try {
    const reg = await navigator.serviceWorker?.getRegistration('/sw.js');
    const sub = await reg?.pushManager?.getSubscription();
    if (sub) {
      const endpoint = sub.endpoint;
      await sub.unsubscribe();
      // Also delete the subscription from the backend (best-effort)
      const { unsubscribeWebPush } = await import(
        '@/data/api/helper/web-push'
      );
      await unsubscribeWebPush(endpoint).catch(() => {});
    }
  } catch {
    // Ignore — push cleanup must never block the logout flow
  }
}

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
      if (name === LOCALE_COOKIE_NAME) {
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

    // Add audit trail headers for request tracing
    config.headers['X-Request-ID'] = generateRequestId();
    config.headers['X-Session-ID'] = getSessionId();
    config.headers['X-Device-ID'] = getDeviceFingerprint();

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
          `[API Client] Race condition detected, retrying in ${delay}ms (attempt ${
            retryCount + 1
          }/${RETRY_CONFIG.MAX_RETRIES})`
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

      // Check for token revocation errors (security events) - don't try to refresh
      if (isRevocationError(error)) {
        console.warn(
          '[API Client] Token revocation detected:',
          (error.response?.data as { error?: string })?.error
        );

        // Check for token family breach (critical security event)
        if (isTokenFamilyBreachError(error)) {
          console.error(
            '[API Client] TOKEN_FAMILY_BREACH - Possible session hijacking'
          );
          // Note: User will be redirected to sign-in page where they can see security notifications
          // Toast notification removed to avoid module-level UI dependency
        }

        // Force logout - don't try to refresh revoked tokens
        if (typeof window !== 'undefined') {
          // Clean up web push subscription (best-effort, don't block logout)
          await cleanupPushSubscription();

          // Clear session tracking
          const { clearSessionId } = await import('./request-context');
          clearSessionId();

          // Redirect to sign-in
          const { storeRedirectUrl, buildSignInUrl } = await import(
            '@/utils/auth-redirect'
          );
          storeRedirectUrl();
          const signInUrl = buildSignInUrl(
            window.location.pathname + window.location.search
          );
          window.location.href = signInUrl;
        }
        return Promise.reject(error);
      }

      // Attempt to refresh tokens (normal expiry case)
      const refreshResult = await tokenManager.refreshTokens();

      if (refreshResult.success) {
        // Retry the original request with new tokens (cookies are set automatically)
        return api(originalRequest);
      } else {
        // Refresh failed, redirect to login with callback URL
        if (typeof window !== 'undefined') {
          // Clean up web push subscription (best-effort, don't block redirect)
          await cleanupPushSubscription();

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
