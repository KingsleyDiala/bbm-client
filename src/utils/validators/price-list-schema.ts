import { z } from 'zod';
import { messages } from '@/config/messages';

// Define the schema for the "Price List"
export const addPriceListSchema = z.object({
  name: z
    .string()
    .min(1, { message: messages.nameIsRequired })
    .max(25, { message: messages.maxLength })
    .transform((val) => val.trim()), // trims
  is_standard: z.boolean(),
  archived_at: z.date({ message: messages.invalidDate }).optional(),
  deleted_at: z.date({ message: messages.invalidDate }).optional(),
  copy_price_list: z.number().int({ message: messages.invalidType }).optional(),
});

// Generate form types from Zod validation schema
export type AddPriceListInput = z.infer<typeof addPriceListSchema>;

// Define the schema for "Price List Item"
export const addPriceListItemSchema = z.object({
  description: z
    .string()
    .max(200, { message: messages.maxLengthExceeded })
    .transform((val) => val.trim())
    .optional(),

  main_class_price: z.coerce
    .number({
      message: messages.invalidNumber,
      required_error: messages.itemPriceIsRequired,
    })
    .nonnegative({ message: messages.mustBePositive })
    .min(1, { message: messages.itemPriceIsRequired }),

  additional_class_price: z.coerce
    .number({ message: messages.invalidNumber })
    .nonnegative({ message: messages.mustBePositive })
    .optional(),

  upgrade_price: z.coerce
    .number({ message: messages.invalidNumber })
    .nonnegative({ message: messages.mustBePositive })
    .optional(),

  price_list_id: z
    .number()
    .int({ message: messages.invalidNumber })
    .positive({ message: messages.mustBePositive }),

  tax_rate_id: z
    .number()
    .int({ message: messages.invalidNumber })
    .positive({ message: messages.mustBePositive }),

  entry_type_id: z
    .number({
      invalid_type_error: messages.required,
      required_error: messages.required,
    })
    .int({ message: messages.invalidNumber })
    .positive({ message: messages.mustBePositive }),

  class_id: z.string().min(1, { message: messages.classIsRequired }),
  print_contract: z.boolean().optional(),
});

// Generate form types from Zod validation schema
export type AddPriceListItemInput = z.infer<typeof addPriceListItemSchema>;
