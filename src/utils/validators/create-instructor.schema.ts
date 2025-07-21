import { z } from 'zod';
import { messages } from '@/config/messages';
// import { fileSchema } from '@/utils/validators/common-rules';

export const InstructorFormSchema = z.object({
  // Personal Info
  salutation: z
    .string()
    .min(1, { message: messages.salutationIsRequired })
    .max(10, { message: messages.maxLength }),
  first_name: z
    .string()
    .min(1, { message: messages.firstNameIsRequired })
    .max(30, { message: messages.maxLength }),
  last_name: z
    .string()
    .min(1, { message: messages.lastNameIsRequired })
    .max(30, { message: messages.maxLength }),
  middle_name: z.string().max(30, { message: messages.maxLength }).optional(),
  email: z
    .string()
    .email({ message: messages.emailIsRequired })
    .max(50, { message: messages.maxLength }),
  telephone: z.coerce
    .string()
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
    .max(30, { message: messages.maxLength })
    .min(1, { message: messages.countryIsRequired }),
  birthday: z
    .date()
    .min(new Date('1900-01-01T23:00:00.000Z'))
    .or(z.string().min(1, { message: messages.birthDateIsRequired })),

  // Training Info
  //branch: z.string().min(1, { message: messages.branchIsRequired }),
  classes: z.array(z.string()).min(1, { message: messages.classIsRequired }),
  vehicles: z.array(z.string()).min(1, { message: messages.vehicleIsRequired }),
  image_id: z.any().optional(),
  additional_info: z
    .string()
    .max(500, { message: messages.maxLength })
    .optional(),
  new_image: z
    .instanceof(File)
    .refine((file) => !file || file.type.startsWith('image/'), {
      message: 'Die Datei muss ein Bild sein.',
    })
    .optional(),
});

export type CreateInstructorInput = z.infer<typeof InstructorFormSchema>;
