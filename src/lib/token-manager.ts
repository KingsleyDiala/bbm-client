/**
 * Token Manager - Direct backend communication for token refresh and validation
 * Based on proven implementation from NextJs-Nodejs-Custom-Auth
 *
 * Features:
 * - Single promise pattern prevents race conditions
 * - Queues concurrent refresh/validation requests
 * - Exponential backoff retry for 409 race condition errors
 */

// Retry configuration for race conditions
const RETRY_CONFIG = {
  MAX_RETRIES: 3,
  INITIAL_DELAY_MS: 500,
  RACE_CONDITION_ERROR: 'REFRESH_TOKEN_RACE_CONDITION',
};

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

class TokenManager {
  // Refresh token state
  private isRefreshing = false;
  private refreshPromise: Promise<{ success: boolean }> | null = null;

  // Validation state (same pattern as refresh)
  private isValidating = false;
  private validationPromise: Promise<Response | null> | null = null;

  /**
   * Refresh tokens using direct backend call
   * Prevents race conditions with single refresh promise
   */
  async refreshTokens(): Promise<{ success: boolean }> {
    if (this.isRefreshing && this.refreshPromise) {
      return this.refreshPromise;
    }

    this.isRefreshing = true;
    this.refreshPromise = this.performRefresh();

    try {
      const result = await this.refreshPromise;
      return result;
    } finally {
      this.isRefreshing = false;
      this.refreshPromise = null;
    }
  }

  private async performRefresh(retryCount = 0): Promise<{ success: boolean }> {
    try {
      // Use the proxy route for mobile compatibility
      // This ensures cookies are set on the same domain (Vercel app domain)
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include', // This sends httpOnly cookies automatically
      });

      if (response.ok) {
        return { success: true };
      }

      // Handle 409 race condition with retry
      if (response.status === 409) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };

        if (
          data.error === RETRY_CONFIG.RACE_CONDITION_ERROR &&
          retryCount < RETRY_CONFIG.MAX_RETRIES
        ) {
          const delay = RETRY_CONFIG.INITIAL_DELAY_MS * Math.pow(2, retryCount);
          console.log(
            `[Token Manager] Race condition on refresh, retrying in ${delay}ms (attempt ${
              retryCount + 1
            }/${RETRY_CONFIG.MAX_RETRIES})`
          );
          await sleep(delay);
          return this.performRefresh(retryCount + 1);
        }
      }

      return { success: false };
    } catch (error) {
      // Retry on network errors
      if (retryCount < RETRY_CONFIG.MAX_RETRIES) {
        const delay = RETRY_CONFIG.INITIAL_DELAY_MS * Math.pow(2, retryCount);
        console.log(
          `[Token Manager] Network error on refresh, retrying in ${delay}ms (attempt ${
            retryCount + 1
          }/${RETRY_CONFIG.MAX_RETRIES})`
        );
        await sleep(delay);
        return this.performRefresh(retryCount + 1);
      }
      return { success: false };
    }
  }

  /**
   * Validate authentication using direct backend call
   * Prevents race conditions with single validation promise
   * Returns the raw response for flexible handling
   */
  async validateAuth(): Promise<Response | null> {
    if (this.isValidating && this.validationPromise) {
      return this.validationPromise;
    }

    this.isValidating = true;
    this.validationPromise = this.performValidation();

    try {
      const result = await this.validationPromise;
      return result;
    } finally {
      this.isValidating = false;
      this.validationPromise = null;
    }
  }

  private async performValidation(): Promise<Response | null> {
    try {
      const response = await fetch('/api/auth/validate', {
        credentials: 'include',
      });
      return response;
    } catch (error) {
      console.error('[Token Manager] Validation request failed:', error);
      return null;
    }
  }

  /**
   * Clear all state (used on logout)
   */
  reset() {
    this.isRefreshing = false;
    this.refreshPromise = null;
    this.isValidating = false;
    this.validationPromise = null;
  }
}

export const tokenManager = new TokenManager();
