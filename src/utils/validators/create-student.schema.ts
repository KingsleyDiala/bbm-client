import { z } from 'zod';
import { messages } from '@/config/messages';
import { fileSchema } from '@/utils/validators/common-rules';

export const studentFormSchema = z.object({
  // Personal Info
  salutation: z.string().min(1, { message: messages.salutationIsRequired }).max(10, { message: messages.maxLength }),
  title: z.string().max(10, { message: messages.maxLength }).optional(),
  firstName: z.string().min(1, { message: messages.firstNameIsRequired }).max(30, { message: messages.maxLength }),
  lastName: z.string().min(1, { message: messages.lastNameIsRequired }).max(30, { message: messages.maxLength }),
  middleName: z.string().max(30, { message: messages.maxLength }).optional(),
  email: z.string().email({ message: messages.emailIsRequired }).max(50, { message: messages.maxLength }),
  phone: z.coerce.number().min(10, { message: messages.phoneNumberIsRequired }).max(20, { message: messages.maxLength }),
  street: z.string().min(1, { message: messages.addressIsRequired }).max(80, { message: messages.maxLength }),
  postcode: z.coerce.number().min(5, { message: messages.postCodeIsRequired }).max(5, { message: messages.maxLength }),
  city: z.string().min(1, { message: messages.cityIsRequired }).max(30, { message: messages.maxLength }),
  country: z.string().min(1, { message: messages.countryIsRequired }).max(10, { message: messages.maxLength }),
  birthday: z.date().min(new Date('1900-01-01T23:00:00.000Z'), {
    message: messages.birthDateIsRequired,
  }),
  placeOfBirth: z.string().min(1, { message: messages.placeOfBirthIsRequired }).max(25, { message: messages.maxLength }),
  language: z.string().min(1, { message: messages.languageIsRequired }).max(30, { message: messages.maxLength }),
  extraPersonalInfo: z.string().max(100, { message: messages.maxLength }).optional(),
  extraTrainingInfo: z.string().max(100, { message: messages.maxLength }).optional(),

  // Training Info
  branch: z.string().min(1, { message: messages.branchIsRequired }).max(25, { message: messages.maxLength }),
  registrationDate: z
    .date()
    .min(new Date('1900-01-01'))
    .or(z.string().min(1, { message: messages.registrationDateIsRequired }))
    .or(z.number().min(1, { message: messages.registrationDateIsRequired })),
  class: z.string().min(1, { message: messages.classIsRequired }),
  issueType: z.string().min(1, { message: messages.issueTypeIsRequired }).max(30, { message: messages.maxLength }),
  course: z.string().max(30, { message: messages.maxLength }).optional(),
  priceList: z.string().min(1, { message: messages.priceListIsRequired }),
  paymentMethod: z.string().optional(),
  costBearer: z.string().min(1, { message: messages.costBearerIsRequired }),
  drivingInstructor: z.string().optional(),
  applicationDate: z.date().min(new Date('1900-01-01')).optional(),
  returnNo: z.string().max(10, { message: messages.maxLength }).optional(),
  testCenter: z.string().max(10, { message: messages.maxLength }).optional(),
  tuv: z.string().optional(),
  eyeAid: z.boolean().optional(),
  studentImage: z.array(fileSchema).optional(),
});

export type CreateStudentInput = z.infer<typeof studentFormSchema>;
