import { z } from 'zod';
import { messages } from '@/config/messages';
import { TrainingTestType } from '@/app/(dashboard)/fs-manager/pruefungsplaner/[[...id]]/form-default-values';

// form zod validation schema
export const addTestPlanSchema = z.object({
  type: z.nativeEnum(TrainingTestType, {
    errorMap: () => ({ message: messages.testTypeIsRequired }),
  }), // Replace with actual TrainingTestType enum values
  test_center: z.string().min(1, { message: messages.testCenterIsRequired }),
  date: z
    .date({
      required_error: messages.dateIsRequired,
      invalid_type_error: messages.dateIsRequired,
    })
    .min(new Date('1900-01-01'), { message: 'Date cannot be before 1900' }), // Adjust the minimum date as needed
  status: z.string().min(1, { message: messages.statusIsRequired }).optional(),
  seats_available: z
    .string()
    .min(1, { message: messages.seatsAvailableIsRequired }),
  seats_booked: z.number().optional(),
  classes: z.array(z.string()).min(1, { message: messages.classIsRequired }),
  notes: z.string().optional(),
});

// generate form types from zod validation schema
export type addTestPlanInput = z.infer<typeof addTestPlanSchema>;
