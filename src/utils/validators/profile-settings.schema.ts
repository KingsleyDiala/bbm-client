import { z } from 'zod';
import { TUser } from '@/data/api/helper/user';
import { extractRoleNames } from '@/utils/form-helpers';

// form zod validation schema
export const createProfileFormSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    email: z
      .string({ message: t('validation.required') })
      .email({ message: t('validation.invalidEmail') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
    alt_email: z
      .string({ message: t('validation.required') })
      .email({ message: t('validation.invalidEmail') })
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    roles: z.array(z.string()).optional(),
    bio: z.string().optional(),
    image: z
      .any()
      .refine(
        (files) => {
          if (!files || files.length === 0) return true;
          return files?.[0]?.size <= 5000000;
        },
        { message: t('validation.maxFileSize', { maxSize: '5MB' }) }
      )
      .refine(
        (files) => {
          if (!files || files.length === 0) return true;
          return [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/webp',
          ].includes(files?.[0]?.type);
        },
        { message: t('validation.invalidFileType') }
      )
      .optional(),
    alt_phone: z
      .string()
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) })
      .optional(),
  });

// generate form types from zod validation schema
export type ProfileFormTypes = z.infer<
  ReturnType<typeof createProfileFormSchema>
>;

export const defaultValues = (data?: TUser): ProfileFormTypes => {
  return {
    email: data?.email ?? '',
    roles: extractRoleNames(data?.roles),
    image: undefined,
    bio: data?.bio ?? '',
    alt_email: data?.alt_email ?? '',
    alt_phone: data?.alt_phone ?? '',
  };
};
