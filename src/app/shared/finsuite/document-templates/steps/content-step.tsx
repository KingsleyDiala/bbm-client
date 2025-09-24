'use client';

import { Controller } from 'react-hook-form';
import type { Control, FieldErrors } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import SelectDropdown from '@/components/ui/select-dropdown';
import TinyMCEEditor from '../../../../../components/ui/tinymce-editor';
import type { TemplateDependencyDocumentType } from '@/types/document-templates';
import type { CreateDocumentTemplateForm } from '../schema';
import type { CommonTranslationFn } from '@/types/i18n';

interface ContentStepProps {
  control: Control<CreateDocumentTemplateForm>;
  errors: FieldErrors<CreateDocumentTemplateForm>;
  documentTypes: TemplateDependencyDocumentType[];
  t: CommonTranslationFn;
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
                options={documentTypes.map((type) => ({
                  value: type.value,
                  name: type.value,
                  label: type.label,
                }))}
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
          render={({ field: { onChange, value } }) => (
            <TinyMCEEditor
              label={t('table.documentTemplates.form.templateContentLabel')}
              value={value}
              onEditorChange={onChange}
              height={400}
              error={errors.template_content?.message}
              useCustomToolbar={false}
              enableBasicFormatting={true}
              enableAlignment={true}
              enableLists={true}
              enableLinks={true}
              enableTables={true}
              enableAdvanced={true}
            />
          )}
        />
      </div>
    </div>
  );
}
