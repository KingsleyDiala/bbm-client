import { z } from 'zod';

// form zod validation schema
export const createPasswordFormSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      currentPassword: z
        .string()
        .min(1, { message: t('validation.required') }),
      newPassword: z
        .string()
        .min(1, { message: t('validation.required') })
        .min(8, { message: t('validation.minLength', { minLength: 8 }) }),
      confirmedPassword: z
        .string()
        .min(1, { message: t('validation.required') }),
    })
    .refine((data) => data.newPassword === data.confirmedPassword, {
      message: t('validation.passwordMismatch'),
      path: ['confirmedPassword'], // Correct path for the confirmedPassword field
    })
    .refine((data) => data.newPassword !== data.currentPassword, {
      message: t('validation.passwordMismatch'), // Using existing translation key
      path: ['newPassword'],
    });

// generate form types from zod validation schema
export type PasswordFormTypes = z.infer<
  ReturnType<typeof createPasswordFormSchema>
>;

// Backward compatibility export
export const passwordFormSchema = createPasswordFormSchema(
  (key: string) => key
);
