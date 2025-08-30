import { z } from 'zod';

// form zod validation schema
export const createLoginSchema = (t: (key: string, params?: any) => string) =>
  z.object({
    email: z
      .string()
      .min(1, { message: t('validation.required') })
      .email({ message: t('validation.invalidEmail') }),
    password: z.string().min(1, { message: t('validation.required') }),
    rememberMe: z.boolean().optional(),
  });

// generate form types from zod validation schema
export type LoginSchema = z.infer<ReturnType<typeof createLoginSchema>>;

// Backward compatibility export - uses default empty translation function
export const loginSchema = createLoginSchema(() => '');
