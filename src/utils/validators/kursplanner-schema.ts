import { z } from 'zod';

// form zod validation schema
export const createAddCourseSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      name: z
        .string()
        .min(1, { message: t('validation.required') })
        .max(100, {
          message: t('validation.maxLength', { maxLength: 100 }),
        }),
      branch_id: z
        .string()
        .min(1, { message: t('validation.required') })
        .max(100, {
          message: t('validation.maxLength', { maxLength: 100 }),
        }),
      description: z
        .string()
        .max(2000, {
          message: t('validation.maxLength', { maxLength: 2000 }),
        })
        .optional(),
      start_date: z
        .date()
        .or(z.string().min(1, { message: t('validation.required') })),
      end_date: z
        .date()
        .or(z.string().min(1, { message: t('validation.required') })),
      max_participants: z
        .number()
        .min(1, { message: t('validation.minValue', { min: 1 }) })
        .optional(),
      overbooking: z.boolean().optional(),
      bookable_online: z.boolean().optional(),
      classes: z
        .array(z.string())
        .min(1, { message: t('validation.required') }),
      students: z.array(z.string()).optional(),
    })
    .refine(
      (data) =>
        data.overbooking ||
        !data.students ||
        !data.max_participants ||
        data.students.length <= data.max_participants,
      {
        message: t('validation.maxParticipantsExceeded'),
        path: ['students'],
      }
    );

// generate form types from zod validation schema
export type addCourseInput = z.infer<ReturnType<typeof createAddCourseSchema>>;
