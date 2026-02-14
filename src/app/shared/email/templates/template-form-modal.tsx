'use client';

import { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input } from 'rizzui';
import { Spinner } from '@heroui/react';
import Select, { SelectOption } from '@/components/ui/select';
import {
  useCreateEmailTemplate,
  useUpdateEmailTemplate,
} from '@/hooks/api/use-email-templates';
import { TEmailTemplate, TCreateTemplateData } from '@/data/api/email';
import { PiFileText } from 'react-icons/pi';
import { RichTextEditor } from '../compose/rich-text-editor';

// Category options
const categoryOptions: SelectOption[] = [
  { value: 'general', name: 'Allgemein' },
  { value: 'invoices', name: 'Rechnungen' },
  { value: 'reminders', name: 'Erinnerungen' },
  { value: 'notifications', name: 'Benachrichtigungen' },
];

interface TemplateFormModalProps {
  template?: TEmailTemplate | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export function TemplateFormModal({
  template,
  onClose,
  onSuccess,
}: TemplateFormModalProps) {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');

  const isEditMode = !!template;

  // State for rich text editor content
  const [bodyHtml, setBodyHtml] = useState(template?.body_html || '');

  // Validation schema (body_html managed separately via RichTextEditor)
  const formSchema = z.object({
    name: z
      .string()
      .min(1, t('validation.nameRequired'))
      .max(100, t('validation.nameTooLong')),
    subject: z.string().min(1, t('validation.subjectRequired')),
    category: z.string().optional(),
  });

  type FormValues = z.infer<typeof formSchema>;

  // Mutations
  const createTemplate = useCreateEmailTemplate();
  const updateTemplate = useUpdateEmailTemplate();

  // Form setup
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: template?.name || '',
      subject: template?.subject || '',
      category: template?.category || 'general',
    },
  });

  // Handle form submission
  const onSubmit = useCallback(
    async (data: FormValues) => {
      const templateData: TCreateTemplateData = {
        name: data.name,
        subject: data.subject,
        body_html: bodyHtml,
        category: data.category,
        is_active: true,
      };

      try {
        if (isEditMode && template) {
          await updateTemplate.mutateAsync({
            id: template.id,
            data: {
              name: data.name,
              subject: data.subject,
              body_html: bodyHtml,
              category: data.category,
            },
          });
        } else {
          await createTemplate.mutateAsync(templateData);
        }
        onSuccess?.();
        onClose();
      } catch {
        // Error is handled by the mutation's onError
      }
    },
    [
      isEditMode,
      template,
      createTemplate,
      updateTemplate,
      onSuccess,
      onClose,
      bodyHtml,
    ]
  );

  const isPending = createTemplate.isPending || updateTemplate.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex h-[85vh] flex-col">
      {/* Fixed Header */}
      <div className="flex-shrink-0 border-b border-gray-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <PiFileText className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {isEditMode
                ? t('templates.editTemplate')
                : t('templates.addTemplate')}
            </h2>
          </div>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="space-y-6">
          {/* Template Name */}
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <Input
                label={t('templates.templateName')}
                placeholder={t('templates.templateName')}
                {...field}
                error={errors.name?.message}
                color="primary"
              />
            )}
          />

          {/* Category */}
          <Controller
            name="category"
            control={control}
            render={({ field }) => {
              const options = categoryOptions.map((opt) => ({
                value: opt.value,
                name: t(`templates.categories.${opt.value}`),
              }));
              return (
                <Select
                  color="primary"
                  label={t('templates.category')}
                  options={options}
                  value={options.find((opt) => opt.value === field.value)}
                  onChange={(option: SelectOption) =>
                    field.onChange(option?.value as string)
                  }
                  getOptionValue={(option) => option}
                  displayValue={(value) => (value as SelectOption)?.name || ''}
                />
              );
            }}
          />

          {/* Subject */}
          <Controller
            name="subject"
            control={control}
            render={({ field }) => (
              <Input
                label={t('templates.subject')}
                placeholder={t('templates.subject')}
                {...field}
                error={errors.subject?.message}
                color="primary"
              />
            )}
          />

          {/* Body */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-900">
              {t('templates.body')}
            </label>
            <RichTextEditor
              placeholder={t('templates.body')}
              initialContent={bodyHtml}
              onChange={setBodyHtml}
              minHeight="250px"
              showEmojiPicker={true}
            />
          </div>
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="flex-shrink-0 border-t border-gray-200 pt-4">
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>
            {tCommon('cancel')}
          </Button>
          <Button
            type="submit"
            color="primary"
            disabled={isPending || isSubmitting}
          >
            {isPending ? (
              <>
                <Spinner size="sm" className="me-2" />
                {t('templates.loading')}
              </>
            ) : isEditMode ? (
              tCommon('save')
            ) : (
              tCommon('create')
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}

export default TemplateFormModal;
