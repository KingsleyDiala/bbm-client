'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

// Types based on your existing user structure
export interface User {
  id: string;
  email: string;
  name: string;
  entityType: string;
  entityId: string;
  userId: string;
  account: any;
  permissions: string[];
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
}

export interface AuthContextType extends AuthState {
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshAuth: (silent?: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true,
    isAuthenticated: false,
  });

  /**
   * Validate current authentication status
   * Always attempt validation on initialization to handle edge cases
   */
  const validateAuth = async (silent = false): Promise<User | null> => {
    try {
      const response = await fetch('/api/auth/validate', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = (await response.json()) as any;
        return data.user;
      }

      // Handle expected auth failure responses
      if (response.status === 401 || response.status === 404) {
        // These are expected for unauthenticated users, don't log as errors
        if (!silent) {
          console.debug('User not authenticated (expected)');
        }
        return null;
      }

      // Log unexpected error status codes
      if (!silent) {
        console.warn(`Unexpected auth validation response: ${response.status}`);
      }

      return null;
    } catch (error) {
      // Only log unexpected errors (network issues, etc.)
      if (!silent) {
        console.error('Auth validation network error:', error);
      }
      return null;
    }
  };

  /**
   * Login with email and password
   */
  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      setAuthState((prev) => ({ ...prev, loading: true }));

      // Direct backend call (like their implementation)
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/accounts/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
          credentials: 'include', // Backend sets httpOnly cookies
        }
      );

      if (response.ok) {
        const result = (await response.json()) as any;

        if (result.success && result.data?.account) {
          const user: User = {
            id: result.data.account.entity_id || result.data.account.id,
            email: result.data.account.email,
            name:
              result.data.account.first_name +
              ' ' +
              result.data.account.last_name,
            entityType: result.data.account.entity_type,
            entityId: result.data.account.entity_id,
            userId: result.data.account.user_id,
            account: result.data.account,
            permissions: result.data.permissions || [],
          };

          setAuthState({
            user,
            loading: false,
            isAuthenticated: true,
          });

          return { success: true };
        }
      }

      const errorData = (await response.json().catch(() => ({}))) as any;
      setAuthState((prev) => ({ ...prev, loading: false }));
      return { success: false, error: errorData.message || 'Login failed' };
    } catch (error: any) {
      setAuthState((prev) => ({ ...prev, loading: false }));
      return { success: false, error: error.message || 'Login failed' };
    }
  };

  /**
   * Logout user
   */
  const logout = async () => {
    console.log('� Starting logout process...');
    const startTime = Date.now();

    // Check if API URL is configured
    if (!process.env.NEXT_PUBLIC_API_URL) {
      console.error('❌ NEXT_PUBLIC_API_URL is not configured');
      throw new Error('API URL not configured');
    }

    try {
      // Set a reasonable timeout (3 seconds as recommended by backend)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.log('⏰ Logout request timeout, proceeding with local logout');
        controller.abort();
      }, 3000);

      const logoutUrl = `${process.env.NEXT_PUBLIC_API_URL}/accounts/logout`;
      console.log('📡 Sending logout request to:', logoutUrl);

      // Get all cookies to ensure tokens are sent
      const cookieHeader = document.cookie;
      console.log('🍪 Sending cookies with logout request');

      // Call backend logout with proper headers and cookies
      const response = await fetch(logoutUrl, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeader,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const elapsed = Date.now() - startTime;

      console.log(`⏱️ Logout request completed in ${elapsed}ms`);
      console.log(`📊 Response status: ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Backend logout successful:', data);
      } else if (response.status === 401) {
        console.log('ℹ️ Already logged out on backend');
      } else if (response.status === 429) {
        console.log('⚠️ Rate limited - too many logout attempts');
      } else {
        console.log(`⚠️ Backend logout failed: ${response.status}`);
        const errorData = await response.json().catch(() => ({}));
        console.log('Response body:', errorData);
      }
    } catch (error) {
      const elapsed = Date.now() - startTime;
      if (error instanceof Error && error.name === 'AbortError') {
        console.log(
          `⏰ Logout request timed out after ${elapsed}ms, proceeding with local logout`
        );
      } else {
        console.log(`❌ Logout error after ${elapsed}ms:`, error);
      }
    } finally {
      const elapsed = Date.now() - startTime;
      console.log('🧹 Clearing local auth state and storage...');

      // Clear local storage and session storage as recommended
      sessionStorage.clear();

      // Always clear local state regardless of backend response
      setAuthState({
        user: null,
        loading: false,
        isAuthenticated: false,
      });

      console.log(`🏁 Logout process completed in ${elapsed}ms`);
      console.log('🔄 Redirecting to sign-in page...');

      // Force redirect to sign-in page
      window.location.href = '/auth/sign-in';
    }
  };

  /**
   * Refresh authentication state
   */
  const refreshAuth = async (silent = false) => {
    const user = await validateAuth(silent);
    setAuthState({
      user,
      loading: false,
      isAuthenticated: !!user,
    });
  };

  // Initialize auth state on mount (silent to avoid 404 errors in console)
  useEffect(() => {
    refreshAuth(true);
  }, []);

  const value: AuthContextType = {
    ...authState,
    login,
    logout,
    refreshAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to use auth context
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

/**
 * Hook for authenticated user (throws if not authenticated)
 */
export function useAuthUser() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) {
    throw new Error('User not authenticated');
  }
  return user;
}
