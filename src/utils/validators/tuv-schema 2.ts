import { z } from 'zod';
import { messages } from '@/config/messages';

// form zod validation schema
export const addTuvSchema = z.object({
  name: z.string().min(1, { message: messages.tuvNameIsRequired }).max(100, { message: messages.maxLength }),
  address: z.string().min(1, { message: messages.tuvAddressIsRequired }).max(80, { message: messages.maxLength }),
  postcode: z.string().min(1, { message: messages.tuvPostCodeIsRequired }).max(5, { message: messages.maxLength }),
  city: z.string().min(1, { message: messages.tuvCityIsRequired }).max(30, { message: messages.maxLength }),
  is_active: z.boolean().optional(),
  country: z.string().min(1, { message: messages.tuvCountryIsRequired }).max(30, { message: messages.maxLength })
});

// generate form types from zod validation schema
export type addTuvInput = z.infer<typeof addTuvSchema>;
