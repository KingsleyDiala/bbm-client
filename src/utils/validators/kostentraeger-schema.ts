import { z } from 'zod';

// form zod validation schema
export const createAddBenefactorSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, { message: t('validation.required') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
    address: z
      .string()
      .trim()
      .min(1, { message: t('validation.required') })
      .max(80, { message: t('validation.maxLength', { maxLength: 80 }) }),
    additional_address: z
      .string()
      .trim()
      .max(80, { message: t('validation.maxLength', { maxLength: 80 }) })
      .nullable(),
    city: z
      .string()
      .trim()
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    postcode: z
      .string()
      .trim()
      .min(1, { message: t('validation.required') })
      .max(5, { message: t('validation.maxLength', { maxLength: 5 }) }),
    telephone: z
      .string()
      .trim()
      .min(1, { message: t('validation.required') })
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) }),
    telephone_office: z
      .string()
      .trim()
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) })
      .optional(),
    email: z
      .string()
      .trim()
      .email({ message: t('validation.invalidEmail') })
      .min(1, { message: t('validation.required') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
    info: z
      .string()
      .trim()
      .max(200, {
        message: t('validation.maxLength', { maxLength: 200 }),
      })
      .nullable(),
    branch_ids: z
      .array(z.string().min(1))
      .min(1, { message: t('validation.required') }),
    payment_method_ids: z
      .array(z.string().min(1))
      .min(1, { message: t('validation.required') }),
    company_registration: z
      .string()
      .trim()
      .max(100, { message: t('validation.maxLength', { maxLength: 100 }) })
      .nullable()
      .optional(),
    contact_person: z
      .string()
      .trim()
      .max(100, { message: t('validation.maxLength', { maxLength: 100 }) })
      .nullable()
      .optional(),
    vat_number: z
      .string()
      .trim()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .nullable()
      .optional(),
    send_monthly_statements: z.boolean().optional(),
    statement_email: z
      .string()
      .trim()
      .email({ message: t('validation.invalidEmail') })
      .nullable()
      .optional(),
  });

// generate form types from zod validation schema
export type addBenefactorInput = z.infer<
  ReturnType<typeof createAddBenefactorSchema>
>;
