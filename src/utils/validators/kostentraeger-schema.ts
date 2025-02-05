import { z } from 'zod';
import { messages } from '@/config/messages';

// form zod validation schema
export const addBenefactorSchema = z.object({
  name: z
    .string()
    .min(1, { message: messages.nameIsRequired })
    .max(50, { message: messages.maxLength }),
  address: z
    .string()
    .min(1, { message: messages.addressIsRequired })
    .max(80, { message: messages.maxLength }),
  additional_address: z
    .string()
    .max(80, { message: messages.maxLength })
    .nullable(),
  city: z
    .string()
    .min(1, { message: messages.cityIsRequired })
    .max(30, { message: messages.maxLength }),
  postcode: z
    .string()
    .min(1, { message: messages.postCodeIsRequired })
    .max(5, { message: messages.maxLength }),
  telephone: z
    .string()
    .min(1, { message: messages.phoneNumberIsRequired })
    .max(20, { message: messages.maxLength }),
  telephone_office: z
    .string()
    .max(20, { message: messages.maxLength })
    .optional(),
  email: z
    .string()
    .email({ message: messages.invalidEmail })
    .min(1, { message: messages.emailIsRequired })
    .max(50, { message: messages.maxLength }),
  info: z.string().max(200, { message: messages.maxLength }).nullable(),
  branch_id: z
    .string()
    .min(1, { message: messages.branchIsRequired })
    .nullable(),
  payment_method_id: z
    .string()
    .min(1, { message: messages.paymentMethodIsRequired }),
});

// generate form types from zod validation schema
export type addBenefactorInput = z.infer<typeof addBenefactorSchema>;
