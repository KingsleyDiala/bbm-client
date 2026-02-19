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
  first_name: (user?.first_name as string) ?? '',
  last_name: (user?.last_name as string) ?? '',
  middle_name: (user?.middle_name as string) ?? '',
  salutation: (user?.salutation as string) ?? '',
  birthday: parseDateValue(user?.birthday as string | Date | null | undefined),
  email: (user?.email as string) ?? '',
  alt_email: (user?.alt_email as string) ?? '',
  phone: (user?.phone as string) ?? '',
  alt_phone: (user?.alt_phone as string) ?? '',
  address: (user?.address as string) ?? '',
  postcode: (user?.postcode as string) ?? '',
  city: (user?.city as string) ?? '',
  country: (user?.country as string) ?? '',
  roles: extractRoleNames(user?.roles as { role?: { name?: string; id?: string } }[] | undefined),
  bio: (user?.bio as string) ?? '',
  image: undefined,
});
