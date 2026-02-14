import { z } from 'zod';

// Validation patterns for Stripe keys
const PUBLISHABLE_KEY_REGEX = /^pk_(test|live)_[a-zA-Z0-9]+$/;
const SECRET_KEY_REGEX = /^sk_(test|live)_[a-zA-Z0-9]+$/;
const WEBHOOK_SECRET_REGEX = /^whsec_[a-zA-Z0-9]+$/;
const TERMINAL_LOCATION_REGEX = /^tml_[a-zA-Z0-9]+$/;

// Validation helper functions
export const isValidPublishableKey = (val: string): boolean => {
  if (!val || val === '') return true;
  return PUBLISHABLE_KEY_REGEX.test(val);
};

export const isValidSecretKey = (val: string): boolean => {
  if (!val || val === '') return true;
  return SECRET_KEY_REGEX.test(val);
};

export const isValidWebhookSecret = (val: string): boolean => {
  if (!val || val === '') return true;
  return WEBHOOK_SECRET_REGEX.test(val);
};

export const isValidTerminalLocation = (val: string): boolean => {
  if (!val || val === '') return true;
  return TERMINAL_LOCATION_REGEX.test(val);
};

// Translation function type
type TranslationFn = (key: string) => string;

/**
 * Creates a Stripe settings validation schema with translated error messages
 * @param t - Translation function from next-intl
 * @returns Zod schema for Stripe settings form
 */
export const createStripeSettingsSchema = (t: TranslationFn) =>
  z.object({
    enabled: z.boolean(),
    testMode: z.boolean(),
    publishableKey: z
      .string()
      .max(200)
      .refine(isValidPublishableKey, {
        message: t('stripe.validation.invalidPublishableKey'),
      })
      .optional()
      .or(z.literal('')),
    secretKey: z
      .string()
      .max(200)
      .refine(isValidSecretKey, {
        message: t('stripe.validation.invalidSecretKey'),
      })
      .optional()
      .or(z.literal('')),
    webhookSecret: z
      .string()
      .max(200)
      .refine(isValidWebhookSecret, {
        message: t('stripe.validation.invalidWebhookSecret'),
      })
      .optional()
      .or(z.literal('')),
    terminalLocationId: z
      .string()
      .max(100)
      .refine(isValidTerminalLocation, {
        message: t('stripe.validation.invalidTerminalLocation'),
      })
      .optional()
      .or(z.literal('')),
    feeAbsorbedBy: z.enum(['company', 'student']).default('company'),
    // Payment method toggles
    applePayEnabled: z.boolean().default(true),
    googlePayEnabled: z.boolean().default(true),
    cardEnabled: z.boolean().default(true),
    sepaEnabled: z.boolean().default(true),
    klarnaEnabled: z.boolean().default(true),
    paypalEnabled: z.boolean().default(true),
  });

// Type for the schema
export type StripeSettingsFormData = z.infer<
  ReturnType<typeof createStripeSettingsSchema>
>;

// Default form values
export const stripeSettingsDefaultValues: StripeSettingsFormData = {
  enabled: false,
  testMode: true,
  publishableKey: '',
  secretKey: '',
  webhookSecret: '',
  terminalLocationId: '',
  feeAbsorbedBy: 'company',
  // Payment method toggles - all enabled by default
  applePayEnabled: true,
  googlePayEnabled: true,
  cardEnabled: true,
  sepaEnabled: true,
  klarnaEnabled: true,
  paypalEnabled: true,
};
