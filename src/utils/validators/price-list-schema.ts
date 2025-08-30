import { z } from 'zod';

// Define the schema for the "Price List"
export const createAddPriceListSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    name: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(25, { message: t('validation.maxLength', { maxLength: 25 }) })
      .transform((val) => val.trim()), // trims
    is_standard: z.boolean(),
    archived_at: z
      .date({ message: t('validation.invalidDate') })
      .optional(),
    deleted_at: z
      .date({ message: t('validation.invalidDate') })
      .optional(),
    copy_price_list: z
      .number()
      .int({ message: t('validation.invalidFormat') })
      .optional(),
  });

// Generate form types from Zod validation schema
export type AddPriceListInput = z.infer<
  ReturnType<typeof createAddPriceListSchema>
>;

// Define the schema for "Price List Item"
export const createAddPriceListItemSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    description: z
      .string()
      .max(200, {
        message: t('validation.maxLength', { maxLength: 200 }),
      })
      .transform((val) => val.trim())
      .optional(),

    main_class_price: z.coerce
      .number({
        message: t('validation.invalidFormat'),
        required_error: t('validation.required'),
      })
      .nonnegative({ message: t('validation.minValue', { min: 0 }) })
      .min(1, { message: t('validation.required') }),

    additional_class_price: z.coerce
      .number({ message: t('validation.invalidFormat') })
      .nonnegative({ message: t('validation.minValue', { min: 0 }) })
      .optional(),

    upgrade_price: z.coerce
      .number({ message: t('validation.invalidFormat') })
      .nonnegative({ message: t('validation.minValue', { min: 0 }) })
      .optional(),

    price_list_id: z
      .string({ message: t('validation.required') })
      .min(1, { message: t('validation.required') }),

    tax_rate_id: z
      .string({ message: t('validation.required') })
      .min(1, { message: t('validation.required') }),

    entry_type_id: z.string({
      invalid_type_error: t('validation.required'),
      required_error: t('validation.required'),
    }),

    class_id: z.string().min(1, { message: t('validation.required') }),
    print_contract: z.boolean().optional(),
  });

// Generate form types from Zod validation schema
export type AddPriceListItemInput = z.infer<
  ReturnType<typeof createAddPriceListItemSchema>
>;

// Backward compatibility exports
export const addPriceListSchema = createAddPriceListSchema(
  (key: string) => key
);
export const addPriceListItemSchema = createAddPriceListItemSchema(
  (key: string) => key
);
