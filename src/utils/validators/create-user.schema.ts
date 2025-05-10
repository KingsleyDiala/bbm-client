import { z } from 'zod';
import { messages } from '@/config/messages';
import { validatePassword } from './common-rules';

// form zod validation schema
export const createUserSchema = z.object({
  first_name: z
    .string()
    .min(1, { message: messages.firstNameRequired })
    .max(25),
  last_name: z.string().min(1, { message: messages.lastNameRequired }).max(25),
  middle_name: z.string().max(25).optional(),
  email: z
    .string({ message: messages.emailIsRequired })
    .email({ message: messages.emailIsRequired })
    .max(50, { message: messages.maxLength }),
  birthday: z.date({ message: messages.birthDateIsRequired }),
  phone: z.string().max(20).optional(),
  roles: z
    .array(z.string({ message: messages.roleIsRequired }))
    .min(1, { message: messages.roleIsRequired })
    .optional(),
  status: z
    .string({ message: messages.statusIsRequired })
    .min(1, { message: messages.statusIsRequired }),
  active_since: z.date({ message: messages.dateIsRequired }),
  postcode: z.string().max(10).optional(),
  city: z.string().max(50).optional(),
  address: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  salutation: z.string({ message: messages.salutationIsRequired }).max(10),
  temporary_password: validatePassword,
});

// generate form types from zod validation schema
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = createUserSchema
  .omit({
    temporary_password: true,
  })
  .extend({
    temporary_password: z.string().max(200).optional(),
  });

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
