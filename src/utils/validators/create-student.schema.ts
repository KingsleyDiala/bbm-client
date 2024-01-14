import { z } from 'zod';
import { messages } from '@/config/messages';
import { fileSchema } from '@/utils/validators/common-rules';

export const studentFormSchema = z.object({
  // Personal Info
  salutation: z.string().min(1, { message: messages.salutationIsRequired }),
  title: z.string().optional(),
  firstName: z.string().min(1, { message: messages.firstNameIsRequired }),
  lastName: z.string().min(1, { message: messages.lastNameIsRequired }),
  middleName: z.string().optional(),
  email: z.string().email({ message: messages.emailIsRequired }),
  phone: z.coerce.number().min(10, { message: messages.phoneNumberIsRequired }),
  mobile: z.coerce.number().min(10, { message: messages.phoneIsRequired }),
  street: z.string().min(1, { message: messages.addressIsRequired }),
  postcode: z.coerce.number().min(5, { message: messages.postCodeIsRequired }),
  city: z.string().min(1, { message: messages.cityIsRequired }),
  country: z.string().min(1, { message: messages.countryIsRequired }),
  birthday: z.date({invalid_type_error: 'Invalid date.'}).min(new Date('1900-01-01'), { message: messages.birthDateIsRequired }),
  placeOfBirth: z.string().min(1, { message: messages.placeOfBirthIsRequired }),
  language: z.string().min(1, { message: messages.languageIsRequired }),
  additionalInfo: z.string().optional(),

  // Training Info
  branch: z.string().min(1, { message: messages.branchIsRequired }),
  registrationDate: z.date().min(new Date('1900-01-01')).or(z.string().min(1, { message: messages.registrationDateIsRequired })).or(z.number().min(1, { message: messages.registrationDateIsRequired })),
  class: z.string().min(1, { message: messages.classIsRequired }),
  issueType: z.string().min(1, { message: messages.issueTypeIsRequired }),
  course: z.string().optional(),
  priceList: z.string().min(1, { message: messages.priceListIsRequired }),
  paymentMethod: z.string().optional(),
  costBearer: z.string().min(1, { message: messages.costBearerIsRequired }),
  drivingInstructor: z.string().optional(),
  applicationDate: z.date().min(new Date('1900-01-01')).optional(),
  returnNo: z.string().optional(),
  testCenter: z.string().optional(),
  tuv: z.string().optional(),
  eyeAid: z.boolean().optional(),
  studentImage: z.array(fileSchema).optional(),
});

export type CreateStudentInput = z.infer<typeof studentFormSchema>;
