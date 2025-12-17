import { z } from 'zod';

export const createStudentFormSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    // Personal Info
    salutation: z
      .string({ message: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) }),
    title: z
      .string()
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) })
      .optional(),
    first_name: z
      .string({ message: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    last_name: z
      .string({ message: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    middle_name: z
      .string()
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) })
      .optional(),
    email: z
      .string({ message: t('validation.required') })
      .email({ message: t('validation.invalidEmail') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
    telephone: z.coerce
      .string({ message: t('validation.required') })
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
      .max(100, {
        message: t('validation.maxLength', { maxLength: 100 }),
      })
      .min(1, { message: t('validation.required') }),
    citizenship: z
      .string({ message: t('validation.required') })
      .max(100, {
        message: t('validation.maxLength', { maxLength: 100 }),
      })
      .min(2, { message: t('validation.minLength', { minLength: 2 }) }),
    birthday: z
      .date({
        required_error: t('validation.required'),
        message: t('validation.invalidDate'),
      })
      .min(new Date('1900-01-01T23:00:00.000Z')),
    place_of_birth: z
      .string()
      .min(2, { message: t('validation.minLength', { minLength: 2 }) })
      .max(25, { message: t('validation.maxLength', { maxLength: 25 }) }),
    language: z
      .string()
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) })
      .min(2, { message: t('validation.minLength', { minLength: 2 }) }),
    extra_personal_info: z
      .string()
      .max(5000, {
        message: t('validation.maxLength', { maxLength: 5000 }),
      })
      .optional(),
    extra_training_info: z
      .string()
      .max(5000, {
        message: t('validation.maxLength', { maxLength: 5000 }),
      })
      .optional(),

    // Training Info
    branch_id: z
      .string({ message: t('validation.required') })
      .min(1, { message: t('validation.required') }),
    registration_date: z
      .date({
        message: t('validation.invalidDate'),
        required_error: t('validation.required'),
      })
      .min(new Date('1900-01-01'))
      .optional(),
    // NOTE: Classes field has been moved to dedicated class management
    // Classes are now managed through separate endpoints after student creation
    // This field is kept optional for backward compatibility but should not be used for updates
    classes: z
      .array(z.string({ message: t('validation.required') }))
      .optional(),
    issue_type: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    courses: z
      .array(z.string())
      .min(1, { message: t('validation.required') })
      .optional(),
    price_list_id: z
      .string({ message: t('validation.required') })
      .min(1, { message: t('validation.required') }),
    payment_methods: z
      .array(z.string({ message: t('validation.required') }))
      .min(1, { message: t('validation.required') }),
    benefactors: z.array(z.string()).optional(),
    driving_instructors: z.array(z.string()).optional(),
    application_date: z.date().min(new Date('1900-01-01')).optional(),
    return_number: z
      .string()
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) })
      .optional(),
    test_center: z
      .string()
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) })
      .optional(),
    tuvs: z.array(z.string()).optional(),
    visual_aid: z.boolean().optional(),
    image_id: z.any().optional(),
    new_image: z
      .instanceof(File)
      .refine((file) => file?.type?.startsWith('image/'), {
        message: t('validation.invalidFileType'),
      })
      .optional(),
  });

export type CreateStudentInput = z.infer<
  ReturnType<typeof createStudentFormSchema>
>;
