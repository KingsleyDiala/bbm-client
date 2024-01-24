import { z } from 'zod';
import { messages } from '@/config/messages';

// form zod validation schema
export const addBranchSchema = z.object({
  name: z.string().min(1, { message: messages.branchNameIsRequired }),
  address: z.string().min(1, { message: messages.branchAddressIsRequired }),
  postcode: z.string().min(1, { message: messages.branchPostCodeIsRequired }),
  city: z.string().min(1, { message: messages.branchCityIsRequired }),
  is_active: z.boolean().optional(),
  country: z.string().min(1, { message: messages.branchCountryIsRequired }),
});

// generate form types from zod validation schema
export type addBrachInput = z.infer<typeof addBranchSchema>;
