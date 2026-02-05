'use client';

import { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Textarea } from 'rizzui';
import { Spinner } from '@heroui/react';
import Select, { SelectOption } from '@/components/ui/select';
import {
  useCreateEmailTemplate,
  useUpdateEmailTemplate,
} from '@/hooks/api/use-email-templates';
import { TEmailTemplate, TCreateTemplateData } from '@/data/api/email';
import { PiFileText } from 'react-icons/pi';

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

  // Validation schema
  const formSchema = z.object({
    name: z
      .string()
      .min(1, t('validation.nameRequired'))
      .max(100, t('validation.nameTooLong')),
    subject: z.string().min(1, t('validation.subjectRequired')),
    body_html: z.string().optional(),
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
      body_html: template?.body_html || '',
      category: template?.category || 'general',
    },
  });

  // Handle form submission
  const onSubmit = useCallback(
    async (data: FormValues) => {
      const templateData: TCreateTemplateData = {
        name: data.name,
        subject: data.subject,
        body_html: data.body_html,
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
              body_html: data.body_html,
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
    [isEditMode, template, createTemplate, updateTemplate, onSuccess, onClose]
  );

  const isPending = createTemplate.isPending || updateTemplate.isPending;

  return (
    <div className="max-h-[85vh] overflow-y-auto">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          <PiFileText className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {isEditMode ? t('templates.editTemplate') : t('templates.addTemplate')}
          </h2>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
            />
          )}
        />

        {/* Body */}
        <Controller
          name="body_html"
          control={control}
          render={({ field }) => (
            <Textarea
              label={t('templates.body')}
              placeholder={t('templates.body')}
              rows={8}
              {...field}
              error={errors.body_html?.message}
            />
          )}
        />

        {/* Form Actions */}
        <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            {tCommon('cancel')}
          </Button>
          <Button type="submit" color="primary" disabled={isPending || isSubmitting}>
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
      </form>
    </div>
  );
}

export default TemplateFormModal;
