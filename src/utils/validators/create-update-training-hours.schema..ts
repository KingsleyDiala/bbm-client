import { z } from 'zod';

export const createAddUpdateTrainingHourSchema = (
  t: (key: string, params?: any) => string
) => {
  const trueSchema = z.object({
    duplicate_class_details: z.literal(true),
    duplicate_class_id: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') }),
    class_id: z.string().min(1, { message: t('validation.required') }),
    type: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(25, { message: t('validation.maxLength', { maxLength: 25 }) })
      .transform((val) => val.trim())
      .optional(),
    mandatory_hours: z
      .number({ message: t('validation.required') })
      .optional(),
    mins_per_hour: z
      .number({ message: t('validation.required') })
      .optional(),
  });

  const falseSchema = z.object({
    duplicate_class_details: z.literal(false),
    type: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .transform((val) => val.trim()),
    class_id: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') }),
    mandatory_hours: z.number({ message: t('validation.required') }),
    duplicate_class_id: z
      .string()
      .min(1, { message: t('validation.required') })
      .optional(),
    mins_per_hour: z.number({ message: t('validation.required') }),
  });

  return z.discriminatedUnion('duplicate_class_details', [
    trueSchema,
    falseSchema,
  ]);
};

export type AddUpdateTrainingHourInput = z.infer<
  ReturnType<typeof createAddUpdateTrainingHourSchema>
>;

// Backward compatibility export
export const addUpdateTrainingHourSchema = createAddUpdateTrainingHourSchema(
  (key: string) => key
);
