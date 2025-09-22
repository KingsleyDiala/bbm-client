'use client';

import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import Select from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Title } from '@/components/ui/text';
import FormFooter from '@/components/form-footer';
import TinyMCEEditor from '../../../../components/ui/tinymce-editor';
import { PiXBold } from 'react-icons/pi';
import cn from '@/utils/class-names';
import {
  type DocumentType,
  type CreateDocumentTemplateData,
} from '@/types/document-templates';
import { useDocumentTypes } from '@/utils/document-types';
import { useCommonTranslation } from '@/hooks/use-translation';

// Form validation schema
const createDocumentTemplateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  template_content: z.string().min(1, 'Content is required'),
  document_type: z.string().min(1, 'Document type is required'),
  expiry_days: z.number().optional(),
  requires_signature: z.boolean(),
  is_active: z.boolean(),
});

type CreateDocumentTemplateForm = z.infer<typeof createDocumentTemplateSchema>;

interface CreateDocumentTemplateModalProps {
  onClose: () => void;
  onSubmit: (data: CreateDocumentTemplateData) => Promise<void>;
}

export default function CreateDocumentTemplateModal({
  onClose,
  onSubmit,
}: CreateDocumentTemplateModalProps) {
  const { t } = useCommonTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const documentTypes = useDocumentTypes();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateDocumentTemplateForm>({
    resolver: zodResolver(createDocumentTemplateSchema),
    defaultValues: {
      name: '',
      description: '',
      template_content: '',
      document_type: '',
      expiry_days: 30,
      requires_signature: false,
      is_active: true,
    },
  });

  const handleFormSubmit = async (data: CreateDocumentTemplateForm) => {
    try {
      setIsSubmitting(true);

      const submitData: CreateDocumentTemplateData = {
        name: data.name,
        description: data.description || '',
        template_content: data.template_content,
        document_type: data.document_type as DocumentType,
        requires_signature: data.requires_signature,
        // Note: expiry_days and is_active are not part of CreateDocumentTemplateData interface
        // Remove these fields or add them to the interface if needed
      };

      await onSubmit(submitData);
      reset();
      onClose();
    } catch (error) {
      console.error('Error creating document template:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <div className="mx-auto w-full max-w-5xl rounded-lg bg-white shadow-xl dark:bg-gray-900">
      <div className="flex h-full max-h-[90vh] flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <Title
            as="h3"
            className="text-lg font-semibold text-gray-900 dark:text-white"
          >
            {t('table.documentTemplates.form.createTemplate')}
          </Title>
          <Button
            variant="text"
            onClick={handleClose}
            className="!p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <PiXBold className="h-5 w-5" />
          </Button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="flex flex-1 flex-col"
        >
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Template Name */}
              <div>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label={t(
                        'table.documentTemplates.form.templateNameLabel'
                      )}
                      placeholder={t(
                        'table.documentTemplates.form.templateNamePlaceholder'
                      )}
                      error={errors.name?.message}
                      required
                      className="w-full"
                    />
                  )}
                />
              </div>

              {/* Document Type */}
              <div>
                <Controller
                  name="document_type"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      label={t(
                        'table.documentTemplates.form.documentTypeLabel'
                      )}
                      placeholder={t(
                        'table.documentTemplates.form.documentTypePlaceholder'
                      )}
                      options={documentTypes.map((type) => ({
                        value: type.value,
                        name: type.value,
                        label: type.label,
                      }))}
                      error={errors.document_type?.message}
                      className="w-full"
                    />
                  )}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    label={t('table.documentTemplates.form.descriptionLabel')}
                    placeholder={t(
                      'table.documentTemplates.form.descriptionPlaceholder'
                    )}
                    error={errors.description?.message}
                    className="w-full"
                    rows={3}
                  />
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Expiry Days */}
              <div>
                <Controller
                  name="expiry_days"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="number"
                      label={t('table.documentTemplates.form.expiryDaysLabel')}
                      placeholder={t(
                        'table.documentTemplates.form.expiryDaysPlaceholder'
                      )}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? Number(e.target.value) : undefined
                        )
                      }
                      error={errors.expiry_days?.message}
                      className="w-full"
                      min="1"
                    />
                  )}
                />
              </div>

              {/* Requires Signature */}
              <div className="flex items-center space-x-3 pt-6">
                <Controller
                  name="requires_signature"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onChange={field.onChange}
                      label={t(
                        'table.documentTemplates.form.requiresSignatureLabel'
                      )}
                    />
                  )}
                />
              </div>

              {/* Is Active */}
              <div className="flex items-center space-x-3 pt-6">
                <Controller
                  name="is_active"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onChange={field.onChange}
                      label={t('table.documentTemplates.form.activeLabel')}
                    />
                  )}
                />
              </div>
            </div>

            {/* Rich Text Editor */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                {t('table.documentTemplates.form.templateContentLabel')} *
              </label>
              <Controller
                name="template_content"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <div
                    className={cn(
                      'relative',
                      errors.template_content &&
                        'rounded-md ring-1 ring-red-500'
                    )}
                  >
                    <TinyMCEEditor
                      value={value}
                      onEditorChange={onChange}
                      height={400}
                      placeholder="Enter your template content here..."
                    />
                    {errors.template_content && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.template_content.message}
                      </p>
                    )}
                  </div>
                )}
              />
            </div>
          </div>

          {/* Footer */}
          <FormFooter
            className="border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800"
            isLoading={isSubmitting}
            submitBtnText={t('table.documentTemplates.form.createButton')}
            altBtnText={t('table.documentTemplates.form.cancel')}
            handleAltBtn={handleClose}
            isDisabled={isSubmitting}
          />
        </form>
      </div>
    </div>
  );
}
