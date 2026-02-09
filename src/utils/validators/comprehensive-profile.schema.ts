import { z } from 'zod';
import { messages } from '@/config/messages';
import { validateEmail } from '@/utils/validators/common-rules';
import { parseDateValue, extractRoleNames } from '@/utils/form-helpers';

// Comprehensive profile schema merging personal-info and profile-settings schemas
export const comprehensiveProfileFormSchema = z.object({
  // Personal Information
  first_name: z
    .string()
    .min(1, { message: messages.firstNameRequired })
    .max(25, { message: messages.maxLength }),
  last_name: z
    .string()
    .min(1, { message: messages.lastNameRequired })
    .max(25, { message: messages.maxLength }),
  middle_name: z.string().max(25).optional().or(z.literal('')),
  salutation: z.string().max(10).optional().or(z.literal('')),
  birthday: z.date().nullish(),

  // Contact Information
  email: validateEmail,
  alt_email: z
    .string()
    .max(50)
    .email({ message: messages.invalidEmail })
    .optional()
    .or(z.literal('')),
  phone: z.string().max(20).optional().or(z.literal('')),
  alt_phone: z.string().max(20).optional().or(z.literal('')),

  // Address Information
  address: z.string().max(100).optional().or(z.literal('')),
  postcode: z.string().max(10).optional().or(z.literal('')),
  city: z.string().max(50).optional().or(z.literal('')),
  country: z.string().max(100).optional().or(z.literal('')),

  // Professional Information
  roles: z.array(z.string()).optional(),
  bio: z.string().nullish().or(z.literal('')),

  // Profile Picture - z.any() since AvatarUpload produces File objects
  image: z.any().optional(),
});

export type ComprehensiveProfileFormTypes = z.infer<
  typeof comprehensiveProfileFormSchema
>;

// Default values helper - accepts raw API data with string dates and nested roles
export const defaultComprehensiveProfileValues = (
  user?: Record<string, unknown>
): ComprehensiveProfileFormTypes => ({
  first_name: user?.first_name ?? '',
  last_name: user?.last_name ?? '',
  middle_name: user?.middle_name ?? '',
  salutation: user?.salutation ?? '',
  birthday: parseDateValue(user?.birthday),
  email: user?.email ?? '',
  alt_email: user?.alt_email ?? '',
  phone: user?.phone ?? '',
  alt_phone: user?.alt_phone ?? '',
  address: user?.address ?? '',
  postcode: user?.postcode ?? '',
  city: user?.city ?? '',
  country: user?.country ?? '',
  roles: extractRoleNames(user?.roles),
  bio: user?.bio ?? '',
  image: undefined,
});
