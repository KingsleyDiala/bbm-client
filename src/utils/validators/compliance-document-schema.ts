import { z } from 'zod';
import {
  COMPLIANCE_DOCUMENT_TYPES,
  COMPLIANCE_DOCUMENT_STATUSES,
  ComplianceDocumentType,
} from '@/types/compliance-documents';

/**
 * Check if document type requires expiry date
 */
const requiresExpiryDate = (type: ComplianceDocumentType): boolean => {
  return type !== 'FIRST_AID';
};

/**
 * Validation schema for creating a compliance document
 */
export const createComplianceDocumentSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      document_type: z.enum(COMPLIANCE_DOCUMENT_TYPES, {
        required_error: t('validation.required'),
      }),
      issue_date: z.string().min(1, { message: t('validation.required') }),
      expiry_date: z.string().optional().nullable(),
      issuer_name: z
        .string()
        .max(100, { message: t('validation.maxLength', { maxLength: 100 }) })
        .optional()
        .nullable(),
      certificate_number: z
        .string()
        .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
        .optional()
        .nullable(),
      file_id: z.string().optional().nullable(),
      notes: z
        .string()
        .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
        .optional()
        .nullable(),
    })
    .superRefine((data, ctx) => {
      // Expiry date required for most document types
      if (requiresExpiryDate(data.document_type) && !data.expiry_date) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.expiryDateRequired'),
          path: ['expiry_date'],
        });
      }

      // Expiry date must be after issue date
      if (data.issue_date && data.expiry_date) {
        const issueDate = new Date(data.issue_date);
        const expiryDate = new Date(data.expiry_date);
        if (expiryDate <= issueDate) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('validation.expiryAfterIssue'),
            path: ['expiry_date'],
          });
        }
      }
    });

/**
 * Validation schema for updating a compliance document
 */
export const updateComplianceDocumentSchema = (
  t: (key: string, params?: any) => string
) =>
  z
    .object({
      issue_date: z.string().optional(),
      expiry_date: z.string().optional().nullable(),
      issuer_name: z
        .string()
        .max(100, { message: t('validation.maxLength', { maxLength: 100 }) })
        .optional()
        .nullable(),
      certificate_number: z
        .string()
        .max(50, { message: t('validation.maxLength', { maxLength: 50 }) })
        .optional()
        .nullable(),
      file_id: z.string().optional().nullable(),
      notes: z
        .string()
        .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
        .optional()
        .nullable(),
      status: z.enum(COMPLIANCE_DOCUMENT_STATUSES).optional(),
      rejection_reason: z
        .string()
        .max(500, { message: t('validation.maxLength', { maxLength: 500 }) })
        .optional()
        .nullable(),
    })
    .superRefine((data, ctx) => {
      // Rejection reason required when status is REJECTED
      if (data.status === 'REJECTED' && !data.rejection_reason) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('validation.rejectionReasonRequired'),
          path: ['rejection_reason'],
        });
      }

      // Expiry date must be after issue date if both provided
      if (data.issue_date && data.expiry_date) {
        const issueDate = new Date(data.issue_date);
        const expiryDate = new Date(data.expiry_date);
        if (expiryDate <= issueDate) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('validation.expiryAfterIssue'),
            path: ['expiry_date'],
          });
        }
      }
    });

/**
 * Generate form types from zod schemas
 */
export type ComplianceDocumentCreateInput = z.infer<
  ReturnType<typeof createComplianceDocumentSchema>
>;

export type ComplianceDocumentUpdateInput = z.infer<
  ReturnType<typeof updateComplianceDocumentSchema>
>;

/**
 * Rejection reason schema for the rejection modal
 */
export const rejectionReasonSchema = (
  t: (key: string, params?: any) => string
) =>
  z.object({
    rejection_reason: z
      .string()
      .min(1, { message: t('validation.required') })
      .max(500, { message: t('validation.maxLength', { maxLength: 500 }) }),
  });

export type RejectionReasonInput = z.infer<
  ReturnType<typeof rejectionReasonSchema>
>;
