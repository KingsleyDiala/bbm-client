import { z } from 'zod';
import { messages } from '@/config/messages';
import { fileSchema } from '@/utils/validators/common-rules';
import { TUser } from '@/data/api/helper/user';
import { parseISO } from 'date-fns';

// form zod validation schema
export const personalInfoFormSchema = z.object({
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
  phone: z.string().max(20).optional(),
  birthday: z.date().optional(),
  country: z.string().max(100).optional(),
  salutation: z.string().max(10).optional(),
  bio: z.string().optional(),
  postcode: z.string().max(10).optional(),
  city: z.string().max(50).optional(),
  address: z.string().max(100).optional(),
  image: fileSchema.optional(),
  roles: z.array(z.string()).optional(),
});

// generate form types from zod validation schema
export type PersonalInfoFormTypes = z.infer<typeof personalInfoFormSchema>;

export const defaultValues = (value?: TUser): PersonalInfoFormTypes => {
  return {
    first_name: value?.first_name ?? '',
    last_name: value?.last_name ?? '',
    middle_name: value?.middle_name ?? '',
    email: value?.email ?? '',
    phone: value?.phone ?? '',
    birthday: value?.birthday
      ? typeof value.birthday === 'string'
        ? parseISO(value.birthday)
        : value.birthday
      : undefined,
    country: value?.country ?? '',
    salutation: value?.salutation ?? '',
    bio: value?.bio ?? '',
    postcode: value?.postcode ?? '',
    city: value?.city ?? '',
    address: value?.address ?? '',
    image: undefined,
    roles: value?.roles?.map((role) => role.role?.name || role.role?.id) ?? [],
  };
};
