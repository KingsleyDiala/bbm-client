import { z } from 'zod';
import { messages } from '@/config/messages';
// import { fileSchema } from '@/utils/validators/common-rules';

export const studentFormSchema = z.object({
  // Personal Info
  salutation: z
    .string({ message: messages.salutationIsRequired })
    .min(1, { message: messages.salutationIsRequired })
    .max(10, { message: messages.maxLength }),
  title: z.string().max(10, { message: messages.maxLength }).optional(),
  first_name: z
    .string({ message: messages.firstNameIsRequired })
    .min(1, { message: messages.firstNameIsRequired })
    .max(30, { message: messages.maxLength }),
  last_name: z
    .string({ message: messages.lastNameIsRequired })
    .min(1, { message: messages.lastNameIsRequired })
    .max(30, { message: messages.maxLength }),
  middle_name: z.string().max(30, { message: messages.maxLength }).optional(),
  email: z
    .string({ message: messages.emailIsRequired })
    .email({ message: messages.emailIsRequired })
    .max(50, { message: messages.maxLength }),
  telephone: z.coerce
    .string({ message: messages.phoneNumberIsRequired })
    .min(10, { message: messages.phoneNumberIsRequired })
    .max(20, { message: messages.maxLength }),
  address: z
    .string()
    .min(1, { message: messages.addressIsRequired })
    .max(80, { message: messages.maxLength }),
  postcode: z.coerce
    .string()
    .min(5, { message: messages.postCodeIsRequired })
    .max(6, { message: messages.maxLength }),
  city: z
    .string()
    .min(1, { message: messages.cityIsRequired })
    .max(30, { message: messages.maxLength }),
  country: z
    .string()
    .max(100, { message: messages.maxLength })
    .min(1, { message: messages.countryIsRequired }),
  citizenship: z
    .string({ message: messages.citizenshipIsRequired })
    .max(100, { message: messages.maxLength })
    .min(2, { message: messages.citizenshipIsRequired }),
  birthday: z
    .date({
      required_error: messages.birthDateIsRequired,
      message: messages.birthDateIsRequired,
    })
    .min(new Date('1900-01-01T23:00:00.000Z')),
  place_of_birth: z
    .string()
    .min(2, { message: messages.placeOfBirthIsRequired })
    .max(25, { message: messages.maxLength }),
  language: z
    .string()
    .max(30, { message: messages.maxLength })
    .min(2, { message: messages.languageIsRequired }),
  extra_personal_info: z
    .string()
    .max(100, { message: messages.maxLength })
    .optional(),
  extra_training_info: z
    .string()
    .max(100, { message: messages.maxLength })
    .optional(),

  // Training Info
  branch_id: z
    .string({ message: messages.branchIsRequired })
    .min(1, { message: messages.branchIsRequired }),
  registration_date: z
    .date({
      message: messages.registrationDateIsRequired,
      required_error: messages.registrationDateIsRequired,
    })
    .min(new Date('1900-01-01'))
    .optional(),
  classes: z
    .array(z.string({ message: messages.classIsRequired }))
    .min(1, { message: messages.classIsRequired }),
  issue_type: z
    .string()
    .min(1, { message: messages.issueTypeIsRequired })
    .max(30, { message: messages.maxLength }),
  courses: z
    .array(z.string())
    .min(1, { message: messages.courseIsRequired })
    .optional(),
  price_list_id: z
    .string({ message: messages.priceListIsRequired })
    .min(1, { message: messages.priceListIsRequired }),
  payment_methods: z
    .array(z.string({ message: messages.paymentMethodIsRequired }))
    .min(1, { message: messages.paymentMethodIsRequired }),
  benefactors: z.array(z.string()).optional(),
  instructors: z.array(z.string()).optional(),
  application_date: z.date().min(new Date('1900-01-01')).optional(),
  return_number: z.string().max(20, { message: messages.maxLength }).optional(),
  test_center: z.string().max(10, { message: messages.maxLength }).optional(),
  tuvs: z.array(z.string()).optional(),
  visual_aid: z.boolean().optional(),
  image_id: z.any().optional(),
  new_image: z
    .instanceof(File)
    .refine((file) => !file || file.type.startsWith('image/'), {
      message: 'Die Datei muss ein Bild sein.',
    })
    .optional(),
});

export type CreateStudentInput = z.infer<typeof studentFormSchema>;
