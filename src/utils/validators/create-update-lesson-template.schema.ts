import { z } from 'zod';

export const createUpdateLessonTemplateSchema = (
  t: (key: string, values?: Record<string, any>) => string
) =>
  z.object({
    name: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(200, {
        message: t('validation.maxLength', { maxLength: 200 }),
      }),
    description: z
      .string()
      .max(1000, {
        message: t('validation.maxLength', { maxLength: 1000 }),
      })
      .optional(),
    duration_minutes: z
      .number({ required_error: t('validation.required') })
      .int({ message: t('validation.invalidNumber') })
      .positive({ message: t('validation.minValue', { min: 1 }) })
      .max(600, {
        message: t('validation.maxValue', { max: 600 }),
      }),
    chapter_ids: z.array(z.string()).optional().default([]),
    instructor_id: z.string().optional(),
  });

export type CreateUpdateLessonTemplateInput = z.infer<
  ReturnType<typeof createUpdateLessonTemplateSchema>
>;
