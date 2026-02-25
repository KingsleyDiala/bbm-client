import { z } from 'zod';
import { TrainingTestType } from '@/app/(dashboard)/fs-manager/exam-planner/[[...id]]/form-default-values';

// form zod validation schema
export const createAddTestPlanSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    type: z.nativeEnum(TrainingTestType, {
      errorMap: () => ({ message: t('validation.required') }),
    }), // Replace with actual TrainingTestType enum values
    test_center: z.string().min(1, { message: t('validation.required') }),
    date: z
      .date({
        required_error: t('validation.required'),
        invalid_type_error: t('validation.invalidDate'),
      })
      .min(new Date('1900-01-01'), { message: t('validation.pastDate') }), // Adjust the minimum date as needed
    status: z
      .string()
      .min(1, { message: t('validation.required') })
      .optional(),
    seats_available: z.number().min(1, { message: t('validation.required') }),
    seats_booked: z.number().optional(),
    classes: z.array(z.string()).min(1, { message: t('validation.required') }),
    branches: z.array(z.string()).optional(),
    notes: z.string().optional(),
  });

// generate form types from zod validation schema
export type addTestPlanInput = z.infer<
  ReturnType<typeof createAddTestPlanSchema>
>;
