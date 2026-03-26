import { z } from 'zod';

// ============ ENUMS ============

export enum TrainingHoursType {
  THEORY = 'THEORY',
  PRACTICAL = 'PRACTICAL',
  SPECIAL_HIGHWAY = 'SPECIAL_HIGHWAY',
  SPECIAL_RURAL = 'SPECIAL_RURAL',
  SPECIAL_NIGHT = 'SPECIAL_NIGHT',
  SIMULATOR = 'SIMULATOR',
  BASIC_DRIVING_TASK = 'BASIC_DRIVING_TASK',
  MANUAL_TRANSMISSION = 'MANUAL_TRANSMISSION',
  MANUAL_COMPETENCY = 'MANUAL_COMPETENCY',
  EXAM_DRIVE = 'EXAM_DRIVE',
}

export enum LicenseVerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
}

export enum ComplianceDocumentType {
  FIRST_AID = 'FIRST_AID',
  EYE_TEST = 'EYE_TEST',
  BIOMETRIC_PHOTO = 'BIOMETRIC_PHOTO',
  MEDICAL_CERTIFICATE = 'MEDICAL_CERTIFICATE',
  OTHER = 'OTHER',
}

// ============ REGISTRATION TYPE ENUMS ============

export const ISSUE_TYPES = [
  'FIRST_ISSUE',
  'EXTENSION',
  'CONVERSION',
  'REISSUANCE',
  'SCHOOL_TRANSFER',
  'CLASS_UPGRADE',
  'KEY_NUMBER',
  'RENEWAL',
  'PROFESSIONAL_QUALIFICATION',
] as const;

export type IssueType = (typeof ISSUE_TYPES)[number];

export const REISSUANCE_SUB_TYPES = [
  'COURT_REVOCATION',
  'ADMINISTRATIVE_REVOCATION',
  'VOLUNTARY_SURRENDER',
] as const;

export type ReissuanceSubType = (typeof REISSUANCE_SUB_TYPES)[number];

export const KEY_NUMBER_TYPES = ['B196', 'B96'] as const;
export type KeyNumberType = (typeof KEY_NUMBER_TYPES)[number];

export const PROF_QUAL_TYPES = [
  'INITIAL_QUALIFICATION',
  'REFRESHER',
] as const;
export type ProfessionalQualificationType =
  (typeof PROF_QUAL_TYPES)[number];

export interface TransferTrainingImportInput {
  class_id: string;
  training_type: string;
  hours_completed: number;
  notes?: string;
}

// ============ EXISTING LICENSE TYPES ============

export interface ExistingLicenseInput {
  class_id: string;
  issue_date: string;
  license_number?: string;
  issuing_authority?: string;
  is_bf17?: boolean;
}

// ============ ELIGIBILITY VALIDATION TYPES ============

export interface ValidateEligibilityRequest {
  birthday: string;
  class_ids: string[];
  existing_licenses?: {
    class_id: string;
    issue_date: string;
  }[];
}

export interface CreditReduction {
  trainingType: string;
  originalHours: number;
  creditedHours: number;
  fromClass: string;
}

export interface ClassEligibility {
  class_id: string;
  class_name: string;
  eligible: boolean;
  minimumAge: number;
  currentAge: number;
  bf17Eligible: boolean;
  creditReductions: CreditReduction[];
}

export interface RejectedPrerequisite {
  classId: string;
  className: string;
  rejectionReason: string;
  rejectedAt: string;
}

export interface ValidateEligibilityResponse {
  eligible: boolean;
  classes: ClassEligibility[];
  warnings: string[];
  errors: string[];
  rejectedPrerequisites?: RejectedPrerequisite[];
}

// ============ FORM STEP TYPES ============

export interface PersonalInfoData {
  // Required fields
  salutation: string;
  first_name: string;
  last_name: string;
  birthday: Date;
  email: string;
  telephone: string;
  place_of_birth: string;
  citizenship: string;
  languages: string[];
  // Optional fields
  title?: string;
  middle_name?: string;
  visual_aid?: boolean;
  extra_personal_info?: string;
  // Guardian information (required for minors under 18)
  guardian_name?: string;
  guardian_phone?: string;
  guardian_email?: string;
  guardian_relationship?: string;
  // Second guardian (optional, for joint custody)
  second_guardian_name?: string;
  second_guardian_phone?: string;
  second_guardian_relationship?: string;
}

export interface AddressData {
  address: string;
  postcode: string;
  city: string;
  country: string;
}

export interface TrainingData {
  // Required fields
  branch_id: string;
  issue_type: IssueType;
  price_list_id: string;
  payment_methods: string[];
  // Optional fields
  classes?: string[];
  instructors?: string[];
  courses?: string[];
  tuvs?: string[];
  benefactors?: string[];
  existing_licenses?: ExistingLicenseInput[];
  register_bf17?: boolean;
  registration_date?: Date;
  application_date?: Date;
  return_number?: string;
  test_center?: string;
  visual_aid?: boolean;
  extra_training_info?: string;
  // === Registration type-specific fields ===
  // REISSUANCE
  reissuance_sub_type?: ReissuanceSubType;
  sperrfrist_end?: string;
  mpu_required?: boolean;
  mpu_completed_at?: string;
  revocation_date?: string;
  revocation_authority?: string;
  // SCHOOL_TRANSFER
  previous_school_name?: string;
  previous_school_city?: string;
  transfer_certificate_date?: string;
  previous_application_ref?: string;
  transfer_training_imports?: TransferTrainingImportInput[];
  // CLASS_UPGRADE
  upgrade_from_class_id?: string;
  upgrade_holding_since?: string;
  // KEY_NUMBER
  key_number_type?: KeyNumberType;
  // RENEWAL
  renewal_expiry_date?: string;
  // PROFESSIONAL_QUALIFICATION
  prof_qual_type?: ProfessionalQualificationType;
}

export interface ReviewData {
  new_image?: File;
  image_id?: string;
  image_preview?: string;
}

// ============ COMPLETE FORM DATA ============

export interface StudentRegistrationFormData {
  personal: PersonalInfoData;
  address: AddressData;
  training: TrainingData;
  review: ReviewData;
}

// ============ STEP ENUM ============

export enum RegistrationStep {
  Personal = 0,
  Address = 1,
  Training = 2,
  Review = 3,
}

// ============ ZOD SCHEMAS ============

/**
 * Calculate if a person is a minor (under 18) based on birthday
 */
function calculateIsMinor(birthday: Date | null | undefined): boolean {
  if (!birthday) return false;

  const today = new Date();
  const birthDate = new Date(birthday);

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  const dayDiff = today.getDate() - birthDate.getDate();

  // If birthday hasn't occurred yet this year, subtract 1
  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    age -= 1;
  }

  return age < 18;
}

export const createPersonalInfoSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      // Required fields
      salutation: z
        .string({ required_error: t('validation.required') })
        .min(1, { message: t('validation.required') })
        .max(10, { message: t('validation.maxLength', { maxLength: 10 }) }),
      first_name: z
        .string({ required_error: t('validation.required') })
        .min(1, { message: t('validation.required') })
        .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
      last_name: z
        .string({ required_error: t('validation.required') })
        .min(1, { message: t('validation.required') })
        .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
      birthday: z
        .date({
          required_error: t('validation.required'),
          invalid_type_error: t('validation.invalidDate'),
        })
        .min(new Date('1900-01-01T23:00:00.000Z')),
      email: z
        .string({ required_error: t('validation.required') })
        .email({ message: t('validation.invalidEmail') })
        .max(50, { message: t('validation.maxLength', { maxLength: 50 }) }),
      telephone: z.coerce
        .string({ required_error: t('validation.required') })
        .min(10, { message: t('validation.minLength', { minLength: 10 }) })
        .max(20, { message: t('validation.maxLength', { maxLength: 20 }) }),
      place_of_birth: z
        .string({ required_error: t('validation.required') })
        .min(2, { message: t('validation.minLength', { minLength: 2 }) })
        .max(25, { message: t('validation.maxLength', { maxLength: 25 }) }),
      citizenship: z
        .string({ required_error: t('validation.required') })
        .min(2, { message: t('validation.minLength', { minLength: 2 }) })
        .max(100, { message: t('validation.maxLength', { maxLength: 100 }) }),
      languages: z
        .array(z.string())
        .min(1, { message: t('validation.required') }),
      // Optional fields
      title: z
        .string()
        .max(10, { message: t('validation.maxLength', { maxLength: 10 }) })
        .optional(),
      middle_name: z
        .string()
        .max(30, { message: t('validation.maxLength', { maxLength: 30 }) })
        .optional(),
      visual_aid: z.boolean().optional(),
      extra_personal_info: z
        .string()
        .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
        .optional(),
      // Guardian information (conditionally required for minors under 18)
      guardian_name: z
        .string()
        .max(200, { message: t('validation.maxLength', { maxLength: 200 }) })
        .optional(),
      guardian_phone: z
        .string()
        .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
        .optional(),
      guardian_email: z
        .string()
        .email({ message: t('validation.invalidEmail') })
        .max(255, { message: t('validation.maxLength', { maxLength: 255 }) })
        .optional()
        .or(z.literal('')),
      guardian_relationship: z
        .string()
        .max(100, { message: t('validation.maxLength', { maxLength: 100 }) })
        .optional(),
      // Second guardian (optional, for joint custody)
      second_guardian_name: z
        .string()
        .max(200, { message: t('validation.maxLength', { maxLength: 200 }) })
        .optional(),
      second_guardian_phone: z
        .string()
        .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
        .optional(),
      second_guardian_relationship: z
        .string()
        .max(100, { message: t('validation.maxLength', { maxLength: 100 }) })
        .optional(),
    })
    .superRefine((data, ctx) => {
      // Conditional validation: Guardian fields required for minors (under 18)
      const isMinor = calculateIsMinor(data.birthday);

      if (isMinor) {
        // Guardian name is required for minors
        if (!data.guardian_name || data.guardian_name.trim() === '') {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('validation.guardianRequiredForMinor'),
            path: ['guardian_name'],
          });
        }

        // Guardian phone is required for minors
        if (!data.guardian_phone || data.guardian_phone.trim() === '') {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('validation.guardianRequiredForMinor'),
            path: ['guardian_phone'],
          });
        }

        // Guardian relationship is required for minors
        if (
          !data.guardian_relationship ||
          data.guardian_relationship.trim() === ''
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('validation.guardianRequiredForMinor'),
            path: ['guardian_relationship'],
          });
        }
      }
    });

export const createAddressSchema = (t: (key: string, params?: any) => string) =>
  z.object({
    address: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(80, { message: t('validation.maxLength', { maxLength: 80 }) }),
    postcode: z.coerce
      .string({ required_error: t('validation.required') })
      .min(5, { message: t('validation.minLength', { minLength: 5 }) })
      .max(6, { message: t('validation.maxLength', { maxLength: 6 }) }),
    city: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(30, { message: t('validation.maxLength', { maxLength: 30 }) }),
    country: z
      .string({ required_error: t('validation.required') })
      .min(1, { message: t('validation.required') })
      .max(100, { message: t('validation.maxLength', { maxLength: 100 }) }),
  });

export const existingLicenseSchema = z.object({
  class_id: z.string().min(1),
  issue_date: z.string().min(1),
  license_number: z.string().optional(),
  issuing_authority: z.string().optional(),
  is_bf17: z.boolean().optional(),
});

const transferTrainingImportSchema = z.object({
  class_id: z.string().min(1),
  training_type: z.string().min(1),
  hours_completed: z.number().int().min(0),
  notes: z.string().max(500).optional(),
});

export const createTrainingSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      // Required fields
      branch_id: z
        .string({ required_error: t('validation.required') })
        .min(1, { message: t('validation.required') }),
      issue_type: z.enum(ISSUE_TYPES, {
        required_error: t('validation.required'),
      }),
      price_list_id: z
        .string({ required_error: t('validation.required') })
        .min(1, { message: t('validation.required') }),
      payment_methods: z
        .array(z.string({ required_error: t('validation.required') }))
        .min(1, { message: t('validation.required') }),
      classes: z
        .array(z.string({ required_error: t('validation.required') }))
        .optional(),
      // Optional fields
      instructors: z.array(z.string()).optional(),
      courses: z.array(z.string()).optional(),
      tuvs: z.array(z.string()).optional(),
      benefactors: z.array(z.string()).optional(),
      existing_licenses: z.array(existingLicenseSchema).optional(),
      register_bf17: z.boolean().optional(),
      registration_date: z.date().min(new Date('1900-01-01')).optional(),
      application_date: z.date().min(new Date('1900-01-01')).optional(),
      return_number: z
        .string()
        .max(20, { message: t('validation.maxLength', { maxLength: 20 }) })
        .optional(),
      test_center: z
        .string()
        .max(10, { message: t('validation.maxLength', { maxLength: 10 }) })
        .optional(),
      visual_aid: z.boolean().optional(),
      extra_training_info: z
        .string()
        .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
        .optional(),
      // === REISSUANCE fields ===
      reissuance_sub_type: z.enum(REISSUANCE_SUB_TYPES).optional(),
      sperrfrist_end: z.string().optional(),
      mpu_required: z.boolean().optional(),
      mpu_completed_at: z.string().optional(),
      revocation_date: z.string().optional(),
      revocation_authority: z
        .string()
        .max(100, { message: t('validation.maxLength', { maxLength: 100 }) })
        .optional(),
      // === SCHOOL_TRANSFER fields ===
      previous_school_name: z
        .string()
        .max(200, { message: t('validation.maxLength', { maxLength: 200 }) })
        .optional(),
      previous_school_city: z
        .string()
        .max(100, { message: t('validation.maxLength', { maxLength: 100 }) })
        .optional(),
      transfer_certificate_date: z.string().optional(),
      previous_application_ref: z
        .string()
        .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
        .optional(),
      transfer_training_imports: z
        .array(transferTrainingImportSchema)
        .optional(),
      // === CLASS_UPGRADE fields ===
      upgrade_from_class_id: z.string().optional(),
      upgrade_holding_since: z.string().optional(),
      // === KEY_NUMBER fields ===
      key_number_type: z.enum(KEY_NUMBER_TYPES).optional(),
      // === RENEWAL fields ===
      renewal_expiry_date: z.string().optional(),
      // === PROFESSIONAL_QUALIFICATION fields ===
      prof_qual_type: z.enum(PROF_QUAL_TYPES).optional(),
    })
    .superRefine((data, ctx) => {
      const issueType = data.issue_type;

      // Classes required for most types (not KEY_NUMBER, RENEWAL, PROFESSIONAL_QUALIFICATION)
      const typesWithoutClasses = [
        'KEY_NUMBER',
        'RENEWAL',
        'PROFESSIONAL_QUALIFICATION',
      ];
      if (
        !typesWithoutClasses.includes(issueType) &&
        (!data.classes || data.classes.length === 0)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.required'),
          path: ['classes'],
        });
      }

      // REISSUANCE requires sub_type
      if (issueType === 'REISSUANCE' && !data.reissuance_sub_type) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.required'),
          path: ['reissuance_sub_type'],
        });
      }

      // SCHOOL_TRANSFER requires previous school name
      if (
        issueType === 'SCHOOL_TRANSFER' &&
        (!data.previous_school_name ||
          data.previous_school_name.trim() === '')
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.required'),
          path: ['previous_school_name'],
        });
      }

      // CLASS_UPGRADE requires source class and holding date
      if (issueType === 'CLASS_UPGRADE') {
        if (!data.upgrade_from_class_id) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('validation.required'),
            path: ['upgrade_from_class_id'],
          });
        }
        if (!data.upgrade_holding_since) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('validation.required'),
            path: ['upgrade_holding_since'],
          });
        }
      }

      // KEY_NUMBER requires type
      if (issueType === 'KEY_NUMBER' && !data.key_number_type) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.required'),
          path: ['key_number_type'],
        });
      }

      // RENEWAL requires expiry date
      if (issueType === 'RENEWAL' && !data.renewal_expiry_date) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.required'),
          path: ['renewal_expiry_date'],
        });
      }

      // PROFESSIONAL_QUALIFICATION requires qualification type
      if (
        issueType === 'PROFESSIONAL_QUALIFICATION' &&
        !data.prof_qual_type
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.required'),
          path: ['prof_qual_type'],
        });
      }
    });

export const createReviewSchema = (t: (key: string, params?: any) => string) =>
  z.object({
    new_image: z
      .instanceof(File)
      .refine((file) => !file || file?.type?.startsWith('image/'), {
        message: t('validation.invalidFileType'),
      })
      .optional(),
    image_id: z.string().optional(),
    image_preview: z.string().optional(),
  });

// Combined schema for full form validation
export const createFullRegistrationSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    personal: createPersonalInfoSchema(t),
    address: createAddressSchema(t),
    training: createTrainingSchema(t),
    review: createReviewSchema(t),
  });

export type PersonalInfoSchemaType = z.infer<
  ReturnType<typeof createPersonalInfoSchema>
>;
export type AddressSchemaType = z.infer<ReturnType<typeof createAddressSchema>>;
export type TrainingSchemaType = z.infer<
  ReturnType<typeof createTrainingSchema>
>;
export type ReviewSchemaType = z.infer<ReturnType<typeof createReviewSchema>>;
export type FullRegistrationSchemaType = z.infer<
  ReturnType<typeof createFullRegistrationSchema>
>;
