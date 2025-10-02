import { z } from 'zod';
import type { CommonTranslationFn } from '@/types/i18n';
import { TDocumentTemplateStatus } from '@/types/document-templates';

// Base schema with static validation messages (for TypeScript types)
export const createDocumentTemplateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  template_content: z.string().min(1, 'Content is required'),
  document_type: z.string().min(1, 'Document type is required'),
  legal_basis: z.string().optional(),
  retention_period_days: z.number().optional(),
  auto_generate: z.boolean(),
  requires_signature: z.boolean(),
  is_required: z.boolean(),
  priority: z.enum(['HIGH', 'MEDIUM', 'LOW']),
  branch_ids: z.array(z.string()).optional(),
  applicable_classes: z.array(z.string()).optional(),
  template_variables: z.record(z.any()).optional(),
  status: z.nativeEnum(TDocumentTemplateStatus).optional(),
});

// Function to create schema with translated messages
export const createDocumentTemplateSchemaWithTranslations = (
  t: CommonTranslationFn
) => {
  return z.object({
    name: z
      .string()
      .min(1, t('table.documentTemplates.form.validation.nameRequired')),
    description: z.string().optional(),
    template_content: z
      .string()
      .min(1, t('table.documentTemplates.form.validation.contentRequired')),
    document_type: z
      .string()
      .min(
        1,
        t('table.documentTemplates.form.validation.documentTypeRequired')
      ),
    legal_basis: z.string().optional(),
    retention_period_days: z.number().optional(),
    auto_generate: z.boolean(),
    requires_signature: z.boolean(),
    is_required: z.boolean(),
    priority: z.enum(['HIGH', 'MEDIUM', 'LOW']),
    branch_ids: z.array(z.string()).optional(),
    applicable_classes: z.array(z.string()).optional(),
    template_variables: z.record(z.any()).optional(),
    status: z.nativeEnum(TDocumentTemplateStatus).optional(),
  });
};

// Export the form type
export type CreateDocumentTemplateForm = z.infer<
  typeof createDocumentTemplateSchema
>;
