import { z } from 'zod';

export const createInstructorFormSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    // Personal Info
    salutation: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) }),
    first_name: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    last_name: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    middle_name: z
      .string()
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) })
      .optional(),
    email: z
      .string()
      .min(1, { message: t('validation.required') })
      .email({ message: t('validation.invalidEmail') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
    telephone: z.coerce
      .string()
      .min(10, { message: t('validation.minLength', { minLength: 10 }) })
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) }),
    address: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(80, { message: t('validation.maxLength', { maxLength: 80 }) }),
    postcode: z.coerce
      .string()
      .min(5, { message: t('validation.minLength', { minLength: 5 }) })
      .max(6, { message: t('validation.maxLength', { maxLength: 6 }) }),
    city: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    country: z
      .string()
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) })
      .min(1, { message: t('validation.required') }),
    birthday: z
      .date()
      .min(new Date('1900-01-01T23:00:00.000Z'))
      .or(z.string().min(1, { message: t('validation.required') })),
    languages: z.array(z.string()).optional(),
    branch_ids: z.array(z.string()).optional(),
    active_since: z.date().optional().nullable(),
    active_till: z.date().optional().nullable(),
    also_active_at: z
      .string()
      .max(50, {
        message: t('validation.maxLength', { maxLength: 50 }),
      })
      .optional(),

    // Training Info
    classes: z.array(z.string()).min(1, { message: t('validation.required') }),
    vehicles: z.array(z.string()).min(1, { message: t('validation.required') }),
    image_id: z.any().optional(),
    additional_info: z
      .string()
      .max(500, {
        message: t('validation.maxLength', { maxLength: 500 }),
      })
      .optional(),
    new_image: z
      .instanceof(File)
      .refine((file) => file?.type?.startsWith('image/'), {
        message: t('validation.invalidFormat'),
      })
      .optional(),
    website_visible: z.boolean().optional(),
  }).refine(
    (data) => {
      if (data.active_since && data.active_till) {
        return data.active_till >= data.active_since;
      }
      return true;
    },
    {
      message: t('validation.activeTillBeforeActiveSince'),
      path: ['active_till'],
    }
  );

export type CreateInstructorInput = z.infer<
  ReturnType<typeof createInstructorFormSchema>
>;
