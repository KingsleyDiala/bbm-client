import { z } from 'zod';
import { messages } from '@/config/messages';
import { DrivingAppointmentTypes } from 'store/fs-manager/types';

const SelectFieldsSchema = z.object({
  start_date: z.date({
    message: messages.dateIsRequired,
  }),
  time: z
    .string({
      message: messages.invalidType,
    })
    .min(1, { message: messages.timeIsRequired }),
  type: z.nativeEnum(DrivingAppointmentTypes, {
    message: messages.invalidValue,
  }),
  instructor: z
    .string()
    .min(1, { message: messages.drivingInstructorIsRequired }),
  vehicle: z.string().min(1, { message: messages.vehicleIsRequired }),
  units: z.number().min(1, { message: messages.required }),
  email_invoice: z.boolean(),
});

export default SelectFieldsSchema;

// generate form types from zod validation schema
export type addTestInput = z.infer<typeof SelectFieldsSchema>;
