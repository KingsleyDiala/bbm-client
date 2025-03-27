import { z } from 'zod';
import { TrainingTestType } from '../../../pruefungsplaner/[[...id]]/form-default-values';
import { messages } from '@/config/messages';

const SelectFieldsSchema = z
  .object({
    start_date: z.date({
      message: messages.dateIsRequired,
    }),
    time: z.date({
      message: messages.startTimeIsRequired,
    }),
    type: z.nativeEnum(TrainingTestType, {
      message: messages.testTypeIsRequired,
    }),
    instructor: z.string().optional(),
    vehicle: z.string().optional(),
  })
  .refine(
    (data) => {
      // Validate that 'instructor' is provided if 'type' is 'Practical'
      if (data.type === TrainingTestType.Practical) {
        return !!data.instructor;
      }

      // Validate that 'vehicle' is provided if 'instructor' is 'provided
      if (data.vehicle) {
        return !!data.vehicle;
      }

      return true;
    },
    {
      message: messages.drivingInstructorIsRequired,
      path: ['instructor'], // Point the error at the instructor field
    }
  );

export default SelectFieldsSchema;

// generate form types from zod validation schema
export type addTestInput = z.infer<typeof SelectFieldsSchema>;
