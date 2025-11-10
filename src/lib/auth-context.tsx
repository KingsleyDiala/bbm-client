'use client';

import React, { createContext, useContext, useState } from 'react';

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
      // Use the proxy endpoint to avoid cross-origin cookie issues
      const response = await fetch('/api/proxy/accounts/validate', {
        credentials: 'include',
      });

      if (response.ok) {
        const result = (await response.json()) as any;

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
        // These are expected for unauthenticated users
        return null;
      }

      // Handle unexpected error status codes
      return null;
    } catch (error) {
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

      // Use proxy endpoint to ensure cookies are set on the same domain
      const response = await fetch('/api/proxy/accounts/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        credentials: 'include', // Cookies will be set on our domain via proxy
      });

      if (response.ok) {
        let result: any;
        try {
          result = await response.json();
        } catch (jsonError) {
          console.error('[Auth] Failed to parse login response:', jsonError);
          setAuthState((prev) => ({ ...prev, loading: false }));
          return {
            success: false,
            error: 'Invalid response from server. Please try again.',
          };
        }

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

          console.log('[Auth] Login successful, user:', user.email);
          console.log('[Auth] Waiting for cookies to be written by browser...');

          // Wait longer to ensure cookies are fully persisted
          // The browser needs time to write cookies to disk before navigation
          await new Promise((resolve) => setTimeout(resolve, 500));

          console.log('[Auth] Redirecting to:', finalRedirectUrl);
          // Force a hard reload to ensure middleware picks up new cookies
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

    try {
      // Set a reasonable timeout (3 seconds as recommended by backend)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
      }, 3000);

      // Use proxy endpoint for logout
      const response = await fetch('/api/proxy/accounts/logout', {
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
  const refreshAuth = async () => {
    const user = await validateAuth();
    setAuthState({
      user,
      loading: false,
      isAuthenticated: !!user,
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
      // Use proxy endpoint for token refresh
      const response = await fetch('/api/proxy/accounts/refresh-token', {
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

  // Don't auto-refresh on mount - let middleware handle initial auth check
  // This prevents infinite loops when user is not authenticated
  // Components can call refreshAuth() explicitly if needed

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
