import { z } from 'zod';

// form zod validation schema
export const createSignUpSchema = (t: (key: string, params?: any) => string) =>
  z
    .object({
      firstName: z.string().min(1, { message: t('validation.required') }),
      lastName: z.string().optional(),
      email: z
        .string()
        .min(1, { message: t('validation.required') })
        .email({ message: t('validation.invalidEmail') }),
      password: z
        .string()
        .min(1, { message: t('validation.required') })
        .min(8, { message: t('validation.minLength', { minLength: 8 }) }),
      confirmPassword: z.string().min(1, { message: t('validation.required') }),
      entityType: z.enum(['USER', 'STUDENT', 'INSTRUCTOR'] as const),
      isAgreed: z.boolean(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('validation.passwordMismatch'),
      path: ['confirmPassword'],
    });

// generate form types from zod validation schema
export type SignUpSchema = z.infer<ReturnType<typeof createSignUpSchema>>;

// Backward compatibility export - uses default empty translation function
export const signUpSchema = createSignUpSchema(() => '');
