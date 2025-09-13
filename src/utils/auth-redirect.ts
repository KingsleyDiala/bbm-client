/**
 * Utility functions for managing authentication redirects
 */

const REDIRECT_URL_KEY = 'auth_redirect_url';

/**
 * Store the current URL for post-login redirect
 */
export function storeRedirectUrl(url?: string): void {
  const urlToStore = url || window.location.pathname + window.location.search;

  // Don't store auth pages, error pages, or API routes as redirect URLs
  const excludedPaths = [
    '/auth',
    '/api',
    '/404',
    '/500',
    '/expired-token',
    '/maintenance',
    '/access-denied',
    '/not-found',
  ];

  const shouldExclude = excludedPaths.some((path) =>
    urlToStore.startsWith(path)
  );

  if (!shouldExclude) {
    sessionStorage.setItem(REDIRECT_URL_KEY, urlToStore);
  }
}

/**
 * Get and clear the stored redirect URL
 */
export function getAndClearRedirectUrl(): string | null {
  const url = sessionStorage.getItem(REDIRECT_URL_KEY);
  if (url) {
    sessionStorage.removeItem(REDIRECT_URL_KEY);
    return url;
  }
  return null;
}

/**
 * Get the redirect URL without clearing it
 */
export function getRedirectUrl(): string | null {
  return sessionStorage.getItem(REDIRECT_URL_KEY);
}

/**
 * Clear the stored redirect URL
 */
export function clearRedirectUrl(): void {
  sessionStorage.removeItem(REDIRECT_URL_KEY);
}

/**
 * Check if a URL is safe to redirect to (prevent open redirects)
 */
export function isSafeRedirectUrl(url: string): boolean {
  try {
    // Allow relative URLs
    if (url.startsWith('/')) {
      return true;
    }

    // For absolute URLs, ensure they're from the same origin
    const urlObj = new URL(url);
    return urlObj.origin === window.location.origin;
  } catch {
    return false;
  }
}

/**
 * Build the sign-in URL with callback parameter
 */
export function buildSignInUrl(callbackUrl?: string): string {
  const baseUrl = '/auth/sign-in';

  if (callbackUrl && isSafeRedirectUrl(callbackUrl)) {
    const params = new URLSearchParams({ callbackUrl });
    return `${baseUrl}?${params.toString()}`;
  }

  return baseUrl;
}
