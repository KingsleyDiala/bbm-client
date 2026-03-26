import { z } from 'zod';

// Validation patterns
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9]{6,}$/;
const IBAN_REGEX = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/;
const BIC_REGEX = /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const TIME_FORMAT_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/; // HH:MM in 24-hour format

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
    const urlToTest =
      val.startsWith('http://') || val.startsWith('https://')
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

export const isValidTime = (val: string): boolean => {
  if (!val || val === '') return true;
  return TIME_FORMAT_REGEX.test(val);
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
    // Legal Document URLs (for App Store/Google Play compliance)
    privacy_policy_url: z
      .string()
      .max(500)
      .refine(isValidUrl, { message: t('validation.invalidUrl') })
      .optional()
      .or(z.literal('')),
    terms_of_service_url: z
      .string()
      .max(500)
      .refine(isValidUrl, { message: t('validation.invalidUrl') })
      .optional()
      .or(z.literal('')),
    imprint_url: z
      .string()
      .max(500)
      .refine(isValidUrl, { message: t('validation.invalidUrl') })
      .optional()
      .or(z.literal('')),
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
    // Opening Hours
    monday_is_open: z.boolean().optional(),
    monday_open_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    monday_close_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    tuesday_is_open: z.boolean().optional(),
    tuesday_open_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    tuesday_close_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    wednesday_is_open: z.boolean().optional(),
    wednesday_open_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    wednesday_close_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    thursday_is_open: z.boolean().optional(),
    thursday_open_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    thursday_close_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    friday_is_open: z.boolean().optional(),
    friday_open_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    friday_close_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    saturday_is_open: z.boolean().optional(),
    saturday_open_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    saturday_close_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    sunday_is_open: z.boolean().optional(),
    sunday_open_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    sunday_close_time: z
      .string()
      .refine(isValidTime, { message: t('validation.invalidTime') })
      .optional()
      .or(z.literal('')),
    // Vehicle Buffer Settings
    vehicle_buffer_enabled: z.boolean().optional(),
    vehicle_buffer_minutes: z.number().int().min(1).max(120).optional(),
    // Leave Management — which leave types require admin approval
    leave_approval_vacation: z.boolean().optional(),
    leave_approval_sick_leave: z.boolean().optional(),
    leave_approval_personal_day: z.boolean().optional(),
    leave_approval_training: z.boolean().optional(),
    leave_approval_other: z.boolean().optional(),
    // ADK (Ausbildungsdiagrammkarte)
    adk_enabled: z.boolean().optional(),
    adk_student_notes_visible: z.boolean().optional(),
    adk_prompt_after_completion: z.boolean().optional(),
    // Email Override
    email_override_enabled: z.boolean().optional(),
    email_override_address: z
      .string()
      .max(100)
      .refine(isValidEmail, { message: t('validation.invalidEmail') })
      .optional()
      .or(z.literal('')),
  })
  .refine(
    (data) => {
      if (data.email_override_enabled && (!data.email_override_address || data.email_override_address === '')) {
        return false;
      }
      return true;
    },
    {
      message: t('emailOverride.validationRequired'),
      path: ['email_override_address'],
    }
  );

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
  // Legal Document URLs
  privacy_policy_url: '',
  terms_of_service_url: '',
  imprint_url: '',
  facebook_url: '',
  instagram_url: '',
  twitter_url: '',
  linkedin_url: '',
  youtube_url: '',
  tiktok_url: '',
  primary_color: '',
  secondary_color: '',
  // Opening Hours - Weekdays open 09:00-18:00, Weekends closed
  monday_is_open: true,
  monday_open_time: '09:00',
  monday_close_time: '18:00',
  tuesday_is_open: true,
  tuesday_open_time: '09:00',
  tuesday_close_time: '18:00',
  wednesday_is_open: true,
  wednesday_open_time: '09:00',
  wednesday_close_time: '18:00',
  thursday_is_open: true,
  thursday_open_time: '09:00',
  thursday_close_time: '18:00',
  friday_is_open: true,
  friday_open_time: '09:00',
  friday_close_time: '18:00',
  saturday_is_open: false,
  saturday_open_time: '',
  saturday_close_time: '',
  sunday_is_open: false,
  sunday_open_time: '',
  sunday_close_time: '',
  // Vehicle Buffer Settings
  vehicle_buffer_enabled: false,
  vehicle_buffer_minutes: 15,
  // Leave Management — defaults match backend default: VACATION + PERSONAL_DAY require approval
  leave_approval_vacation: true,
  leave_approval_sick_leave: false,
  leave_approval_personal_day: true,
  leave_approval_training: false,
  leave_approval_other: false,
  // ADK (Ausbildungsdiagrammkarte)
  adk_enabled: true,
  adk_student_notes_visible: false,
  adk_prompt_after_completion: true,
  // Email Override
  email_override_enabled: false,
  email_override_address: '',
};
