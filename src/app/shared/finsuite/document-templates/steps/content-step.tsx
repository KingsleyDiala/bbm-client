'use client';

import { Controller } from 'react-hook-form';
import type { Control, FieldErrors } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import SelectDropdown from '@/components/ui/select-dropdown';
import type { TemplateDependencyDocumentType } from '@/types/document-templates';
import type { CreateDocumentTemplateForm } from '../schema';
import { SimpleEditor } from '@/components/tiptap-templates/simple/simple-editor';

// Use a more flexible translation function type that accepts dynamic keys
type FlexibleTranslationFn = (
  key: string,
  options?: Record<string, unknown>
) => string;

interface ContentStepProps {
  control: Control<CreateDocumentTemplateForm>;
  errors: FieldErrors<CreateDocumentTemplateForm>;
  documentTypes: TemplateDependencyDocumentType[];
  t: FlexibleTranslationFn;
}

export default function ContentStep({
  control,
  errors,
  documentTypes,
  t,
}: ContentStepProps) {
  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Template Name */}
        <div>
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label={t('table.documentTemplates.form.templateNameLabel')}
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
              <SelectDropdown
                name="document_type"
                value={field.value}
                onChange={field.onChange}
                label={t('table.documentTemplates.form.documentTypeLabel')}
                placeholder={t(
                  'table.documentTemplates.form.documentTypePlaceholder'
                )}
                options={documentTypes.map((type) => {
                  // Translate the document type value to display label
                  const translatedLabel = t(
                    `table.documentTypes.${type.value.toLowerCase()}`
                  );
                  return {
                    value: type.value,
                    name: translatedLabel,
                    label: translatedLabel,
                  };
                })}
                errorMessage={errors.document_type?.message}
                returnType="string"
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

      {/* Rich Text Editor */}
      <div>
        <Controller
          name="template_content"
          control={control}
          render={({ field: { value, onChange } }) => {
            return (
              <SimpleEditor
                label={t('table.documentTemplates.form.templateContentLabel')}
                content={value}
                onChange={onChange}
                placeholder="Start writing your document template content..."
                error={errors.template_content?.message as string}
                className="w-full"
                minHeight={500}
                contentWidth="a4"
                enableSignaturePlaceholder
                enablePlaceholderMark
              />
            );
          }}
        />
      </div>
    </div>
  );
}
