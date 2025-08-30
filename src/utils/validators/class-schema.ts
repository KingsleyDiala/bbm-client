import { z } from 'zod';

// form zod validation schema
export const createAddClassSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    name: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(25, { message: t('validation.maxLength', { maxLength: 25 }) })
      .toUpperCase(),
    category: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(25, { message: t('validation.maxLength', { maxLength: 25 }) }),
    description: z
      .string()
      .max(100, {
        message: t('validation.maxLength', { maxLength: 100 }),
      })
      .optional(),
    is_active: z.boolean(),
  });

// generate form types from zod validation schema
export type addClassInput = z.infer<ReturnType<typeof createAddClassSchema>>;
