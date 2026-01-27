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
  /**
   * Fee absorption configuration - who pays the Stripe transaction fees
   * "company" = company absorbs fees, student pays invoice amount only (default)
   * "student" = student absorbs fees, pays invoice + Stripe processing fee
   */
  feeAbsorbedBy: 'company' | 'student';
  /** Fee rates for client-side calculation (only relevant when student absorbs) */
  feeRates?: {
    card: { percentage: number; fixed: number };
    sepa: { percentage: number; fixed: number };
  };
  // Payment method toggles
  /** Whether Apple Pay is enabled */
  applePayEnabled: boolean;
  /** Whether Google Pay is enabled */
  googlePayEnabled: boolean;
  /** Whether card payments are enabled */
  cardEnabled: boolean;
  /** Whether SEPA Direct Debit is enabled */
  sepaEnabled: boolean;
  /** Whether Klarna/Online Banking is enabled */
  klarnaEnabled: boolean;
  /** Whether PayPal is enabled */
  paypalEnabled: boolean;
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
  feeAbsorbedBy?: 'company' | 'student';
  // Payment method toggles
  applePayEnabled?: boolean;
  googlePayEnabled?: boolean;
  cardEnabled?: boolean;
  sepaEnabled?: boolean;
  klarnaEnabled?: boolean;
  paypalEnabled?: boolean;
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
