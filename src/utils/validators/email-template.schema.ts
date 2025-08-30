import { z } from 'zod';

export const createEmailTemplateSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    name: z.string().min(1, { message: t('validation.required') }),
    email: z
      .string({ message: t('validation.required') })
      .email({ message: t('validation.invalidEmail') }),
  });

// generate form types from zod validation schema
export type EmailTemplateInput = z.infer<
  ReturnType<typeof createEmailTemplateSchema>
>;

// Backward compatibility export
export const emailTemplateSchema = createEmailTemplateSchema(
  (key: string) => key
);
