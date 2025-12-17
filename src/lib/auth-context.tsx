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
   * Uses the proxy route to ensure cookies work on mobile browsers
   */
  const validateAuth = async (): Promise<User | null> => {
    try {
      // Use the proxy validation endpoint (same-origin for mobile compatibility)
      const response = await fetch('/api/auth/validate', {
        credentials: 'include',
      });

      if (response.ok) {
        const result = (await response.json()) as any;

        // Handle the proxy route response structure
        if (result.isAuthenticated && result.user) {
          return result.user;
        }

        // Handle the legacy backend response structure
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
        // These are expected for unauthenticated users
        return null;
      }

      // Handle unexpected error status codes
      return null;
    } catch (error) {
      console.error('[Auth Context] validateAuth - caught error:', error);
      // Handle network issues silently in production
      return null;
    }
  };

  /**
   * Login with email and password
   * Uses the proxy route to ensure cookies are set on the same domain (mobile compatibility)
   */
  const login = async (
    email: string,
    password: string,
    redirectUrl?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      setAuthState((prev) => ({ ...prev, loading: true }));

      // Use the proxy login route (same-origin for mobile compatibility)
      // This ensures cookies are set on the Vercel app domain, not the backend domain
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });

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
   * Uses the proxy route to ensure cookies are properly cleared on the same domain
   */
  const logout = async () => {
    // Store current URL for redirect after login (before any async operations)
    const { storeRedirectUrl } = await import('@/utils/auth-redirect');
    storeRedirectUrl();

    try {
      // Set a reasonable timeout (3 seconds as recommended by backend)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
      }, 3000);

      // Use the proxy logout route (same-origin for mobile compatibility)
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        await response.json();
      } else if (response.status === 401) {
        // Already logged out
      } else if (response.status === 429) {
        // Rate limited - too many logout attempts
      } else {
        // Logout failed, continue with local cleanup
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
  const refreshAuth = async () => {
    const user = await validateAuth();
    const isAuthenticated = !!user;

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
   * Uses the proxy route for mobile compatibility
   */
  const refreshTokens = async (): Promise<boolean> => {
    try {
      // Use the proxy refresh route (same-origin for mobile compatibility)
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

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
