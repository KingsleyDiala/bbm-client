import { z } from 'zod';

// form zod validation schema
export const createAddBranchSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    name: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
    address: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(80, { message: t('validation.maxLength', { maxLength: 80 }) }),
    additional_address: z
      .string()
      .max(80, { message: t('validation.maxLength', { maxLength: 80 }) })
      .optional(),
    city: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    postcode: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(5, { message: t('validation.maxLength', { maxLength: 5 }) }),
    country: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    phone: z
      .string()
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) })
      .optional(),
    email: z
      .string()
      .email({ message: t('validation.invalidEmail') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    owner_name: z
      .string()
      .max(200, { message: t('validation.maxLength', { maxLength: 200 }) })
      .optional(),
    latitude: z.coerce
      .number()
      .min(-90)
      .max(90)
      .optional()
      .nullable(),
    longitude: z.coerce
      .number()
      .min(-180)
      .max(180)
      .optional()
      .nullable(),
    is_main: z.boolean().optional(),
    opening_hours_weekday: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    opening_hours_saturday: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    opening_hours_sunday: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    opening_hours: z.array(
      z.object({
        day: z.number().min(0).max(6),
        is_open: z.boolean(),
        slots: z.array(z.object({
          open: z.string(),
          close: z.string(),
        })),
        by_appointment: z.boolean().optional(),
      })
    ).optional().nullable(),
    is_active: z.boolean(),
  });

// generate form types from zod validation schema
export type addBranchInput = z.infer<ReturnType<typeof createAddBranchSchema>>;

/**
 * @deprecated Use addBranchInput instead. This type name contains a typo and will be removed in a future version.
 */
export type addBrachInput = addBranchInput;

// Backward compatibility export
export const addBranchSchema = createAddBranchSchema((key: string) => key);
