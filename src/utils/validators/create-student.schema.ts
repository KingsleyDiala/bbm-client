import { z } from 'zod';
import { messages } from '@/config/messages';
import { fileSchema } from '@/utils/validators/common-rules';

export const studentFormSchema = z.object({
  // Personal Info
  salutation: z.string().min(1, { message: messages.salutationIsRequired }).max(10, { message: messages.maxLength }),
  title: z.string().max(10, { message: messages.maxLength }).optional(),
  first_name: z.string().min(1, { message: messages.firstNameIsRequired }).max(30, { message: messages.maxLength }),
  last_name: z.string().min(1, { message: messages.lastNameIsRequired }).max(30, { message: messages.maxLength }),
  middle_name: z.string().max(30, { message: messages.maxLength }).optional(),
  email: z.string().email({ message: messages.emailIsRequired }).max(50, { message: messages.maxLength }),
  telephone: z.coerce.string().min(10, { message: messages.phoneNumberIsRequired }).max(20, { message: messages.maxLength }),
  address: z.string().min(1, { message: messages.addressIsRequired }).max(80, { message: messages.maxLength }),
  postcode: z.coerce.string().min(5, { message: messages.postCodeIsRequired }).max(6, { message: messages.maxLength }),
  city: z.string().min(1, { message: messages.cityIsRequired }).max(30, { message: messages.maxLength }),
  country: z.string().max(30, { message: messages.maxLength }).min(1, { message: messages.countryIsRequired }),
  birthday: z
    .date()
    .min(new Date('1900-01-01T23:00:00.000Z'))
    .or(z.string().min(1, { message: messages.registrationDateIsRequired }))
    .or(z.number().min(1, { message: messages.registrationDateIsRequired })),
  place_of_birth: z.string().min(1, { message: messages.placeOfBirthIsRequired }).max(25, { message: messages.maxLength }),
  language: z.string().max(30, { message: messages.maxLength }).min(1, { message: messages.languageIsRequired }),
  extra_personal_info: z.string().max(100, { message: messages.maxLength }).optional(),
  extra_training_info: z.string().max(100, { message: messages.maxLength }).optional(),

  // Training Info
  branch: z.string().min(1, { message: messages.branchIsRequired }),
  registration_date: z
    .date()
    .min(new Date('1900-01-01'))
    .or(z.string().min(1, { message: messages.registrationDateIsRequired }))
    .or(z.number().min(1, { message: messages.registrationDateIsRequired })),
  classes: z.array(z.string()).min(1, { message: messages.classIsRequired }),
  issue_type: z.string().min(1, { message: messages.issueTypeIsRequired }).max(30, { message: messages.maxLength }),
  courses: z.array(z.string()).min(1, { message: messages.courseIsRequired }),
  price_list: z.string().min(1, { message: messages.priceListIsRequired }),
  payment_methods: z.array(z.string()).min(1, { message: messages.paymentMethodIsRequired }),
  benefactors: z.array(z.string()).min(1, { message: messages.costBearerIsRequired }),
  driving_instructors: z.array(z.string()).optional(),
  application_date: z.date().min(new Date('1900-01-01')).optional(),
  return_number: z.string().max(10, { message: messages.maxLength }).optional(),
  test_center: z.string().max(10, { message: messages.maxLength }).optional(),
  tuvs: z.array(z.string()).optional(),
  visual_aid: z.boolean().optional(),
  image_id: z.array(fileSchema).optional(),
});

// New studentFormSchema but without constraints and all optional for testing purposes
export const studentFormSchemaTest = z.object({
  salutation: z.string().optional(),
  title: z.string().optional(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  middle_name: z.string().optional(),
  email: z.string().optional(),
  telephone: z.string().optional(),
  address: z.string().optional(),
  postcode: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  birthday: z.date().optional(),
  place_of_birth: z.string().optional(),
  language: z.string().optional(),
  extra_personal_info: z.string().optional(),
  extra_training_info: z.string().optional(),
  branch: z.string().optional(),
  registration_date: z.date().optional(),
  classes: z.array(z.string()).optional(),
  issue_type: z.string().optional(),
  courses: z.array(z.string()).optional(),
  price_list: z.string().optional(),
  payment_methods: z.array(z.string()).optional(),
  benefactors: z.array(z.string()).optional(),
  driving_instructors: z.array(z.string()).optional(),
  application_date: z.date().optional(),
  return_number: z.string().optional(),
  test_center: z.string().optional(),
  tuvs: z.array(z.string()).optional(),
  visual_aid: z.boolean().optional(),
  image_id: z.array(fileSchema).optional(),
});

export type CreateStudentInput = z.infer<typeof studentFormSchema>;
