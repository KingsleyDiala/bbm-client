import { z } from 'zod';
import { messages } from '@/config/messages';
import { DrivingAppointmentTypes } from 'store/fs-manager/types';

const SelectFieldsSchema = z.object({
  start: z.date({
    message: messages.startDateAndTimeIsRequired,
    required_error: messages.startDateAndTimeIsRequired,
    invalid_type_error: messages.invalidType,
  }),
  end: z.date({
    message: messages.endDateAndTimeIsRequired,
    required_error: messages.endDateAndTimeIsRequired,
    invalid_type_error: messages.invalidType,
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
