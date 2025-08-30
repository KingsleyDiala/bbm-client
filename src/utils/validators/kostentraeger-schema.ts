import { z } from 'zod';

// form zod validation schema
export const createAddBenefactorSchema = (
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
      .nullable(),
    city: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    postcode: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(5, { message: t('validation.maxLength', { maxLength: 5 }) }),
    telephone: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) }),
    telephone_office: z
      .string()
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) })
      .optional(),
    email: z
      .string()
      .email({ message: t('validation.invalidEmail') })
      .min(1, { message: t('validation.required') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
    info: z
      .string()
      .max(200, {
        message: t('validation.maxLength', { maxLength: 200 }),
      })
      .nullable(),
    branch_id: z
      .string()
      .min(1, { message: t('validation.required') })
      .nullable(),
    payment_method_id: z
      .string()
      .min(1, { message: t('validation.required') }),
  });

// generate form types from zod validation schema
export type addBenefactorInput = z.infer<
  ReturnType<typeof createAddBenefactorSchema>
>;
