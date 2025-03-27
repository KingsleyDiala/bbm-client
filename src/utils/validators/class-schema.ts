import { z } from 'zod';
import { messages } from '@/config/messages';

// form zod validation schema
export const addClassSchema = z.object({
  name: z
    .string()
    .min(1, { message: messages.classNameIsRequired })
    .max(25, { message: messages.maxLengthExceeded })
    .toUpperCase(),
  category: z
    .string()
    .min(1, { message: messages.classCategoryIsRequired })
    .max(25, { message: messages.maxLengthExceeded }),
  description: z
    .string()
    .max(100, { message: messages.maxLengthExceeded })
    .optional(),
  is_active: z.boolean(),
});

// generate form types from zod validation schema
export type addClassInput = z.infer<typeof addClassSchema>;
