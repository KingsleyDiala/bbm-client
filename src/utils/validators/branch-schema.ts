import { z } from 'zod';
import { messages } from '@/config/messages';

// form zod validation schema
export const addBranchSchema = z.object({
  name: z.string().min(1, { message: messages.branchNameIsRequired }).max(100, { message: messages.maxLength }),
  address: z.string().min(1, { message: messages.branchAddressIsRequired }).max(80, { message: messages.maxLength }),
  postcode: z.string().min(1, { message: messages.branchPostCodeIsRequired }).max(10, { message: messages.maxLength }),
  city: z.string().min(1, { message: messages.branchCityIsRequired }).max(30, { message: messages.maxLength }),
  is_active: z.boolean().optional(),
  country: z.string().min(1, { message: messages.branchCountryIsRequired }).max(30, { message: messages.maxLength })
});

// generate form types from zod validation schema
export type addBrachInput = z.infer<typeof addBranchSchema>;
