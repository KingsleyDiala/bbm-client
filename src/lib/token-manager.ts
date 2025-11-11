/**
 * Token Manager - Direct backend communication for token refresh
 * Based on proven implementation from NextJs-Nodejs-Custom-Auth
 */

class TokenManager {
  private isRefreshing = false;
  private refreshPromise: Promise<{ success: boolean }> | null = null;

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

  private async performRefresh(): Promise<{ success: boolean }> {
    try {
      // Direct backend call (exactly like their implementation)
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/accounts/refresh-token`,
        {
          method: 'POST',
          credentials: 'include', // This sends httpOnly cookies automatically
        }
      );

      if (response.ok) {
        return { success: true };
      } else {
        return { success: false };
      }
    } catch (error) {
      return { success: false };
    }
  }

  /**
   * Clear refresh state (used on logout)
   */
  reset() {
    this.isRefreshing = false;
    this.refreshPromise = null;
  }
}

export const tokenManager = new TokenManager();
