import { z } from 'zod';

// ============ STEP ENUM ============

export enum InstructorRegistrationStep {
  Photo = 0,
  Personal = 1,
  Training = 2,
  Review = 3,
}

// ============ STEP DEFINITIONS ============

export const INSTRUCTOR_STEPS = [
  {
    id: 0,
    key: 'photo',
    labelKey: 'instructorRegistration.steps.photo',
  },
  {
    id: 1,
    key: 'personal',
    labelKey: 'instructorRegistration.steps.personal',
  },
  {
    id: 2,
    key: 'training',
    labelKey: 'instructorRegistration.steps.training',
  },
  {
    id: 3,
    key: 'review',
    labelKey: 'instructorRegistration.steps.review',
  },
] as const;

// ============ ZOD SCHEMAS ============

export const createPhotoSchema = (t: (key: string, params?: any) => string) =>
  z.object({
    image_id: z.any().optional(),
    new_image: z
      .instanceof(File)
      .refine((file) => file?.type?.startsWith('image/'), {
        message: t('validation.invalidFormat'),
      })
      .optional(),
  });

export const createPersonalSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    salutation: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) }),
    first_name: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    last_name: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    middle_name: z
      .string()
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) })
      .optional(),
    email: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .email({ message: t('validation.invalidEmail') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
    telephone: z.coerce
      .string({ required_error: t('validation.required') })
      .min(10, { message: t('validation.minLength', { minLength: 10 }) })
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) }),
    address: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(80, { message: t('validation.maxLength', { maxLength: 80 }) }),
    postcode: z.coerce
      .string({ required_error: t('validation.required') })
      .min(5, { message: t('validation.minLength', { minLength: 5 }) })
      .max(6, { message: t('validation.maxLength', { maxLength: 6 }) }),
    city: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    country: z
      .string({ required_error: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) })
      .min(1, { message: t('validation.required') }),
    birthday: z
      .date({ required_error: t('validation.required') })
      .min(new Date('1900-01-01T23:00:00.000Z')),
    languages: z.array(z.string()).optional(),
  });

export const createTrainingSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    classes: z.array(z.string()).min(1, { message: t('validation.required') }),
    vehicles: z.array(z.string()).min(1, { message: t('validation.required') }),
    branch_ids: z.array(z.string()).optional(),
    active_since: z.date().optional().nullable(),
    active_till: z.date().optional().nullable(),
    also_active_at: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    additional_info: z
      .string()
      .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
      .optional(),
    website_visible: z.boolean().optional(),
  });

// Combined schema for full form validation
export const createFullInstructorSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    photo: createPhotoSchema(t),
    personal: createPersonalSchema(t),
    training: createTrainingSchema(t),
  });

// ============ TYPES ============

export type PhotoSchemaType = z.infer<ReturnType<typeof createPhotoSchema>>;
export type PersonalSchemaType = z.infer<
  ReturnType<typeof createPersonalSchema>
>;
export type TrainingSchemaType = z.infer<
  ReturnType<typeof createTrainingSchema>
>;
export type FullInstructorSchemaType = z.infer<
  ReturnType<typeof createFullInstructorSchema>
>;

// ============ SELECT OPTION TYPE ============

export interface SelectOption {
  name: string;
  value: string;
  category?: string;
}
