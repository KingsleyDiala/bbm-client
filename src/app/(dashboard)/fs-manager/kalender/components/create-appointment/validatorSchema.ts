import { z } from 'zod';
import { messages } from '@/config/messages';
import { DrivingAppointmentTypes } from 'store/fs-manager/types';

const today = new Date();

const SelectFieldsSchema = z.object({
  start: z
    .date({
      message: messages.startDateAndTimeIsRequired,
      invalid_type_error: messages.startDateAndTimeIsRequired,
    })
    .min(today, { message: 'Datum darf nicht in der Vergangenheit liegen' })
    .max(new Date(today.getFullYear() + 1, 11, 31), {
      message: 'Datum darf maximal ein Jahr in der Zukunft liegen',
    }),
  end: z
    .date({ invalid_type_error: messages.startDateAndTimeIsRequired })
    .min(today, { message: 'Datum darf nicht in der Vergangenheit liegen' })
    .max(new Date(today.getFullYear() + 1, 11, 31), {
      message: 'Datum darf maximal ein Jahr in der Zukunft liegen',
    }),
  type: z.nativeEnum(DrivingAppointmentTypes, {
    message: messages.driveTypeIsRequired,
  }),
  instructor: z
    .string()
    .min(1, { message: messages.drivingInstructorIsRequired }),
  student: z.string().min(1, { message: messages.studentIsRequired }),
  vehicle: z.string().min(1, { message: messages.vehicleIsRequired }),
  units: z.number().min(1, { message: messages.mustBePositive }),
  email_invoice: z.boolean(),
});

export default SelectFieldsSchema;

// generate form types from zod validation schema
export type addTestInput = z.infer<typeof SelectFieldsSchema>;
