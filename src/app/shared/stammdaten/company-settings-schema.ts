import { z } from 'zod';

// Validation patterns
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9]{6,}$/;
const IBAN_REGEX = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/;
const BIC_REGEX = /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

// Validation helper functions
export const isValidEmail = (val: string): boolean => {
  if (!val || val === '') return true;
  return EMAIL_REGEX.test(val);
};

export const isValidPhone = (val: string): boolean => {
  if (!val || val === '') return true;
  const cleaned = val.replace(/[\s\-\(\)]/g, '');
  return PHONE_REGEX.test(cleaned);
};

export const isValidUrl = (val: string): boolean => {
  if (!val || val === '') return true;
  try {
    // If no protocol, try adding https://
    const urlToTest = val.startsWith('http://') || val.startsWith('https://')
      ? val
      : `https://${val}`;
    new URL(urlToTest);
    return true;
  } catch {
    return false;
  }
};

export const isValidHexColor = (val: string): boolean => {
  if (!val || val === '') return true;
  return HEX_COLOR_REGEX.test(val);
};

export const isValidIban = (val: string): boolean => {
  if (!val || val === '') return true;
  const cleaned = val.replace(/\s/g, '').toUpperCase();
  return IBAN_REGEX.test(cleaned);
};

export const isValidBic = (val: string): boolean => {
  if (!val || val === '') return true;
  const cleaned = val.replace(/\s/g, '').toUpperCase();
  return BIC_REGEX.test(cleaned);
};

// Translation function type
type TranslationFn = (key: string) => string;

/**
 * Creates a company settings validation schema with translated error messages
 * @param t - Translation function from next-intl
 * @returns Zod schema for company settings form
 */
export const createCompanySettingsSchema = (t: TranslationFn) =>
  z.object({
    company_name: z
      .string()
      .min(1, t('validation.companyNameRequired'))
      .max(200),
    company_email: z
      .string()
      .max(100)
      .refine(isValidEmail, { message: t('validation.invalidEmail') })
      .optional()
      .or(z.literal('')),
    company_website: z
      .string()
      .max(200)
      .refine(isValidUrl, { message: t('validation.invalidUrl') })
      .optional()
      .or(z.literal('')),
    company_phone_1: z
      .string()
      .max(30)
      .refine(isValidPhone, { message: t('validation.invalidPhone') })
      .optional()
      .or(z.literal('')),
    company_phone_2: z
      .string()
      .max(30)
      .refine(isValidPhone, { message: t('validation.invalidPhone') })
      .optional()
      .or(z.literal('')),
    address: z.string().max(200).optional().or(z.literal('')),
    city: z.string().max(100).optional().or(z.literal('')),
    postcode: z.string().max(20).optional().or(z.literal('')),
    country: z.string().max(100).optional().or(z.literal('')),
    tax_id: z.string().max(50).optional().or(z.literal('')),
    vat_number: z.string().max(50).optional().or(z.literal('')),
    registration_number: z.string().max(100).optional().or(z.literal('')),
    registration_court: z.string().max(200).optional().or(z.literal('')),
    managing_directors: z.string().max(500).optional().or(z.literal('')),
    facebook_url: z
      .string()
      .max(300)
      .refine(isValidUrl, { message: t('validation.invalidUrl') })
      .optional()
      .or(z.literal('')),
    instagram_url: z
      .string()
      .max(300)
      .refine(isValidUrl, { message: t('validation.invalidUrl') })
      .optional()
      .or(z.literal('')),
    twitter_url: z
      .string()
      .max(300)
      .refine(isValidUrl, { message: t('validation.invalidUrl') })
      .optional()
      .or(z.literal('')),
    linkedin_url: z
      .string()
      .max(300)
      .refine(isValidUrl, { message: t('validation.invalidUrl') })
      .optional()
      .or(z.literal('')),
    youtube_url: z
      .string()
      .max(300)
      .refine(isValidUrl, { message: t('validation.invalidUrl') })
      .optional()
      .or(z.literal('')),
    tiktok_url: z
      .string()
      .max(300)
      .refine(isValidUrl, { message: t('validation.invalidUrl') })
      .optional()
      .or(z.literal('')),
    primary_color: z
      .string()
      .refine(isValidHexColor, { message: t('validation.invalidHex') })
      .optional()
      .or(z.literal('')),
    secondary_color: z
      .string()
      .refine(isValidHexColor, { message: t('validation.invalidHex') })
      .optional()
      .or(z.literal('')),
    bank_name: z.string().max(100).optional().or(z.literal('')),
    bank_iban: z
      .string()
      .max(34)
      .refine(isValidIban, { message: t('validation.invalidIban') })
      .optional()
      .or(z.literal('')),
    bank_bic: z
      .string()
      .max(11)
      .refine(isValidBic, { message: t('validation.invalidBic') })
      .optional()
      .or(z.literal('')),
    bank_account_holder: z.string().max(100).optional().or(z.literal('')),
    // Credit Limits
    default_student_credit_limit: z
      .number()
      .min(0, t('validation.creditLimitPositive'))
      .max(999999.99)
      .optional()
      .nullable(),
    default_benefactor_credit_limit: z
      .number()
      .min(0, t('validation.creditLimitPositive'))
      .max(999999.99)
      .optional()
      .nullable(),
  });

// Type for the schema
export type CompanySettingsFormData = z.infer<
  ReturnType<typeof createCompanySettingsSchema>
>;

// Default form values
export const companySettingsDefaultValues: CompanySettingsFormData = {
  company_name: '',
  company_email: '',
  company_website: '',
  company_phone_1: '',
  company_phone_2: '',
  address: '',
  city: '',
  postcode: '',
  country: '',
  tax_id: '',
  vat_number: '',
  registration_number: '',
  registration_court: '',
  managing_directors: '',
  facebook_url: '',
  instagram_url: '',
  twitter_url: '',
  linkedin_url: '',
  youtube_url: '',
  tiktok_url: '',
  primary_color: '',
  secondary_color: '',
  bank_name: '',
  bank_iban: '',
  bank_bic: '',
  bank_account_holder: '',
  default_student_credit_limit: 500,
  default_benefactor_credit_limit: 500,
};
