import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';

/**
 * Type for Stripe configuration response from GET /api/stripe/config
 */
export type TStripeSettings = {
  enabled: boolean;
  testMode: boolean;
  publishableKey: string | null;
  terminalLocationId: string | null;
  /** Whether a secret key is configured (for admin UI indicator) */
  hasSecretKey: boolean;
  /** Whether a webhook secret is configured (for admin UI indicator) */
  hasWebhookSecret: boolean;
};

/**
 * Type for updating Stripe configuration via POST /api/stripe/config
 * All fields are optional - only send what needs to be updated
 */
export type TStripeSettingsUpdate = {
  enabled?: boolean;
  testMode?: boolean;
  publishableKey?: string;
  secretKey?: string;
  webhookSecret?: string;
  terminalLocationId?: string;
};

/**
 * API response wrapper
 */
export type TStripeSettingsResponse = {
  success: boolean;
  data?: TStripeSettings;
  message?: string;
};

/**
 * Stripe settings API helper functions
 */
export const stripeSettingsData = {
  /**
   * Get current Stripe configuration (public info only)
   * GET /api/stripe/config
   */
  get: async (): Promise<AxiosResponse<TStripeSettingsResponse>> => {
    const response = await accountApi.get('/stripe/config');
    return response;
  },

  /**
   * Save/update Stripe configuration
   * POST /api/stripe/config
   */
  update: async (
    data: TStripeSettingsUpdate
  ): Promise<AxiosResponse<TStripeSettingsResponse>> => {
    const response = await accountApi.post('/stripe/config', data);
    return response;
  },
};
