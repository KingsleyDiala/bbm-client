import { z } from 'zod';
import { messages } from '@/config/messages';

// form zod validation schema
export const addBranchSchema = z.object({
  name: z
    .string()
    .min(1, { message: messages.branchNameIsRequired })
    .max(100, { message: messages.maxLengthExceeded }),
  address: z
    .string()
    .min(1, { message: messages.branchAddressIsRequired })
    .max(80, { message: messages.maxLengthExceeded }),
  postcode: z
    .string()
    .min(1, { message: messages.branchPostCodeIsRequired })
    .max(6, { message: messages.maxLengthExceeded }),
  city: z
    .string()
    .min(1, { message: messages.branchCityIsRequired })
    .max(30, { message: messages.maxLengthExceeded }),
  is_active: z.boolean().optional(),
  country: z
    .string()
    .min(1, { message: messages.branchCountryIsRequired })
    .max(30, { message: messages.maxLengthExceeded }),
});

// generate form types from zod validation schema
export type addBrachInput = z.infer<typeof addBranchSchema>;
