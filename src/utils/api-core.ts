import apiClient from '../lib/api-client';

// Type definitions for authentication
export interface RegisterData {
  email: string;
  password: string;
  confirmPassword?: string;
  entity_type?: string;
  name?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  data?: any;
  accessToken?: string;
  refreshToken?: string;
}

// Type definitions for backward compatibility
export type EntityType = 'USER' | 'STUDENT' | 'INSTRUCTOR';

export interface AccountProfile {
  id: string;
  email: string;
  name: string;
  entity_type: EntityType;
  entity_id: string;
  user_id: string;
  entity?: any; // Entity data associated with the account
  is_active?: boolean;
  email_verified?: boolean;
  last_login_at?: string | null;
  created_at?: string;
  provider?: string;
  roles?: AccountRole[];
  // Add other properties as needed
}

export interface AccountRole {
  id: string;
  role: {
    id: string;
    name: string;
    german_name: string;
    permissions: string[];
  };
  // Add other properties as needed
}

// Auth-specific methods
const authMethods = {
  register: async (data: RegisterData) => {
    const response = await apiClient.post('/accounts/register', data);
    return response;
  },

  requestPasswordReset: async (email: string) => {
    const response = await apiClient.post('/accounts/request-password-reset', {
      email,
    });
    return response;
  },

  confirmPasswordReset: async (data: any) => {
    const response = await apiClient.post(
      '/accounts/confirm-password-reset',
      data
    );
    return response;
  },

  verifyEmail: async (token: string) => {
    const response = await apiClient.post('/accounts/verify-email', { token });
    return response;
  },

  // Student-specific endpoints (for onboarding flow)
  verifyStudentEmail: async (token: string) => {
    const response = await apiClient.post('/accounts/verify-student-email', {
      token,
    });
    return response;
  },

  setInitialPassword: async (token: string, password: string) => {
    const response = await apiClient.post('/accounts/set-initial-password', {
      token,
      password,
    });
    return response;
  },

  resendStudentVerification: async (email: string) => {
    const response = await apiClient.post('/accounts/resend-verification', {
      email,
    });
    return response;
  },
};

export const httpClient = {
  get: async (url: string, params?: Record<string, any>) => {
    const response = await apiClient.get(url, { params });
    return response.data;
  },

  post: async (url: string, data?: any) => {
    const response = await apiClient.post(url, data);
    return response.data;
  },

  put: async (url: string, data?: any) => {
    const response = await apiClient.put(url, data);
    return response.data;
  },

  patch: async (url: string, data?: any) => {
    const response = await apiClient.patch(url, data);
    return response.data;
  },

  delete: async (url: string, config?: any) => {
    const response = await apiClient.delete(url, config);
    return response.data;
  },

  downloadFile: async (url: string, config?: any) => {
    const response = await apiClient.get(url, {
      responseType: 'blob',
      ...config,
    });
    return response;
  },

  // Auth methods
  auth: authMethods,
};

// For backward compatibility, export all methods individually
export const get = httpClient.get;
export const post = httpClient.post;
export const put = httpClient.put;
export const patch = httpClient.patch;
export const del = httpClient.delete;

// Backward compatibility exports for legacy code
export const accountApi = {
  get: async (url: string, params?: Record<string, any>) => {
    const response = await apiClient.get(url, { params });
    return response;
  },

  post: async (url: string, data?: any) => {
    const response = await apiClient.post(url, data);
    return response;
  },

  put: async (url: string, data?: any) => {
    const response = await apiClient.put(url, data);
    return response;
  },

  patch: async (url: string, data?: any) => {
    const response = await apiClient.patch(url, data);
    return response;
  },

  delete: async (url: string, config?: any) => {
    const response = await apiClient.delete(url, config);
    return response;
  },
};

export const ApiCore = httpClient;

// Default export for backward compatibility
export default httpClient;
