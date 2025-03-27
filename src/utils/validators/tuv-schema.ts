import { z } from 'zod';
import { messages } from '@/config/messages';

// form zod validation schema
export const addTuvSchema = z.object({
  name: z
    .string()
    .min(1, { message: messages.tuvNameIsRequired })
    .max(100, { message: messages.maxLengthExceeded }),
  address: z
    .string()
    .min(1, { message: messages.tuvAddressIsRequired })
    .max(80, { message: messages.maxLengthExceeded }),
  postcode: z
    .string()
    .min(1, { message: messages.tuvPostCodeIsRequired })
    .max(6, { message: messages.maxLengthExceeded }),
  city: z
    .string()
    .min(1, { message: messages.tuvCityIsRequired })
    .max(30, { message: messages.maxLengthExceeded }),
  is_active: z.boolean(),
  country: z
    .string()
    .min(1, { message: messages.tuvCountryIsRequired })
    .max(50, { message: messages.maxLengthExceeded }),
});

// generate form types from zod validation schema
export type addTuvInput = z.infer<typeof addTuvSchema>;
