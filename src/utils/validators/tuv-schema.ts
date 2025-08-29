import { z } from 'zod';

// form zod validation schema
export const createAddTuvSchema = (t: (key: string, params?: any) => string) =>
  z.object({
    name: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(100, {
        message: t('validation.maxLength', { maxLength: 100 }),
      }),
    address: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(80, { message: t('validation.maxLength', { maxLength: 80 }) }),
    postcode: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(6, { message: t('validation.maxLength', { maxLength: 6 }) }),
    city: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    is_active: z.boolean(),
    country: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
  });

// generate form types from zod validation schema
export type addTuvInput = z.infer<ReturnType<typeof createAddTuvSchema>>;
