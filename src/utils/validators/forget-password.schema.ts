import { z } from 'zod';

// form zod validation schema
export const createForgetPasswordSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    email: z
      .string()
      .min(1, { message: t('validation.required') })
      .email({ message: t('validation.invalidEmail') }),
  });

// generate form types from zod validation schema
export type ForgetPasswordSchema = z.infer<
  ReturnType<typeof createForgetPasswordSchema>
>;

// Backward compatibility export - uses default empty translation function
export const forgetPasswordSchema = createForgetPasswordSchema(() => '');
