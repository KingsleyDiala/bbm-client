import { z } from 'zod';

// ============ STEP ENUM ============

export enum VehicleRegistrationStep {
  BasicInfo = 0,
  Technical = 1,
  DatesFinancial = 2,
  Assignment = 3,
  Review = 4,
}

// ============ STEP DEFINITIONS ============

export const VEHICLE_STEPS = [
  {
    id: 0,
    key: 'basicInfo',
    labelKey: 'vehicleRegistration.steps.basicInfo',
  },
  {
    id: 1,
    key: 'technical',
    labelKey: 'vehicleRegistration.steps.technical',
  },
  {
    id: 2,
    key: 'datesFinancial',
    labelKey: 'vehicleRegistration.steps.datesFinancial',
  },
  {
    id: 3,
    key: 'assignment',
    labelKey: 'vehicleRegistration.steps.assignment',
  },
  {
    id: 4,
    key: 'review',
    labelKey: 'vehicleRegistration.steps.review',
  },
] as const;

// ============ ZOD SCHEMAS ============

export const createBasicInfoSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    name: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(100, { message: t('validation.maxLength', { maxLength: 100 }) }),
    license_plate: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(20, { message: t('validation.maxLength', { maxLength: 20 }) }),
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
        { message: t('validation.invalidYear') }
      ),
    color: z
      .string()
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) })
      .optional(),
    status: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') }),
  });

export const createTechnicalSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    transmission: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(10, { message: t('validation.maxLength', { maxLength: 10 }) }),
    vin: z
      .string()
      .max(17, { message: t('validation.maxLength', { maxLength: 17 }) })
      .optional(),
    chassis_no: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    current_millage: z
      .string()
      .optional()
      .refine((val) => !val || !isNaN(Number(val)), {
        message: t('validation.invalidNumber'),
      }),
    fuel_type: z
      .string()
      .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
      .optional(),
    seats: z
      .string()
      .optional()
      .refine(
        (val) => !val || (!isNaN(Number(val)) && Number(val) >= 2 && Number(val) <= 9),
        {
          message: t('validation.seatsRange'),
        }
      ),
  });

export const createDatesFinancialSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      registration_date: z.string().optional(),
      next_inspection_date: z.string().optional(),
      insurance_expiry: z.string().optional(),
      purchase_date: z.string().optional(),
      purchase_price: z
        .string()
        .optional()
        .refine((val) => !val || !isNaN(Number(val)), {
          message: t('validation.invalidNumber'),
        }),
    })
    .refine(
      (data) => {
        if (data.purchase_date && data.registration_date) {
          return new Date(data.purchase_date) <= new Date(data.registration_date);
        }
        return true;
      },
      {
        message: t('validation.purchaseDateBeforeRegistration'),
        path: ['purchase_date'],
      }
    )
    .refine(
      (data) => {
        if (data.insurance_expiry) {
          const expiry = new Date(data.insurance_expiry);
          const today = new Date();
          // Compare at date level only (ignore time)
          expiry.setHours(0, 0, 0, 0);
          today.setHours(0, 0, 0, 0);
          return expiry >= today;
        }
        return true;
      },
      {
        message: t('validation.insuranceExpired'),
        path: ['insurance_expiry'],
      }
    );

export const createAssignmentSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    classes: z.array(z.string()).min(1, { message: t('validation.required') }),
    driving_instructors: z.array(z.string()).optional(),
    branches: z.array(z.string()).optional(),
    maintenance_notes: z
      .string()
      .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
      .optional(),
  });

// Combined schema for full form validation
export const createFullVehicleSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    basicInfo: createBasicInfoSchema(t),
    technical: createTechnicalSchema(t),
    datesFinancial: createDatesFinancialSchema(t),
    assignment: createAssignmentSchema(t),
  });

// ============ TYPES ============

export type BasicInfoSchemaType = z.infer<
  ReturnType<typeof createBasicInfoSchema>
>;
export type TechnicalSchemaType = z.infer<
  ReturnType<typeof createTechnicalSchema>
>;
export type DatesFinancialSchemaType = z.infer<
  ReturnType<typeof createDatesFinancialSchema>
>;
export type AssignmentSchemaType = z.infer<
  ReturnType<typeof createAssignmentSchema>
>;
export type FullVehicleSchemaType = z.infer<
  ReturnType<typeof createFullVehicleSchema>
>;

// ============ SELECT OPTION TYPE ============

export interface SelectOption {
  name: string;
  value: string;
  category?: string;
  avatar?: string;
  email?: string;
  /** Any other dynamic key with unknown value */
  [key: string]: unknown;
}

export interface VehicleFormUtils {
  classOptions: SelectOption[];
  instructorOptions: SelectOption[];
  branchOptions: SelectOption[];
  brandOptions: SelectOption[];
  statusOptions: SelectOption[];
  transmissionOptions: SelectOption[];
  fuelTypeOptions: SelectOption[];
  colorOptions: SelectOption[];
}
