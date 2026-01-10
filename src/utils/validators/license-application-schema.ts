import { z } from 'zod';
import {
  APPLICATION_STATUSES,
  ApplicationStatus,
} from '@/types/license-application';

/**
 * Validation schema for creating a license application
 */
export const createLicenseApplicationSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      class_id: z.string().min(1, { message: t('validation.classRequired') }),
      status: z.enum(APPLICATION_STATUSES, {
        required_error: t('validation.statusRequired'),
      }),
      submission_date: z.string().optional().nullable(),
      approval_date: z.string().optional().nullable(),
      expiry_date: z.string().optional().nullable(),
      rejection_reason: z
        .string()
        .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
        .optional()
        .nullable(),
      authority_reference: z
        .string()
        .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
        .optional()
        .nullable(),
      notes: z
        .string()
        .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
        .optional()
        .nullable(),
    })
    .superRefine((data, ctx) => {
      // Rejection reason required when status is REJECTED
      if (
        data.status === ApplicationStatus.REJECTED &&
        !data.rejection_reason
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.rejectionReasonRequired'),
          path: ['rejection_reason'],
        });
      }

      // Expiry date required when status is APPROVED
      if (data.status === ApplicationStatus.APPROVED && !data.expiry_date) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.expiryDateRequired'),
          path: ['expiry_date'],
        });
      }

      // Approval date required when status is APPROVED
      if (data.status === ApplicationStatus.APPROVED && !data.approval_date) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.approvalDateRequired'),
          path: ['approval_date'],
        });
      }

      // Submission date required when status is SUBMITTED or beyond
      if (
        (data.status === ApplicationStatus.SUBMITTED ||
          data.status === ApplicationStatus.APPROVED ||
          data.status === ApplicationStatus.REJECTED) &&
        !data.submission_date
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.submissionDateRequired'),
          path: ['submission_date'],
        });
      }
    });

/**
 * Validation schema for updating a license application
 */
export const updateLicenseApplicationSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      status: z.enum(APPLICATION_STATUSES).optional(),
      submission_date: z.string().optional().nullable(),
      approval_date: z.string().optional().nullable(),
      expiry_date: z.string().optional().nullable(),
      rejection_reason: z
        .string()
        .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
        .optional()
        .nullable(),
      authority_reference: z
        .string()
        .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
        .optional()
        .nullable(),
      notes: z
        .string()
        .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
        .optional()
        .nullable(),
    })
    .superRefine((data, ctx) => {
      // Rejection reason required when status is REJECTED
      if (
        data.status === ApplicationStatus.REJECTED &&
        !data.rejection_reason
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.rejectionReasonRequired'),
          path: ['rejection_reason'],
        });
      }

      // Expiry date required when status is APPROVED
      if (data.status === ApplicationStatus.APPROVED && !data.expiry_date) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.expiryDateRequired'),
          path: ['expiry_date'],
        });
      }

      // Approval date required when status is APPROVED
      if (data.status === ApplicationStatus.APPROVED && !data.approval_date) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.approvalDateRequired'),
          path: ['approval_date'],
        });
      }
    });

export type LicenseApplicationCreateInput = z.infer<
  ReturnType<typeof createLicenseApplicationSchema>
>;

export type LicenseApplicationUpdateInput = z.infer<
  ReturnType<typeof updateLicenseApplicationSchema>
>;
