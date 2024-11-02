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
