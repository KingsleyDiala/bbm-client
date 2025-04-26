import { z } from 'zod';
import { messages } from '@/config/messages';

// form zod validation schema
export const addCourseSchema = z
  .object({
    name: z
      .string()
      .min(1, { message: messages.kursplannerNameIsRequired })
      .max(100, { message: messages.maxLength }),
    branch_id: z
      .string()
      .min(1, { message: messages.branchIsRequired })
      .max(100, { message: messages.maxLength }),
    description: z
      .string()
      .max(2000, { message: messages.maxLength })
      .optional(),
    start_date: z
      .date()
      .or(z.string().min(1, { message: messages.startDateIsRequired })),
    end_date: z
      .date()
      .or(z.string().min(1, { message: messages.endDateIsRequired })),
    max_participants: z
      .number()
      .min(1, { message: messages.maxParticipantsIsRequired })
      .optional(),
    overbooking: z.boolean().optional(),
    bookable_online: z.boolean().optional(),
    classes: z.array(z.string()).min(1, { message: messages.classIsRequired }),
    students: z.array(z.string()).optional(),
  })
  .refine(
    (data) =>
      data.overbooking ||
      !data.students ||
      !data.max_participants ||
      data.students.length <= data.max_participants,
    {
      message:
        'Der ausgewählten Teilnehmer darf die maximale Teilnehmerzahl nicht überschreiten, es sei denn, Überbuchung ist aktiviert.',
      path: ['students'],
    }
  );

// generate form types from zod validation schema
export type addCourseInput = z.infer<typeof addCourseSchema>;
