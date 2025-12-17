import { z } from 'zod';

/**
 * Credit Rule Types enum values
 */
export const CREDIT_TYPES = [
  'REDUCE_HOURS',
  'REDUCE_PERCENT',
  'WAIVE',
] as const;
export type CreditType = (typeof CREDIT_TYPES)[number];

/**
 * Training Types enum values
 */
export const TRAINING_TYPES = [
  'THEORY',
  'PRACTICAL',
  'SIMULATOR',
  'SPECIAL_HIGHWAY',
  'SPECIAL_RURAL',
  'SPECIAL_NIGHT',
  'BASIC_DRIVING_TASK',
  'PRACTICE_TYPE1',
  'PRACTICE_TYPE2',
  'MANUAL_TRANSMISSION',
  'MANUAL_COMPETENCY',
  'OBSERVATION',
  'PRACTICAL_EXERCISE',
] as const;
export type TrainingType = (typeof TRAINING_TYPES)[number];

/**
 * Validation schema for creating/updating a credit rule
 */
export const createCreditRuleSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      source_class_id: z.string().min(1, { message: t('validation.required') }),
      target_class_id: z.string().min(1, { message: t('validation.required') }),
      training_type: z.enum(TRAINING_TYPES, {
        required_error: t('validation.required'),
      }),
      credit_type: z.enum(CREDIT_TYPES, {
        required_error: t('validation.required'),
      }),
      credit_value: z.coerce
        .number()
        .min(0, { message: t('validation.minValue', { min: 0 }) })
        .optional()
        .nullable(),
      min_months_held: z.coerce
        .number()
        .int({ message: t('validation.integer') })
        .min(0, { message: t('validation.minValue', { min: 0 }) })
        .optional()
        .nullable(),
      is_active: z.boolean(),
    })
    .superRefine((data, ctx) => {
      // credit_value is required for REDUCE_HOURS and REDUCE_PERCENT
      if (
        (data.credit_type === 'REDUCE_HOURS' ||
          data.credit_type === 'REDUCE_PERCENT') &&
        (data.credit_value === undefined ||
          data.credit_value === null ||
          data.credit_value <= 0)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.creditValueRequired'),
          path: ['credit_value'],
        });
      }

      // For REDUCE_PERCENT, credit_value must be <= 100
      if (data.credit_type === 'REDUCE_PERCENT' && data.credit_value) {
        if (data.credit_value > 100) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('validation.maxValue', { max: 100 }),
            path: ['credit_value'],
          });
        }
      }

      // Source and target class cannot be the same
      if (data.source_class_id === data.target_class_id) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.sameClassNotAllowed'),
          path: ['target_class_id'],
        });
      }
    });

// Generate form types from zod validation schema
export type CreditRuleInput = z.infer<
  ReturnType<typeof createCreditRuleSchema>
>;
