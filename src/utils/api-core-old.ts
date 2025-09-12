/**
 * API Core - Simple wrapper around our proven axios client
 * Migration from complex NextAuth integration to direct backend communication
 */

import api from '@/lib/api-client';
import { AxiosRequestConfig, AxiosResponse } from 'axios';

export class HttpClient {
  constructor() {
    // Set locale headers on the shared api instance
    this.updateLocaleHeaders();
  }

  /**
   * Update the default locale headers for all subsequent requests
   */
  public updateLocaleHeaders(locale?: string): void {
    const userLocale = locale || getCurrentLocale();

    // Update default headers for all future requests on the shared api instance
    api.defaults.headers.common['Accept-Language'] = userLocale;
    console.log(`🌐 Updated API locale headers to: ${userLocale}`);
  }

  /**
   * GET request
   */
  async get<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return api.get<T>(url, config);
  }

  /**
   * POST request
   */
  async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return api.post<T>(url, data, config);
  }

  /**
   * PUT request
   */
  async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return api.put<T>(url, data, config);
  }

  /**
   * PATCH request
   */
  async patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return api.patch<T>(url, data, config);
  }

  /**
   * DELETE request
   */
  async delete<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return api.delete<T>(url, config);
  }

  /**
   * HEAD request
   */
  async head<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return api.head<T>(url, config);
  }

  /**
   * OPTIONS request
   */
  async options<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return api.options<T>(url, config);
  }

  /**
   * Form data POST
   */
  async postForm<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return api.postForm<T>(url, data, config);
  }

  /**
   * Form data PUT
   */
  async putForm<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return api.putForm<T>(url, data, config);
  }

  /**
   * Form data PATCH
   */
  async patchForm<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return api.patchForm<T>(url, data, config);
  }

  /**
   * Generic request method
   */
  async request<T = any>(
    config: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return api.request<T>(config);
  }

  /**
   * Get URI
   */
  getUri(config?: AxiosRequestConfig): string {
    return api.getUri(config);
  }
}

// Custom error class for validation errors (preserved from original)
export class ValidationError extends Error {
  constructor(public errors: Record<string, string[]>) {
    super('Validation Error');
    this.name = 'ValidationError';
  }
}

/**
 * Get the user's current locale for API requests
 * This function checks multiple sources in order of preference
 */
export function getCurrentLocale(): string {
  // Check if we're in a browser environment
  if (typeof window === 'undefined') {
    return 'de'; // Default for server-side
  }

  // 1. Check cookies first (primary source of truth with next-intl)
  try {
    const cookieLocale = document.cookie
      .split('; ')
      .find((row) => row.startsWith('NEXT_LOCALE='))
      ?.split('=')[1];
    if (cookieLocale && ['en', 'de'].includes(cookieLocale)) {
      return cookieLocale;
    }
  } catch (error) {
    // Cookie reading might fail
  }

  // 2. Check localStorage as fallback
  try {
    const storedLocale = localStorage.getItem('locale');
    if (storedLocale && ['en', 'de'].includes(storedLocale)) {
      return storedLocale;
    }
  } catch (error) {
    // localStorage might not be available
  }

  // 3. Check browser language (final fallback)
  const browserLang = navigator.language?.startsWith('en') ? 'en' : 'de';
  return browserLang;
}

// Create and export the default HTTP client instance
export const httpClient = new HttpClient();
