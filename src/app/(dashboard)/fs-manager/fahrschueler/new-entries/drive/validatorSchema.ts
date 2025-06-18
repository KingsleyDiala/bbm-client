import { z } from 'zod';
import { messages } from '@/config/messages';
import { DrivingAppointmentTypes } from 'store/fs-manager/types';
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
    type: z.nativeEnum(DrivingAppointmentTypes, {
      message: messages.invalidValue,
    }),
    instructor: z
      .string({
        invalid_type_error: messages.drivingInstructorIsRequired,
        required_error: messages.drivingInstructorIsRequired,
      })
      .min(1, { message: messages.drivingInstructorIsRequired }),
    vehicle: z
      .string({
        invalid_type_error: messages.vehicleIsRequired,
        required_error: messages.vehicleIsRequired,
      })
      .min(1, { message: messages.vehicleIsRequired }),
    units: z.number().optional(),
    email_invoice: z.boolean(),
  })
  .refine(
    (data) => {
      return isAfter(data.end, data.start);
    },
    {
      message: 'Das Enddatum darf nicht vor dem Startdatum liegen.',
      path: ['end'],
    }
  )
  .refine((data) => isBefore(data.start, data.end), {
    message: 'Das Startdatum darf nicht nach dem Startdatum liegen.',
    path: ['start'],
  })
  .refine(
    (data) => {
      const milliseconds = differenceInMilliseconds(data.end, data.start);
      const minutes = Math.round(milliseconds / (1000 * 60)); // Convert to minutes and round
      return minutes % 45 === 0;
    },
    {
      message: 'Die Zeitspanne muss ein Vielfaches von 45 Minuten betragen.',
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
      message: 'Die Zeitspanne muss ein Vielfaches von 45 Minuten betragen.',
      path: ['end'], // Or ['start'] depending on which field you want the error to appear on
    }
  );

export default SelectFieldsSchema;

// Generate form types from Zod validation schema
export type AddTestInput = z.infer<typeof SelectFieldsSchema>;
