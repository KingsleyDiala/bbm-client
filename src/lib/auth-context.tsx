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
    password: string,
    redirectUrl?: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshAuth: (silent?: boolean) => Promise<void>;
  refreshPermissions: () => Promise<void>;
  refreshTokens: () => Promise<boolean>;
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
  const validateAuth = async (): Promise<User | null> => {
    try {
      // Use the backend validation endpoint
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/accounts/validate`,
        {
          credentials: 'include',
        }
      );

      console.log('[Auth Context] validateAuth response:', {
        status: response.status,
        ok: response.ok,
      });

      if (response.ok) {
        const result = (await response.json()) as any;

        console.log('[Auth Context] validateAuth data:', {
          success: result.success,
          hasAccount: !!result.data?.account,
          accountEmail: result.data?.account?.email,
        });

        // Handle the new backend response structure
        if (result.success && result.data?.account) {
          const user: User = {
            id: result.data.account.entity_id || result.data.account.id,
            email: result.data.account.email,
            name:
              result.data.account.first_name && result.data.account.last_name
                ? result.data.account.first_name +
                  ' ' +
                  result.data.account.last_name
                : result.data.account.email,
            entityType: result.data.account.entity_type,
            entityId: result.data.account.entity_id,
            userId: result.data.account.user_id || result.data.account.id,
            account: result.data.account,
            permissions: result.data.permissions || [],
          };
          return user;
        }
      }

      // Handle expected auth failure responses
      if (response.status === 401 || response.status === 404) {
        console.log(
          '[Auth Context] validateAuth - expected auth failure (401/404)'
        );
        // These are expected for unauthenticated users
        return null;
      }

      // Handle unexpected error status codes
      console.log('[Auth Context] validateAuth - unexpected error status');
      return null;
    } catch (error) {
      console.error('[Auth Context] validateAuth - caught error:', error);
      // Handle network issues silently in production
      return null;
    }
  };

  /**
   * Login with email and password
   */
  const login = async (
    email: string,
    password: string,
    redirectUrl?: string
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
              result.data.account.first_name && result.data.account.last_name
                ? result.data.account.first_name +
                  ' ' +
                  result.data.account.last_name
                : result.data.account.email,
            entityType: result.data.account.entity_type,
            entityId: result.data.account.entity_id,
            userId: result.data.account.user_id || result.data.account.id,
            account: result.data.account,
            permissions: result.data.permissions || [],
          };

          setAuthState({
            user,
            loading: false,
            isAuthenticated: true,
          });

          // Handle redirection after successful login
          const { getAndClearRedirectUrl } = await import(
            '@/utils/auth-redirect'
          );
          const storedRedirectUrl = getAndClearRedirectUrl();
          const finalRedirectUrl =
            redirectUrl || storedRedirectUrl || '/fs-manager/fahrschueler';

          // Use window.location.href for full page reload to ensure cookies are recognized by server
          // This bypasses client-side navigation and forces middleware to re-evaluate auth state
          window.location.href = finalRedirectUrl;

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
    // Store current URL for redirect after login (before any async operations)
    const { storeRedirectUrl } = await import('@/utils/auth-redirect');
    storeRedirectUrl();

    // Check if API URL is configured
    if (!process.env.NEXT_PUBLIC_API_URL) {
      throw new Error('API URL not configured');
    }

    try {
      // Set a reasonable timeout (3 seconds as recommended by backend)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
      }, 3000);

      const logoutUrl = `${process.env.NEXT_PUBLIC_API_URL}/accounts/logout`;

      // Get all cookies to ensure tokens are sent
      const cookieHeader = document.cookie;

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

      if (response.ok) {
        await response.json();
      } else if (response.status === 401) {
        // Already logged out on backend
      } else if (response.status === 429) {
        // Rate limited - too many logout attempts
      } else {
        // Backend logout failed, continue with local logout
        await response.json().catch(() => ({}));
      }
    } catch (error) {
      // Handle logout errors silently and continue with local logout
    } finally {
      // Get stored redirect URL before clearing session storage
      const storedUrl = sessionStorage.getItem('auth_redirect_url');

      // Clear session storage
      sessionStorage.clear();

      // Always clear local state regardless of backend response
      setAuthState({
        user: null,
        loading: false,
        isAuthenticated: false,
      });

      // Build sign-in URL with callback
      const { buildSignInUrl } = await import('@/utils/auth-redirect');
      const signInUrl = buildSignInUrl(storedUrl || undefined);

      // Force redirect to sign-in page with callback URL
      window.location.href = signInUrl;
    }
  };

  /**
   * Refresh authentication state
   */
  const refreshAuth = async (silent: boolean = false) => {
    const user = await validateAuth();
    const isAuthenticated = !!user;

    // DEBUG: Log auth state
    if (!silent) {
      console.log('[Auth Context] refreshAuth result:', {
        isAuthenticated,
        user: user
          ? {
              id: user.id,
              email: user.email,
              name: user.name,
              entityType: user.entityType,
            }
          : null,
      });
    }

    setAuthState({
      user,
      loading: false,
      isAuthenticated,
    });
  };

  /**
   * Refresh user permissions (useful when permissions change during session)
   */
  const refreshPermissions = async () => {
    if (!authState.isAuthenticated) return;

    try {
      // Call the validate endpoint to get fresh permissions
      const user = await validateAuth();
      if (user) {
        setAuthState((prev) => ({
          ...prev,
          user: {
            ...prev.user!,
            permissions: user.permissions,
            account: user.account,
          },
        }));
      }
    } catch (error) {
      // Silently handle permission refresh errors
      console.warn('Failed to refresh permissions:', error);
    }
  };

  /**
   * Refresh authentication tokens and update permissions
   */
  const refreshTokens = async (): Promise<boolean> => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/accounts/refresh-token`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const result = (await response.json()) as any;

        if (result.success && result.data?.account) {
          const user: User = {
            id: result.data.account.entity_id || result.data.account.id,
            email: result.data.account.email,
            name:
              result.data.account.first_name && result.data.account.last_name
                ? result.data.account.first_name +
                  ' ' +
                  result.data.account.last_name
                : result.data.account.email,
            entityType: result.data.account.entity_type,
            entityId: result.data.account.entity_id,
            userId: result.data.account.user_id || result.data.account.id,
            account: result.data.account,
            permissions: result.data.permissions || [],
          };

          setAuthState((prev) => ({
            ...prev,
            user,
          }));

          return true;
        }
      }

      return false;
    } catch (error) {
      console.warn('Failed to refresh tokens:', error);
      return false;
    }
  };

  // Initialize auth state on mount
  useEffect(() => {
    refreshAuth();
  }, []);

  const value: AuthContextType = {
    ...authState,
    login,
    logout,
    refreshAuth,
    refreshPermissions,
    refreshTokens,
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
