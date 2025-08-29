import { z } from 'zod';
import { isAfter, isBefore } from 'date-fns';

export const createAddUpdateTrainingLessonSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      chapter_id: z
        .array(z.string({ required_error: t('validation.required') }))
        .min(1, { message: t('validation.required') }),
      students_id: z
        .array(z.string({ required_error: t('validation.required') }))
        .optional(),
      instructor_id: z
        .string()
        .min(1, { message: t('validation.required') }),
      start: z.date({ message: t('validation.invalidDate') }),
      end: z.date({ message: t('validation.invalidDate') }),
      date: z.date({ message: t('validation.invalidDate') }),
      description: z
        .string()
        .max(2000, {
          message: t('validation.maxLength', { maxLength: 2000 }),
        })
        .optional(),
    })
    .refine((data) => isBefore(data.start, data.end), {
      message: t('validation.endTimeMustBeAfterStartTime'),
      path: ['end'],
    })
    .refine((data) => isAfter(data.end, data.start), {
      message: t('validation.startTimeMustBeBeforeEndTime'),
      path: ['start'],
    });

export type AddUpdateTrainingLessonInput = z.infer<
  ReturnType<typeof createAddUpdateTrainingLessonSchema>
>;
