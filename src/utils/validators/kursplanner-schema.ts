import { z } from 'zod';
import { messages } from '@/config/messages';

// form zod validation schema
export const addCourseSchema = z.object({
  name: z.string().min(1, { message: messages.kursplannerNameIsRequired }).max(100, { message: messages.maxLength }),
  description: z.string().max(1000, { message: messages.maxLength }).optional(),
  start_date: z.date().min(new Date(), { message: messages.startDateIsRequired }).or(z.string().min(1, { message: messages.startDateIsRequired })),
  end_date: z.date().min(new Date(), { message: messages.endDateIsRequired }).or(z.string().min(1, { message: messages.endDateIsRequired })),
  max_participants: z.string().min(1, { message: messages.maxParticipantsIsRequired }),
  overbooking: z.boolean().optional(),
  bookable_online: z.boolean().optional(),
  classes: z.array(z.string()).min(1, { message: messages.classIsRequired }),
});

// generate form types from zod validation schema
export type addCourseInput = z.infer<typeof addCourseSchema>;
