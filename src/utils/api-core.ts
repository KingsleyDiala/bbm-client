import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { Session } from 'next-auth';
import { signOut } from 'next-auth/react';
import { env } from '@/env.mjs';
import { localeCookies } from '@/utils/cookies';
import { languages } from '@/lib/i18n-constants';
import { LOCAL_STORAGE_KEYS } from '@/config/local-storage';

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
  const cookieLocale = localeCookies.getLocale();
  if (cookieLocale) {
    return cookieLocale;
  }

  // 2. Check localStorage as fallback
  try {
    const storedLocale = localStorage.getItem(LOCAL_STORAGE_KEYS.LOCALE);
    if (storedLocale && languages.includes(storedLocale)) {
      return storedLocale;
    }
  } catch (error) {
    // localStorage might not be available
  }

  // 3. Check browser language (final fallback)
  const browserLang = navigator.language?.startsWith('en') ? 'en' : 'de';
  return browserLang;
}

// Configure axios client with proper cookie handling
const apiClient = axios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Custom error class for validation errors
export class ValidationError extends Error {
  constructor(public errors: Record<string, string[]>) {
    super('Validation Error');
    this.name = 'ValidationError';
  }
}

// Account-based API core class
export class AccountApiCore {
  private api: AxiosInstance;

  constructor() {
    this.api = apiClient;
    this.setupInterceptors();

    // Initialize locale headers on construction
    if (typeof window !== 'undefined') {
      this.updateLocaleHeaders();
    }
  }

  private setupInterceptors() {
    // Request interceptor to handle authentication
    this.api.interceptors.request.use(
      async (config) => {
        // Ensure cookies are always sent with requests
        config.withCredentials = true;

        // For cross-origin requests, manually add NextAuth cookies
        if (typeof window !== 'undefined') {
          try {
            // Get all cookies and filter NextAuth ones
            const cookies = document.cookie.split(';').reduce(
              (acc, cookie) => {
                const [name, value] = cookie.trim().split('=');
                acc[name] = value;
                return acc;
              },
              {} as Record<string, string>
            );

            // Find NextAuth session token (handles both dev and prod names)
            const sessionToken =
              cookies['next-auth.session-token'] ||
              cookies['__Secure-next-auth.session-token'];

            const csrfToken =
              cookies['next-auth.csrf-token'] ||
              cookies['__Host-next-auth.csrf-token'];

            if (sessionToken) {
              // Build cookie string for the request
              let cookieHeader = '';

              if (sessionToken) {
                const tokenName =
                  process.env.NODE_ENV === 'production'
                    ? '__Secure-next-auth.session-token'
                    : 'next-auth.session-token';
                cookieHeader += `${tokenName}=${sessionToken}`;
              }

              if (csrfToken) {
                const csrfName =
                  process.env.NODE_ENV === 'production'
                    ? '__Host-next-auth.csrf-token'
                    : 'next-auth.csrf-token';
                if (cookieHeader) cookieHeader += '; ';
                cookieHeader += `${csrfName}=${csrfToken}`;
              }

              if (cookieHeader) {
                config.headers['Cookie'] = cookieHeader;
              }
            }
          } catch (error) {
            console.warn('Failed to extract NextAuth cookies:', error);
          }
        }

        if (typeof navigator !== 'undefined') {
          config.headers['X-Client-User-Agent'] = navigator.userAgent;
        }
        config.headers['X-Device-ID'] = 'nextjs-client';

        // Always get the most current locale for each request
        const userLocale = getCurrentLocale();
        config.headers['Accept-Language'] = userLocale;
        config.headers['X-User-Locale'] = userLocale;

        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle errors and authentication
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // Handle 401 errors (unauthorized) - cookies might be expired
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          if (typeof window !== 'undefined') {
            try {
              // Force NextAuth to refresh the session/cookies
              const response = await fetch('/api/auth/session', {
                method: 'GET',
                credentials: 'include',
              });

              if (response.ok) {
                const session = (await response.json()) as Session;
                // Check if the session is valid (no error)
                if (session && !session.error) {
                  // Retry the original request with refreshed cookies
                  return this.api(originalRequest);
                }
              }

              // If we reach here, refresh failed - redirect to login
              console.log('🔄 Session refresh failed, redirecting to login');
              await signOut({ callbackUrl: '/auth/sign-in' });
            } catch (refreshError) {
              console.error('❌ Authentication refresh failed:', refreshError);
              await signOut({ callbackUrl: '/auth/sign-in' });
            }
          }
        }

        // Handle rate limiting
        if (error.response?.status === 429) {
          const retryAfter = error.response.headers['retry-after'] || 60;
          throw new Error(
            `Rate limited. Please wait ${retryAfter} seconds before trying again.`
          );
        }

        // Handle validation errors
        if (error.response?.status === 422) {
          const validationErrors = error.response.data?.errors || {};
          throw new ValidationError(validationErrors);
        }

        // Handle forbidden access
        if (error.response?.status === 403) {
          console.error('🚫 Access forbidden:', error.response.data);
        }

        // Handle server errors
        if (error.response?.status >= 500) {
          console.error('🔥 Server error:', error.response.data);
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Update the default locale headers for all subsequent requests
   * This should be called when the user changes their language preference
   */
  public updateLocaleHeaders(locale?: string): void {
    const userLocale = locale || getCurrentLocale();

    // Update default headers for all future requests
    this.api.defaults.headers.common['Accept-Language'] = userLocale;
    this.api.defaults.headers.common['X-User-Locale'] = userLocale;
  }

  /**
   * Get the current locale being sent in API requests
   */
  public getCurrentLocaleHeader(): string {
    return (
      (this.api.defaults.headers.common['X-User-Locale'] as string) || 'de'
    );
  }

  // Token refresh is now handled server-side in API routes or getServerSideProps.
  // See /api/auth/refresh-tokens.ts for the secure refresh implementation.

  // Authentication endpoints
  auth = {
    register: async (
      data: RegisterData
    ): Promise<AxiosResponse<AuthResponse>> => {
      return this.api.post('/accounts/register', data);
    },

    login: async (data: LoginData): Promise<AxiosResponse<AuthResponse>> => {
      return this.api.post('/accounts/login', data);
    },

    logout: async (): Promise<AxiosResponse<void>> => {
      return this.api.post('/accounts/logout');
    },

    logoutAll: async (): Promise<AxiosResponse<void>> => {
      return this.api.post('/accounts/logout-all');
    },

    refreshToken: async (): Promise<AxiosResponse<TokenResponse>> => {
      return this.api.post('/accounts/refresh-token');
    },

    profile: async (): Promise<AxiosResponse<AccountProfile>> => {
      return this.api.get('/accounts/profile');
    },

    updateProfile: async (
      data: Partial<AccountProfile>
    ): Promise<AxiosResponse<AccountProfile>> => {
      return this.api.put('/accounts/profile', data);
    },

    requestPasswordReset: async (
      email: string
    ): Promise<AxiosResponse<void>> => {
      return this.api.post('/accounts/password-reset/request', { email });
    },

    confirmPasswordReset: async (
      data: PasswordResetData
    ): Promise<AxiosResponse<void>> => {
      return this.api.post('/accounts/password-reset/confirm', data);
    },

    verifyEmail: async (token: string): Promise<AxiosResponse<void>> => {
      return this.api.post('/accounts/verify-email', { token });
    },

    changePassword: async (
      data: ChangePasswordData
    ): Promise<AxiosResponse<void>> => {
      return this.api.post('/accounts/change-password', data);
    },

    getSessions: async (): Promise<AxiosResponse<SessionInfo[]>> => {
      return this.api.get('/accounts/sessions');
    },

    createEntityAccount: async (
      data: EntityAccountData
    ): Promise<AxiosResponse<AuthResponse>> => {
      return this.api.post('/accounts/entity', data);
    },

    getEntityAccount: async (
      type: EntityType,
      id: string
    ): Promise<AxiosResponse<AccountProfile>> => {
      return this.api.get(`/accounts/entity/${type}/${id}`);
    },
  };

  // Admin endpoints
  admin = {
    getAccounts: async (
      params?: PaginationParams
    ): Promise<AxiosResponse<PaginatedResponse<AccountProfile>>> => {
      return this.api.get('/accounts/admin/accounts', { params });
    },

    deleteAccounts: async (
      accountIds: string[]
    ): Promise<AxiosResponse<void>> => {
      return this.api.delete('/accounts/admin/accounts', {
        data: { account_ids: accountIds },
      });
    },
  };

  // Generic CRUD operations
  get = async <T = any>(
    url: string,
    params?: any
  ): Promise<AxiosResponse<T>> => {
    return this.api.get(url, { params });
  };

  post = async <T = any>(
    url: string,
    data?: any
  ): Promise<AxiosResponse<T>> => {
    return this.handleFileUpload(url, data, 'POST');
  };

  put = async <T = any>(url: string, data?: any): Promise<AxiosResponse<T>> => {
    return this.handleFileUpload(url, data, 'PUT');
  };

  patch = async <T = any>(
    url: string,
    data?: any
  ): Promise<AxiosResponse<T>> => {
    return this.handleFileUpload(url, data, 'PATCH');
  };

  delete = async <T = any>(
    url: string,
    data?: any
  ): Promise<AxiosResponse<T>> => {
    return this.api.delete(url, { data });
  };

  // File download with proper headers
  downloadFile = async (
    url: string,
    params?: any
  ): Promise<AxiosResponse<Blob>> => {
    return this.api.get(url, {
      params,
      responseType: 'blob',
      headers: {
        Accept: 'application/octet-stream',
      },
    });
  };

  // Handle file uploads with FormData
  private handleFileUpload = async <T = any>(
    url: string,
    data: any,
    method: 'POST' | 'PUT' | 'PATCH'
  ): Promise<AxiosResponse<T>> => {
    let payload = data;
    let headers: Record<string, string> = {};

    // Check if data contains files
    if (data && typeof data === 'object' && this.hasFiles(data)) {
      const formData = new FormData();
      const jsonPayload: Record<string, any> = {};

      // Separate files from other data
      for (const key in data) {
        if (data[key] instanceof File) {
          formData.append(key, data[key]);
        } else if (
          Array.isArray(data[key]) &&
          data[key].every((v: any) => v instanceof File)
        ) {
          data[key].forEach((file: File) => formData.append(key, file));
        } else if (data[key] !== undefined && data[key] !== null) {
          jsonPayload[key] = data[key];
        }
      }

      // Add non-file fields to FormData
      for (const key in jsonPayload) {
        formData.append(
          key,
          typeof jsonPayload[key] === 'object'
            ? JSON.stringify(jsonPayload[key])
            : jsonPayload[key]
        );
      }

      payload = formData;
      headers['Content-Type'] = 'multipart/form-data';
    }

    switch (method) {
      case 'POST':
        return this.api.post(url, payload, { headers });
      case 'PUT':
        return this.api.put(url, payload, { headers });
      case 'PATCH':
        return this.api.patch(url, payload, { headers });
      default:
        throw new Error(`Unsupported method: ${method}`);
    }
  };

  private hasFiles = (data: any): boolean => {
    if (!data || typeof data !== 'object') return false;

    return Object.values(data).some(
      (value) =>
        value instanceof File ||
        (Array.isArray(value) && value.every((v) => v instanceof File))
    );
  };

  // Debug method
  debug() {
    console.log('🔍 API Service Debug Info:');
    console.log('Base URL:', this.api.defaults.baseURL);
    console.log('With Credentials:', this.api.defaults.withCredentials);
    console.log('Timeout:', this.api.defaults.timeout);
    console.log('Auth Method: NextAuth token refresh via JWT callback');

    if (typeof document !== 'undefined') {
      console.log('Current Cookies:', document.cookie);
    }
  }
}

// Types for the new API
export interface RegisterData {
  email: string;
  password: string;
  entity_type: EntityType;
  entity_id?: string;
  first_name?: string;
  last_name?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    account: AccountProfile;
    entity?: any;
    access_token?: string;
    permissions: string[];
  };
  message: string;
}

export interface TokenResponse {
  success: boolean;
  data: {
    access_token: string;
  };
}

export interface PasswordResetData {
  token: string;
  new_password: string;
}

export interface ChangePasswordData {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export interface EntityAccountData {
  entity_type: EntityType;
  entity_id: string;
  email: string;
  password?: string;
}

export interface AccountProfile {
  id: string;
  email: string;
  entity_type: EntityType;
  entity_id: string;
  is_active: boolean;
  email_verified: boolean;
  email_verified_at?: string;
  last_login_at?: string;
  provider: string;
  created_at: string;
  updated_at: string;
  roles: AccountRole[];
  entity?: any; // The actual User/Student/Instructor data
}

export interface AccountRole {
  role: {
    id: string;
    name: string;
    german_name: string;
    permissions: RolePermission[];
  };
}

export interface RolePermission {
  permission: {
    id: string;
    name: string;
    german_name: string;
    description: string;
  };
}

export interface SessionInfo {
  id: string;
  device_id: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
  expires_at: string;
  device_info: {
    device: string;
    browser: string;
    os: string;
    city?: string;
    country?: string;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    total_pages: number;
    has_next_page: boolean;
    has_prev_page: boolean;
  };
}

export type EntityType = 'USER' | 'STUDENT' | 'INSTRUCTOR';

// Health check endpoint
export const checkApiHealth = async (): Promise<
  AxiosResponse<{ status: string; timestamp: string }>
> => {
  return apiClient.get('/accounts/health');
};

// Export singleton instance
export const accountApi = new AccountApiCore();

// Legacy compatibility exports
export const ApiCore = AccountApiCore;

/**
 * Update API locale headers globally
 * This function can be called from anywhere to update the locale headers
 */
export const updateApiLocale = (locale?: string): void => {
  const userLocale = locale || getCurrentLocale();
  accountApi.updateLocaleHeaders(userLocale);
};

/**
 * Get the current locale being used in API requests
 */
export const getApiLocale = (): string => {
  return accountApi.getCurrentLocaleHeader();
};

export default accountApi;
