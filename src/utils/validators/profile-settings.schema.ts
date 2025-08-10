import { z } from 'zod';
import { messages } from '@/config/messages';
import { fileSchema } from '@/utils/validators/common-rules';
import { TUser } from '@/data/api/helper/user';
import { extractRoleNames } from '@/utils/form-helpers';

// form zod validation schema
export const profileFormSchema = z.object({
  email: z
    .string({ message: messages.emailIsRequired })
    .email({ message: messages.emailIsRequired })
    .max(50, { message: messages.maxLength }),
  alt_email: z
    .string({ message: messages.emailIsRequired })
    .email({ message: messages.emailIsRequired })
    .max(50, { message: messages.maxLength })
    .optional(),
  roles: z.array(z.string()).optional(),
  bio: z.string().optional(),
  image: fileSchema.optional(),
  alt_phone: z.string().max(20).optional(),
});

// generate form types from zod validation schema
export type ProfileFormTypes = z.infer<typeof profileFormSchema>;

export const defaultValues = (data?: TUser): ProfileFormTypes => {
  return {
    email: data?.email ?? '',
    roles: extractRoleNames(data?.roles),
    image: undefined,
    bio: data?.bio ?? '',
    alt_email: data?.alt_email ?? '',
    alt_phone: data?.alt_phone ?? '',
  };
};
