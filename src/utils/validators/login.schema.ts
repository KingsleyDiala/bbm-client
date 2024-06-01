import { z } from 'zod';
import { messages } from '@/config/messages';

// form zod validation schema
export const loginSchema = z.object({
  email: z.string().email(messages.emailIsRequired),
  password: z.string().min(1, messages.passwordRequired),
  rememberMe: z.boolean().optional(),
});

// generate form types from zod validation schema
export type LoginSchema = z.infer<typeof loginSchema>;
