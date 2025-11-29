import { z } from 'zod';
import { messages } from '@/config/messages';
import { differenceInMilliseconds, isAfter, isBefore } from 'date-fns';

const SelectFieldsSchema = z
  .object({
    start: z.date({
      message: messages.startDateAndTimeIsRequired,
    }),
    end: z.date({
      message: messages.endDateAndTimeIsRequired,
    }),
    date: z.date({
      message: messages.dateIsRequired,
    }),
    product_id: z.string().min(1, { message: messages.driveTypeIsRequired }),
    instructor: z
      .string({
        invalid_type_error: messages.drivingInstructorIsRequired,
        required_error: messages.drivingInstructorIsRequired,
      })
      .min(1, { message: messages.drivingInstructorIsRequired })
      .optional(),
    student: z
      .string({
        invalid_type_error: messages.studentIsRequired,
        required_error: messages.studentIsRequired,
      })
      .min(1, { message: messages.studentIsRequired })
      .optional(),
    vehicle: z
      .string({
        invalid_type_error: messages.vehicleIsRequired,
        required_error: messages.vehicleIsRequired,
      })
      .min(1, { message: messages.vehicleIsRequired }),
    units: z.number().optional(),
    email_invoice: z.boolean(),
    class: z.string().min(5, { message: messages.classIsRequired }),
  })
  .refine(
    (data) => {
      return isAfter(data.end, data.start);
    },
    {
      message: messages.endDateMustBeAfterStartDate,
      path: ['end'],
    }
  )
  .refine((data) => isBefore(data.start, data.end), {
    message: messages.startDateMustBeBeforeEndDate,
    path: ['start'],
  })
  .refine(
    (data) => {
      const milliseconds = differenceInMilliseconds(data.end, data.start);
      const minutes = Math.round(milliseconds / (1000 * 60)); // Convert to minutes and round
      return minutes % 45 === 0;
    },
    {
      message: messages.timeMustBeMultipleOf45Minutes,
      path: ['start'], // Or ['start'] depending on which field you want the error to appear on
    }
  )
  .refine(
    (data) => {
      const milliseconds = differenceInMilliseconds(data.end, data.start);
      const minutes = Math.round(milliseconds / (1000 * 60)); // Convert to minutes and round
      return minutes % 45 === 0;
    },
    {
      message: messages.timeMustBeMultipleOf45Minutes,
      path: ['end'], // Or ['start'] depending on which field you want the error to appear on
    }
  );

export default SelectFieldsSchema;

// Generate form types from Zod validation schema
export type AddTestInput = z.infer<typeof SelectFieldsSchema>;
