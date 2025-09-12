/**
 * API Client with Token Refresh Interceptor
 * Based on proven implementation from NextJs-Nodejs-Custom-Auth
 */

import axios from 'axios';
import { tokenManager } from './token-manager';

// Create axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // Always send cookies (httpOnly tokens)
  timeout: 30000,
});

// Request interceptor - just logging
api.interceptors.request.use(
  (config) => {
    console.log(
      `🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`
    );
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error);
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

      console.log('🔑 Received 401, attempting token refresh...');

      // Attempt to refresh tokens
      const refreshResult = await tokenManager.refreshTokens();

      if (refreshResult.success) {
        console.log('✅ Token refresh successful, retrying original request');
        // Retry the original request with new tokens (cookies are set automatically)
        return api(originalRequest);
      } else {
        console.log('❌ Token refresh failed, redirecting to login');
        // Refresh failed, redirect to login
        if (typeof window !== 'undefined') {
          window.location.href = '/auth/sign-in';
        }
        return Promise.reject(error);
      }
    }

    // For all other errors, just pass through
    console.error(
      '❌ API Error:',
      error.response?.status,
      error.response?.data
    );
    return Promise.reject(error);
  }
);

export default api;
