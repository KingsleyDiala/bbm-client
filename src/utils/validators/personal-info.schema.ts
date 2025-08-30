import { z } from 'zod';
import { TUser } from '@/data/api/helper/user';
import { parseDateValue, extractRoleNames } from '@/utils/form-helpers';

// form zod validation schema
export const createPersonalInfoFormSchema = (
  t: (key: string, params?: any) => string
) =>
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
    phone: z
      .string()
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) })
      .optional(),
    birthday: z.date().optional(),
    country: z
      .string()
      .max(100, {
        message: t('validation.maxLength', { maxLength: 100 }),
      })
      .optional(),
    salutation: z
      .string()
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) })
      .optional(),
    bio: z.string().optional(),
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
    roles: z.array(z.string()).optional(),
  });

// generate form types from zod validation schema
export type PersonalInfoFormTypes = z.infer<
  ReturnType<typeof createPersonalInfoFormSchema>
>;

// Backward compatibility export
export const personalInfoFormSchema = createPersonalInfoFormSchema(
  (key: string) => key
);

export const defaultValues = (value?: TUser): PersonalInfoFormTypes => {
  return {
    first_name: value?.first_name ?? '',
    last_name: value?.last_name ?? '',
    middle_name: value?.middle_name ?? '',
    email: value?.email ?? '',
    phone: value?.phone ?? '',
    birthday: parseDateValue(value?.birthday),
    country: value?.country ?? '',
    salutation: value?.salutation ?? '',
    bio: value?.bio ?? '',
    postcode: value?.postcode ?? '',
    city: value?.city ?? '',
    address: value?.address ?? '',
    roles: extractRoleNames(value?.roles),
  };
};
