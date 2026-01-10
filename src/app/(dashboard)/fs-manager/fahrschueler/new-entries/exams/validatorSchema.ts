import { z } from 'zod';
import { ExamType } from '@/types/student-exam';
import { messages } from '@/config/messages';

const SelectFieldsSchema = z
  .object({
    start_date: z.date({
      message: messages.dateIsRequired,
    }),
    time: z.date({
      message: messages.startTimeIsRequired,
    }),
    type: z.nativeEnum(ExamType, {
      message: messages.testTypeIsRequired,
    }),
    class_id: z.string().min(1, { message: messages.classIdIsRequired }),
    instructor: z.string().optional(),
    vehicle: z.string().optional(),
    examiner_name: z.string().max(100).optional(),
    notes: z.string().max(500).optional(),
  })
  .refine(
    (data) => {
      // Validate that 'instructor' is provided if 'type' is 'Practical'
      if (data.type === ExamType.PRACTICAL) {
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
