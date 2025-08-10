import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { getSession } from 'next-auth/react';
import { logoutNotificationService } from './logout-notification';

// Configure default axios settings for the new API
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // Important for HTTP-only cookies
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Utility function to get CSRF token (if implemented)
function getCsrfToken(): string | null {
  if (typeof document !== 'undefined') {
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta?.getAttribute('content') || null;
  }
  return null;
}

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
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (error?: any) => void;
  }> = [];

  constructor() {
    this.api = apiClient;
    this.setupInterceptors();
  }

  // Method to set session token manually (called from components using useSession)
  setSessionToken(token: string | null) {
    if (token) {
      this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.api.defaults.headers.common['Authorization'];
    }
  }

  // Method to get current auth token for debugging
  getCurrentAuthToken(): string | undefined {
    return this.api.defaults.headers.common['Authorization'] as string;
  }

  private setupInterceptors() {
    // Request interceptor to handle authentication
    this.api.interceptors.request.use(
      async (config) => {
        // Skip automatic session checking - let components handle auth tokens
        // This eliminates excessive getSession() calls on every request

        // Add user agent for device tracking
        if (typeof navigator !== 'undefined') {
          config.headers['X-Client-User-Agent'] = navigator.userAgent;
        }

        // Add device ID header as required by backend
        config.headers['X-Device-ID'] = 'nextjs-client';

        // Add CSRF protection if needed
        const csrfToken = getCsrfToken();
        if (csrfToken) {
          config.headers['X-CSRF-Token'] = csrfToken;
        }

        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle token refresh and errors
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // Handle 401 Unauthorized - attempt token refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then(() => {
                return this.api(originalRequest);
              })
              .catch((err) => {
                return Promise.reject(err);
              });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            // Get current session to check for refresh token (use fresh session for refresh)
            const session = await getSession();

            if (session?.refreshToken) {
              // Attempt to refresh token using the refresh token from session
              await this.api.post(
                '/accounts/refresh-token',
                {},
                {
                  headers: {
                    Authorization: `Bearer ${session.refreshToken}`,
                    'X-Device-ID': 'nextjs-client',
                  },
                }
              );

              // If refresh is successful, the new tokens should be in cookies
              // NextAuth will handle the session update on the next getSession call
              console.log('✅ Token refresh successful');

              // Get the new session with updated tokens
              const newSession = await getSession();
              if (newSession?.accessToken) {
                // Update the API client with the new access token
                this.setSessionToken(newSession.accessToken);
              }

              // Process queued requests
              this.processQueue(null);

              // Retry the original request
              return this.api(originalRequest);
            } else {
              // No refresh token available, redirect to login
              throw new Error('No refresh token available');
            }
          } catch (refreshError) {
            console.error('❌ Token refresh failed:', refreshError);

            // Show logout notification to user after a brief delay
            setTimeout(() => {
              logoutNotificationService.showLogoutNotification();
            }, 500);

            // Clear any existing auth token
            this.setSessionToken(null);

            // Process queued requests with error
            this.processQueue(refreshError);

            // Refresh failed, redirect to login
            if (typeof window !== 'undefined') {
              // Use NextAuth signOut to properly clear session
              import('next-auth/react').then(({ signOut }) => {
                signOut({ callbackUrl: '/auth/signin' });
              });
            }
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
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

        return Promise.reject(error);
      }
    );
  }

  private processQueue(error: any) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(null);
      }
    });

    this.failedQueue = [];
  }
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

  // Generic CRUD operations with proper typing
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
    console.log('Is Refreshing:', this.isRefreshing);
    console.log('Failed Queue Length:', this.failedQueue.length);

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

export default accountApi;
