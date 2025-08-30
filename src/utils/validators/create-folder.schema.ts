import { z } from 'zod';

// form zod validation schema
export const createFolderSchema = (t: (key: string, params?: any) => string) =>
  z.object({
    name: z
      .string()
      .min(1, { message: t('validation.required') })
      .min(3, { message: t('validation.minLength', { minLength: 3 }) }),
  });

// generate form types from zod validation schema
export type CreateFolderInput = z.infer<ReturnType<typeof createFolderSchema>>;
