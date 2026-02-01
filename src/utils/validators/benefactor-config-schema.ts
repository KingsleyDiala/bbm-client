import { z } from 'zod';
import { CoverageType } from '@/data/api/helper/fahrschule/credit-transaction-data';

/**
 * Validation schema for creating/updating a benefactor coverage configuration
 */
export const createBenefactorConfigSchema = (
  t: (key: string, params?: Record<string, unknown>) => string,
  context: {
    existingCoverageTotal: number;
    editingCoveragePercentage: number;
  }
) =>
  z
    .object({
      benefactor_id: z.string().min(1, { message: t('benefactorRequired') }),
      coverage_type: z.nativeEnum(CoverageType, {
        required_error: t('required'),
      }),
      coverage_percentage: z.coerce.number().nullable(),
      fixed_amount: z.coerce.number().nullable(),
      max_amount: z.coerce.number().min(0).nullable(),
      priority: z.coerce
        .number()
        .min(1, { message: t('minValue', { min: 1 }) }),
      valid_from: z.date({
        required_error: t('validFromRequired'),
        invalid_type_error: t('validFromRequired'),
      }),
      valid_until: z.date().nullable(),
      is_active: z.boolean(),
    })
    .superRefine((data, ctx) => {
      // Percentage type validation
      if (data.coverage_type === CoverageType.PERCENTAGE) {
        if (
          data.coverage_percentage === null ||
          data.coverage_percentage <= 0 ||
          data.coverage_percentage > 100
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('percentageRange'),
            path: ['coverage_percentage'],
          });
        } else {
          // Check if total coverage would exceed 100%
          const newTotal =
            context.existingCoverageTotal + (data.coverage_percentage || 0);
          const adjustedTotal = newTotal - context.editingCoveragePercentage;
          if (adjustedTotal > 100) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t('totalExceeds100'),
              path: ['coverage_percentage'],
            });
          }
        }
      }

      // Fixed amount type validation
      if (data.coverage_type === CoverageType.FIXED_AMOUNT) {
        if (data.fixed_amount === null || data.fixed_amount <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('fixedAmountPositive'),
            path: ['fixed_amount'],
          });
        }
      }

      // Valid until must be after valid from
      if (data.valid_from && data.valid_until) {
        if (data.valid_until <= data.valid_from) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('validUntilAfterFrom'),
            path: ['valid_until'],
          });
        }
      }
    });

/**
 * Form input type derived from the schema
 */
export type BenefactorConfigInput = z.infer<
  ReturnType<typeof createBenefactorConfigSchema>
>;
