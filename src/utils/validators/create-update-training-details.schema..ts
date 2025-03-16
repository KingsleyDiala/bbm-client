import { z } from 'zod';
import { messages } from '@/config/messages';

const trueSchema = z.object({
  duplicate_class_details: z.literal(true),
  duplicate_class_id: z
    .string({ required_error: messages.classIsRequired })
    .min(1, { message: messages.classIsRequired }),
  class_id: z.string().min(1, { message: messages.classIsRequired }),
  type: z
    .string()
    .min(1, { message: messages.driveTypeIsRequired })
    .max(25, { message: messages.maxLength })
    .transform((val) => val.trim())
    .optional(),
  mandatory_hours: z
    .number({ message: messages.mandatoryHoursIsRequired })
    .optional(),
  mins_per_hour: z.number({ message: messages.minutesIsRequired }).optional(),
});

const falseSchema = z.object({
  duplicate_class_details: z.literal(false),
  type: z
    .string({ required_error: messages.driveTypeIsRequired })
    .min(1, { message: messages.driveTypeIsRequired })
    .max(25, { message: messages.maxLength })
    .transform((val) => val.trim()),
  class_id: z
    .string({ required_error: messages.classIsRequired })
    .min(1, { message: messages.classIsRequired }),
  mandatory_hours: z.number({ message: messages.mandatoryHoursIsRequired }),
  duplicate_class_id: z
    .string()
    .min(1, { message: messages.classIsRequired })
    .optional(),
  mins_per_hour: z.number({ message: messages.minutesIsRequired }),
});

export const addUpdateTrainingDetailSchema = z.discriminatedUnion(
  'duplicate_class_details',
  [trueSchema, falseSchema]
);

export type AddUpdateTrainingDetailInput = z.infer<
  typeof addUpdateTrainingDetailSchema
>;
