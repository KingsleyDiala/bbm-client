import { z } from 'zod';

// form zod validation schema
export const createAddVehicleSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    name: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(100, {
        message: t('validation.maxLength', { maxLength: 100 }),
      }),
    license_plate: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) }),
    chassis_no: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
    transmission: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) }),
    // Other fields from the Vehicle model
    driving_instructors: z.array(z.string()).optional(),
    classes: z
      .array(z.string())
      .min(0, { message: t('validation.required') }),
    status: z.string().min(1, { message: t('validation.required') }),
  });

// generate form types from zod validation schema
export type addVehicleInput = z.infer<
  ReturnType<typeof createAddVehicleSchema>
>;
