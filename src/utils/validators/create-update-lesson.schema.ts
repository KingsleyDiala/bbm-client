import { z } from 'zod';
import { isAfter, isBefore } from 'date-fns';
import { messages } from '@/config/messages';

export const addUpdateTrainingLessonSchema = z
  .object({
    chapter_id: z
      .array(z.string({ required_error: messages.chapterIsRequired }))
      .min(1, { message: messages.chapterIsRequired }),
    students_id: z
      .array(z.string({ required_error: messages.studentIsRequired }))
      .optional(),
    instructor_id: z
      .string()
      .min(1, { message: messages.drivingInstructorIsRequired }),
    start: z.date({ message: messages.startDateAndTimeIsRequired }),
    end: z.date({ message: messages.endDateAndTimeIsRequired }),
    date: z.date({ message: messages.dateIsRequired }),
    description: z
      .string()
      .max(2000, { message: `${messages.maxLengthExceeded} (2000)` })
      .optional(),
  })
  .refine((data) => isBefore(data.start, data.end), {
    message:
      'Enddatum und -uhrzeit können nicht vor Startdatum und -uhrzeit liegen.',
    path: ['end'],
  })
  .refine((data) => isAfter(data.end, data.start), {
    message:
      'Startdatum und -uhrzeit können nicht vor Enddatum und -uhrzeit liegen.',
    path: ['start'],
  });

export type AddUpdateTrainingLessonInput = z.infer<
  typeof addUpdateTrainingLessonSchema
>;
