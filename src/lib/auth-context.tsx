'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
} from 'react';

// =============================================================================
// CONFIGURATION
// =============================================================================

/**
 * Permission refresh configuration
 * TTL (Time To Live) determines how often permissions are automatically refreshed
 */
const PERMISSION_REFRESH_CONFIG = {
  /** How often to refresh permissions (in milliseconds) - default 5 minutes */
  TTL_MS: 5 * 60 * 1000,
  /** Whether to refresh on window focus (useful when user returns to tab) */
  REFRESH_ON_FOCUS: true,
  /** Minimum time between refreshes to prevent hammering the server (in ms) */
  MIN_REFRESH_INTERVAL_MS: 30 * 1000, // 30 seconds
  /** Whether TTL-based refresh is enabled */
  ENABLED: true,
};

/**
 * Proactive token refresh configuration.
 * Silently refreshes tokens BEFORE they expire to prevent 401 errors.
 * The access token expires in 15 minutes; we refresh 2 minutes early.
 */
const PROACTIVE_REFRESH_CONFIG = {
  /** How long before access token expiry to trigger a silent refresh (ms) */
  REFRESH_BEFORE_EXPIRY_MS: 2 * 60 * 1000, // 2 minutes
  /** Fallback: if no tokenInfo is available, refresh on this interval (ms) */
  FALLBACK_INTERVAL_MS: 13 * 60 * 1000, // 13 minutes (15min expiry - 2min buffer)
  /** Whether proactive refresh is enabled */
  ENABLED: true,
};

/**
 * Validation retry configuration
 * Used when validateAuth() fails due to network issues or race conditions
 */
const VALIDATION_RETRY_CONFIG = {
  /** Maximum number of retries */
  MAX_RETRIES: 3,
  /** Initial delay in milliseconds (doubles with each retry) */
  INITIAL_DELAY_MS: 500,
  /** Error code indicating race condition from backend */
  RACE_CONDITION_ERROR: 'REFRESH_TOKEN_RACE_CONDITION',
};

/**
 * Sleep utility for retry delays
 */
const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

// =============================================================================
// TYPES
// =============================================================================

// Types based on your existing user structure
export interface AccountData {
  id: string;
  email: string;
  entity_type: string;
  entity_id: string;
  user_id?: string;
  first_name?: string;
  last_name?: string;
  entity?: Record<string, unknown>;
  roles?: Array<{ id: string; role: { id: string; name: string } }>;
  [key: string]: unknown;
}

export interface User {
  id: string;
  email: string;
  name: string;
  entityType: string;
  entityId: string;
  userId: string;
  account: AccountData;
  permissions: string[];
  tokenInfo?: {
    accessTokenExpiresAt?: string;
  };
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
  ) => Promise<{ success: boolean; error?: string; message?: string; data?: any }>;
  logout: () => Promise<void>;
  refreshAuth: (silent?: boolean) => Promise<void>;
  refreshPermissions: () => Promise<void>;
  refreshTokens: () => Promise<boolean>;
  /** Timestamp of last permission refresh (for debugging/monitoring) */
  lastPermissionRefresh: number | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true,
    isAuthenticated: false,
  });

  // Track last permission refresh timestamp
  const lastRefreshRef = useRef<number | null>(null);
  const [lastPermissionRefresh, setLastPermissionRefresh] = useState<
    number | null
  >(null);

  // Ref to track if component is mounted (prevents state updates after unmount)
  const isMountedRef = useRef(true);

  // Ref to store the interval ID for cleanup
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Ref to store the proactive token refresh timer
  const proactiveRefreshTimerRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Check if enough time has passed since last refresh
   */
  const canRefresh = useCallback(() => {
    if (lastRefreshRef.current === null) return true;
    const timeSinceLastRefresh = Date.now() - lastRefreshRef.current;
    return (
      timeSinceLastRefresh >= PERMISSION_REFRESH_CONFIG.MIN_REFRESH_INTERVAL_MS
    );
  }, []);

  /**
   * Schedule a proactive token refresh before the access token expires.
   * Called after every successful validation or login that returns tokenInfo.
   */
  const scheduleProactiveRefresh = useCallback(
    (tokenInfo?: { accessTokenExpiresAt?: string }) => {
      if (!PROACTIVE_REFRESH_CONFIG.ENABLED) return;

      // Clear any existing timer
      if (proactiveRefreshTimerRef.current) {
        clearTimeout(proactiveRefreshTimerRef.current);
        proactiveRefreshTimerRef.current = null;
      }

      let delayMs: number;

      if (tokenInfo?.accessTokenExpiresAt) {
        // Calculate exact delay from token expiry
        const expiresAt = new Date(tokenInfo.accessTokenExpiresAt).getTime();
        const now = Date.now();
        delayMs = Math.max(
          expiresAt - now - PROACTIVE_REFRESH_CONFIG.REFRESH_BEFORE_EXPIRY_MS,
          10_000 // Minimum 10 seconds to avoid immediate loop
        );
      } else {
        // No tokenInfo available — use fallback interval
        delayMs = PROACTIVE_REFRESH_CONFIG.FALLBACK_INTERVAL_MS;
      }

      proactiveRefreshTimerRef.current = setTimeout(async () => {
        if (!isMountedRef.current) return;

        try {
          // Use validateAuth — the backend will auto-refresh expired access tokens
          // and the proxy now forwards Set-Cookie headers correctly
          const user = await validateAuth();
          if (user && isMountedRef.current) {
            const now = Date.now();
            lastRefreshRef.current = now;
            setLastPermissionRefresh(now);

            setAuthState((prev) => ({
              ...prev,
              user,
              isAuthenticated: true,
            }));

            // Re-schedule for the next cycle so proactive refresh is continuous
            scheduleProactiveRefresh(user.tokenInfo);
          }
        } catch {
          // Silent failure — the interceptor will handle 401 if needed
        }
      }, delayMs);
    },
    // Dependencies are intentionally empty:
    // - validateAuth uses only fetch + constants (no component state)
    // - setAuthState/setLastPermissionRefresh are stable React state setters
    // - lastRefreshRef/isMountedRef are refs (stable identity)
    // - scheduleProactiveRefresh references itself (stable via useCallback)
    []
  );

  /**
   * Validate current authentication status with retry support
   * Retries on network errors and 409 race conditions with exponential backoff
   * Uses the proxy route to ensure cookies work on mobile browsers
   */
  const validateAuth = async (retryCount = 0): Promise<User | null> => {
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

      // Handle 409 Race Condition - retry with exponential backoff
      if (response.status === 409) {
        const result = (await response.json().catch(() => ({}))) as any;

        if (
          result.error === VALIDATION_RETRY_CONFIG.RACE_CONDITION_ERROR &&
          retryCount < VALIDATION_RETRY_CONFIG.MAX_RETRIES
        ) {
          const delay =
            VALIDATION_RETRY_CONFIG.INITIAL_DELAY_MS * Math.pow(2, retryCount);
          console.log(
            `[Auth Context] Race condition on validate, retrying in ${delay}ms (attempt ${
              retryCount + 1
            }/${VALIDATION_RETRY_CONFIG.MAX_RETRIES})`
          );
          await sleep(delay);
          return validateAuth(retryCount + 1);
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
      // Retry on network errors (fetch failures)
      if (retryCount < VALIDATION_RETRY_CONFIG.MAX_RETRIES) {
        const delay =
          VALIDATION_RETRY_CONFIG.INITIAL_DELAY_MS * Math.pow(2, retryCount);
        console.log(
          `[Auth Context] Network error on validate, retrying in ${delay}ms (attempt ${
            retryCount + 1
          }/${VALIDATION_RETRY_CONFIG.MAX_RETRIES})`
        );
        await sleep(delay);
        return validateAuth(retryCount + 1);
      }

      console.error(
        '[Auth Context] validateAuth - max retries exceeded:',
        error
      );
      // Handle network issues silently in production after retries exhausted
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
  ): Promise<{ success: boolean; error?: string; message?: string; data?: any }> => {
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

      // Read body once to avoid double-consumption
      const result = (await response.json().catch(() => ({}))) as any;

      if (response.ok) {
        // Handle 2FA required (user has 2FA enabled, needs to verify)
        if (result.success && result.data?.two_factor_required) {
          setAuthState((prev) => ({ ...prev, loading: false }));
          return {
            success: false,
            error: 'TWO_FACTOR_REQUIRED',
            message: result.message,
            data: {
              partialToken: result.data.partialToken,
              expiresAt: result.data.expiresAt,
              account: result.data.account,
            },
          };
        }

        // Handle 2FA setup required (enforcement - user must set up 2FA)
        if (result.success && result.data?.two_factor_setup_required) {
          setAuthState((prev) => ({ ...prev, loading: false }));
          return {
            success: false,
            error: 'TWO_FACTOR_SETUP_REQUIRED',
            message: result.message,
            data: {
              partialToken: result.data.partialToken,
              expiresAt: result.data.expiresAt,
              account: result.data.account,
            },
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

          // Update last refresh timestamp on login
          const now = Date.now();
          lastRefreshRef.current = now;
          setLastPermissionRefresh(now);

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
            redirectUrl || storedRedirectUrl || '/driving-school';

          // Use window.location.href for full page reload to ensure cookies are recognized by server
          // This bypasses client-side navigation and forces middleware to re-evaluate auth state
          window.location.href = finalRedirectUrl;

          return { success: true };
        }
      }

      setAuthState((prev) => ({ ...prev, loading: false }));
      // Return both error code and message for proper error handling
      return {
        success: false,
        error: result.error || 'AUTHENTICATION_FAILED',
        message: result.message || 'Login failed',
      };
    } catch (error: any) {
      setAuthState((prev) => ({ ...prev, loading: false }));
      return {
        success: false,
        error: 'AUTHENTICATION_FAILED',
        message: error.message || 'Login failed',
      };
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

    // Clear refresh interval and proactive refresh timer on logout
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
      refreshIntervalRef.current = null;
    }
    if (proactiveRefreshTimerRef.current) {
      clearTimeout(proactiveRefreshTimerRef.current);
      proactiveRefreshTimerRef.current = null;
    }

    // Unsubscribe from web push notifications (best-effort, don't block logout)
    try {
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        // Wrap in a 2-second timeout so push cleanup never blocks logout
        await Promise.race([
          (async () => {
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.getSubscription();
            if (subscription) {
              const endpoint = subscription.endpoint;
              await subscription.unsubscribe();
              const { unsubscribeWebPush } = await import('@/data/api/helper/web-push');
              await unsubscribeWebPush(endpoint).catch(() => {});
            }
          })(),
          new Promise((resolve) => setTimeout(resolve, 2000)),
        ]);
      }
    } catch {
      // Silently continue — don't block logout for push cleanup
    }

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
        const result = (await response.json()) as {
          success?: boolean;
          data?: { sessions_revoked?: number };
        };
        // Verify backend confirmed revocation
        if (result.success && result.data?.sessions_revoked !== undefined) {
          console.log(
            `[Auth] Backend confirmed ${result.data.sessions_revoked} sessions revoked`
          );
        }
      } else if (response.status === 401) {
        // Already logged out - acceptable
        console.log('[Auth] Already logged out (401)');
      } else if (response.status === 429) {
        // Rate limited - too many logout attempts
        console.warn('[Auth] Logout rate limited');
      } else {
        // Logout failed, log warning but continue with local cleanup
        console.warn('[Auth] Backend logout failed:', response.status);
        await response.json().catch(() => ({}));
      }
    } catch (error) {
      // Handle logout errors silently and continue with local logout
      console.warn('[Auth] Logout request failed:', error);
    } finally {
      // Clear request context session ID
      try {
        const { clearSessionId } = await import('./request-context');
        clearSessionId();
      } catch {
        // Module not available, continue
      }
      // Get stored redirect URL before clearing session storage
      const storedUrl = sessionStorage.getItem('auth_redirect_url');

      // Clear session storage
      sessionStorage.clear();

      // Reset refresh tracking
      lastRefreshRef.current = null;
      setLastPermissionRefresh(null);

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
   * Refresh authentication state and schedule proactive token refresh
   */
  const refreshAuth = useCallback(async () => {
    const user = await validateAuth();
    const isAuthenticated = !!user;

    // Update refresh timestamp
    if (user) {
      const now = Date.now();
      lastRefreshRef.current = now;
      setLastPermissionRefresh(now);

      // Schedule proactive refresh using tokenInfo from the user object
      scheduleProactiveRefresh(user.tokenInfo);
    }

    if (isMountedRef.current) {
      setAuthState({
        user,
        loading: false,
        isAuthenticated,
      });
    }
  }, [scheduleProactiveRefresh]);

  /**
   * Refresh user permissions (useful when permissions change during session)
   * Respects minimum refresh interval to prevent server overload
   */
  const refreshPermissions = useCallback(async () => {
    if (!authState.isAuthenticated) return;

    // Check if we can refresh (respect minimum interval)
    if (!canRefresh()) {
      return;
    }

    try {
      // Call the validate endpoint to get fresh permissions
      const user = await validateAuth();
      if (user && isMountedRef.current) {
        // Update refresh timestamp
        const now = Date.now();
        lastRefreshRef.current = now;
        setLastPermissionRefresh(now);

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
  }, [authState.isAuthenticated, canRefresh]);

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

          // Update refresh timestamp
          const now = Date.now();
          lastRefreshRef.current = now;
          setLastPermissionRefresh(now);

          if (isMountedRef.current) {
            setAuthState((prev) => ({
              ...prev,
              user,
            }));
          }

          // Schedule next proactive refresh
          scheduleProactiveRefresh(result.data?.tokenInfo);

          return true;
        }
      }

      return false;
    } catch (error) {
      console.warn('Failed to refresh tokens:', error);
      return false;
    }
  };

  /**
   * Handle window focus - refresh permissions when user returns to tab
   */
  const handleWindowFocus = useCallback(() => {
    if (
      PERMISSION_REFRESH_CONFIG.REFRESH_ON_FOCUS &&
      authState.isAuthenticated &&
      canRefresh()
    ) {
      refreshPermissions();
    }
  }, [authState.isAuthenticated, canRefresh, refreshPermissions]);

  // Initialize auth state on mount
  useEffect(() => {
    isMountedRef.current = true;
    refreshAuth();

    return () => {
      isMountedRef.current = false;
      // Clear proactive refresh timer on unmount
      if (proactiveRefreshTimerRef.current) {
        clearTimeout(proactiveRefreshTimerRef.current);
        proactiveRefreshTimerRef.current = null;
      }
    };
  }, []);

  // Set up TTL-based permission refresh interval
  useEffect(() => {
    if (!PERMISSION_REFRESH_CONFIG.ENABLED || !authState.isAuthenticated) {
      // Clear any existing interval if not authenticated
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
      return;
    }

    // Set up interval for TTL-based refresh
    refreshIntervalRef.current = setInterval(() => {
      if (canRefresh()) {
        refreshPermissions();
      }
    }, PERMISSION_REFRESH_CONFIG.TTL_MS);

    // Cleanup on unmount or when auth state changes
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
    };
  }, [authState.isAuthenticated, canRefresh, refreshPermissions]);

  // Set up window focus listener for permission refresh
  useEffect(() => {
    if (!PERMISSION_REFRESH_CONFIG.REFRESH_ON_FOCUS) return;

    window.addEventListener('focus', handleWindowFocus);

    return () => {
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [handleWindowFocus]);

  const value: AuthContextType = {
    ...authState,
    login,
    logout,
    refreshAuth,
    refreshPermissions,
    refreshTokens,
    lastPermissionRefresh,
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
