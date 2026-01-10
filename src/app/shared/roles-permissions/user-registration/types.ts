import { z } from 'zod';

// ============ STEP ENUM ============

export enum UserRegistrationStep {
  Personal = 0,
  Contact = 1,
  Access = 2,
  Review = 3,
}

// ============ STEP DEFINITIONS ============

export const USER_STEPS = [
  {
    id: 0,
    key: 'personal',
    labelKey: 'userRegistration.steps.personal',
  },
  {
    id: 1,
    key: 'contact',
    labelKey: 'userRegistration.steps.contact',
  },
  {
    id: 2,
    key: 'access',
    labelKey: 'userRegistration.steps.access',
  },
  {
    id: 3,
    key: 'review',
    labelKey: 'userRegistration.steps.review',
  },
] as const;

// ============ ZOD SCHEMAS ============

export const createPersonalSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    salutation: z
      .string({ required_error: t('validation.required') })
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) }),
    first_name: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(25, { message: t('validation.maxLength', { maxLength: 25 }) }),
    last_name: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(25, { message: t('validation.maxLength', { maxLength: 25 }) }),
    middle_name: z
      .string()
      .max(25, { message: t('validation.maxLength', { maxLength: 25 }) })
      .optional(),
    birthday: z.date({ required_error: t('validation.invalidDate') }),
  });

export const createContactSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    email: z
      .string({ required_error: t('validation.required') })
      .email({ message: t('validation.invalidEmail') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
    phone: z
      .string()
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) })
      .optional(),
    address: z
      .string()
      .max(100, { message: t('validation.maxLength', { maxLength: 100 }) })
      .optional(),
    postcode: z
      .string()
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) })
      .optional(),
    city: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    country: z
      .string()
      .max(100, { message: t('validation.maxLength', { maxLength: 100 }) })
      .optional(),
  });

export const createAccessSchema = (
  t: (key: string, params?: any) => string,
  isEditMode: boolean = false
) =>
  z.object({
    roles: z
      .array(z.string({ message: t('validation.required') }))
      .min(1, { message: t('validation.required') })
      .optional(),
    status: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') }),
    active_since: z.date({ required_error: t('validation.invalidDate') }),
    temporary_password: isEditMode
      ? z
          .string()
          .max(200, { message: t('validation.maxLength', { maxLength: 200 }) })
          .optional()
      : z
          .string({ required_error: t('validation.required') })
          .min(1, { message: t('validation.required') })
          .min(8, { message: t('validation.minLength', { minLength: 8 }) }),
  });

// Combined schema for full form validation
export const createFullUserSchema = (
  t: (key: string, params?: any) => string,
  isEditMode: boolean = false
) =>
  z.object({
    personal: createPersonalSchema(t),
    contact: createContactSchema(t),
    access: createAccessSchema(t, isEditMode),
  });

// ============ TYPES ============

export type PersonalSchemaType = z.infer<
  ReturnType<typeof createPersonalSchema>
>;
export type ContactSchemaType = z.infer<ReturnType<typeof createContactSchema>>;
export type AccessSchemaType = z.infer<ReturnType<typeof createAccessSchema>>;
export type FullUserSchemaType = z.infer<ReturnType<typeof createFullUserSchema>>;
