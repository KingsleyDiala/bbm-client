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
    current_millage: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Number(val)), {
        message: t('validation.invalidNumber'),
      }),
    // Required fields
    driving_instructors: z.array(z.string()).optional(),
    classes: z.array(z.string()).min(0, { message: t('validation.required') }),
    status: z.string().min(1, { message: t('validation.required') }),
    // Optional vehicle details
    brand: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    model: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    vehicle_type: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    year: z
      .string()
      .max(4, { message: t('validation.maxLength', { maxLength: 4 }) })
      .optional()
      .refine(
        (val) =>
          !val ||
          (!isNaN(Number(val)) &&
            Number(val) >= 1900 &&
            Number(val) <= new Date().getFullYear() + 1),
        {
          message: t('validation.invalidYear'),
        }
      ),
    color: z
      .string()
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) })
      .optional(),
    vin: z
      .string()
      .max(17, { message: t('validation.maxLength', { maxLength: 17 }) })
      .optional(),
    fuel_type: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    seats: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: t('validation.invalidNumber'),
      }),
    // Date fields
    registration_date: z.string().optional(),
    next_inspection_date: z.string().optional(),
    insurance_expiry: z.string().optional(),
    purchase_date: z.string().optional(),
    // Financial fields
    purchase_price: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Number(val)), {
        message: t('validation.invalidNumber'),
      }),
    // Notes
    maintenance_notes: z
      .string()
      .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
      .optional(),
  });

// generate form types from zod validation schema
export type addVehicleInput = z.infer<
  ReturnType<typeof createAddVehicleSchema>
>;
