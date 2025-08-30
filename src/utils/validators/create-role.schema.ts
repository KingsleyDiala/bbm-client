import { z } from 'zod';

// form zod validation schema
export const createRoleSchema = (t: (key: string, params?: any) => string) =>
  z.object({
    roleName: z
      .string()
      .min(1, { message: t('validation.required') })
      .min(3, { message: t('validation.minLength', { minLength: 3 }) }),
    roleColor: z
      .object({
        r: z.number(),
        g: z.number(),
        b: z.number(),
        a: z.number(),
      })
      .optional(),
  });

// generate form types from zod validation schema
export type CreateRoleInput = z.infer<ReturnType<typeof createRoleSchema>>;
