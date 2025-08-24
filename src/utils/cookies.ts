/**
 * Cookie utility functions for client and server-side operations
 */

import { type SupportedLocale } from '@/utils/translation-helpers';

// Cookie configuration
export const LOCALE_COOKIE_NAME = 'bbm-locale';
export const LOCALE_COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year in seconds

/**
 * Client-side cookie utilities
 */
export const clientCookies = {
  /**
   * Set a cookie in the browser
   */
  set: (name: string, value: string, maxAge = LOCALE_COOKIE_MAX_AGE): void => {
    if (typeof document === 'undefined') return;
    
    const expires = new Date();
    expires.setTime(expires.getTime() + maxAge * 1000);
    
    document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
  },

  /**
   * Get a cookie value from the browser
   */
  get: (name: string): string | null => {
    if (typeof document === 'undefined') return null;
    
    const nameEQ = `${name}=`;
    const cookies = document.cookie.split(';');
    
    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.indexOf(nameEQ) === 0) {
        return cookie.substring(nameEQ.length);
      }
    }
    
    return null;
  },

  /**
   * Remove a cookie from the browser
   */
  remove: (name: string): void => {
    if (typeof document === 'undefined') return;
    
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  },
};

/**
 * Server-side cookie utilities
 */
export const serverCookies = {
  /**
   * Get a cookie value from request headers
   */
  get: (request: Request, name: string): string | null => {
    const cookieHeader = request.headers.get('cookie');
    if (!cookieHeader) return null;
    
    const cookies = cookieHeader.split(';');
    const nameEQ = `${name}=`;
    
    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.indexOf(nameEQ) === 0) {
        return cookie.substring(nameEQ.length);
      }
    }
    
    return null;
  },

  /**
   * Create a Set-Cookie header value
   */
  createSetCookieHeader: (
    name: string, 
    value: string, 
    maxAge = LOCALE_COOKIE_MAX_AGE
  ): string => {
    const expires = new Date();
    expires.setTime(expires.getTime() + maxAge * 1000);
    
    return `${name}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax; HttpOnly=false`;
  },
};

/**
 * Locale-specific cookie functions
 */
export const localeCookies = {
  /**
   * Set the user's locale in a cookie (client-side)
   */
  setLocale: (locale: SupportedLocale): void => {
    clientCookies.set(LOCALE_COOKIE_NAME, locale);
  },

  /**
   * Get the user's locale from cookies (client-side)
   */
  getLocale: (): SupportedLocale | null => {
    const locale = clientCookies.get(LOCALE_COOKIE_NAME);
    return locale as SupportedLocale | null;
  },

  /**
   * Get the user's locale from request cookies (server-side)
   */
  getLocaleFromRequest: (request: Request): SupportedLocale | null => {
    const locale = serverCookies.get(request, LOCALE_COOKIE_NAME);
    return locale as SupportedLocale | null;
  },

  /**
   * Remove the locale cookie
   */
  removeLocale: (): void => {
    clientCookies.remove(LOCALE_COOKIE_NAME);
  },
};

/**
 * Utility to check if we're running on the client side
 */
export const isClient = typeof window !== 'undefined';

/**
 * Utility to check if we're running on the server side
 */
export const isServer = typeof window === 'undefined';
