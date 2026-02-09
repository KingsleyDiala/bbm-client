import { z } from 'zod';

// form zod validation schema
export const createUserSchema = (t: (key: string, params?: any) => string) =>
  z.object({
    first_name: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(25, { message: t('validation.maxLength', { maxLength: 25 }) }),
    last_name: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(25, { message: t('validation.maxLength', { maxLength: 25 }) }),
    middle_name: z
      .string()
      .max(25, { message: t('validation.maxLength', { maxLength: 25 }) })
      .optional(),
    email: z
      .string({ message: t('validation.required') })
      .email({ message: t('validation.invalidEmail') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
    birthday: z.date({ message: t('validation.invalidDate') }),
    phone: z
      .string()
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) })
      .optional(),
    roles: z
      .array(z.string({ message: t('validation.required') }))
      .min(1, { message: t('validation.required') })
      .optional(),
    status: z
      .string({ message: t('validation.required') })
      .min(1, { message: t('validation.required') }),
    active_since: z.date({ message: t('validation.invalidDate') }),
    postcode: z
      .string()
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) })
      .optional(),
    city: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    address: z
      .string()
      .max(100, {
        message: t('validation.maxLength', { maxLength: 100 }),
      })
      .optional(),
    country: z
      .string()
      .max(100, {
        message: t('validation.maxLength', { maxLength: 100 }),
      })
      .optional(),
    salutation: z
      .string({ message: t('validation.required') })
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) }),
  });

// generate form types from zod validation schema
export type CreateUserInput = z.infer<ReturnType<typeof createUserSchema>>;

export const updateUserSchema = (t: (key: string, params?: any) => string) =>
  createUserSchema(t).partial();

export type UpdateUserInput = z.infer<ReturnType<typeof updateUserSchema>>;
