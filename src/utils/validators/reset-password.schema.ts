import { z } from 'zod';

// form zod validation schema
export const createResetPasswordSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      password: z
        .string()
        .min(1, { message: t('validation.required') })
        .min(8, { message: t('validation.minLength', { minLength: 8 }) }),
      confirmPassword: z
        .string()
        .min(1, { message: t('validation.required') }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('validation.passwordMismatch'),
      path: ['confirmPassword'], // Correct path for the confirmedPassword field
    });

// generate form types from zod validation schema
export type ResetPasswordSchema = z.infer<
  ReturnType<typeof createResetPasswordSchema>
>;

// Backward compatibility export - uses default empty translation function
export const resetPasswordSchema = createResetPasswordSchema(() => '');
