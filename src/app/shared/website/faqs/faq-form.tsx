'use client';

import { useMemo, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Textarea, Button, Switch } from 'rizzui';
import { PiXBold } from 'react-icons/pi';
import { ActionIcon } from 'rizzui';
import { websiteApi, TWebsiteFaq } from '@/data/api/helper/fahrschule/website';
import { Title } from 'rizzui';
import SelectDropdown from '@/components/ui/select-dropdown';
import { useTranslations } from 'next-intl';

const CATEGORY_KEYS = [
  'general',
  'registration',
  'pricing',
  'theory',
  'practical',
] as const;

interface FaqFormProps {
  faq?: TWebsiteFaq;
  language: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function FaqForm({
  faq,
  language,
  onClose,
  onSuccess,
}: FaqFormProps) {
  const t = useTranslations('website');
  const isEditing = !!faq;

  const faqSchema = useMemo(
    () =>
      z.object({
        category: z.string().min(
          1,
          t('common.validation.required', {
            field: t('faqs.fields.category'),
          })
        ),
        question: z.string().min(
          1,
          t('common.validation.required', {
            field: t('faqs.fields.question'),
          })
        ),
        answer: z
          .string()
          .min(
            1,
            t('common.validation.required', { field: t('faqs.fields.answer') })
          ),
        sort_order: z.number().int().min(0).optional(),
        is_active: z.boolean().optional(),
      }),
    [t]
  );

  type FaqFormValues = z.infer<typeof faqSchema>;

  const faqCategories = useMemo(
    () =>
      CATEGORY_KEYS.map((key) => ({
        name: t(`faqs.categories.${key}`),
        value: key,
      })),
    [t]
  );

  const defaultValues: FaqFormValues = useMemo(() => ({
    category: faq?.category || 'general',
    question: faq?.question || '',
    answer: faq?.answer || '',
    sort_order: faq?.sort_order ?? 0,
    is_active: faq?.is_active ?? true,
  }), [faq]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid, isDirty, dirtyFields },
  } = useForm<FaqFormValues>({
    resolver: zodResolver(faqSchema),
    defaultValues,
    mode: 'onChange',
  });

  const getChangedFields = useCallback(
    (values: FaqFormValues): Partial<FaqFormValues> => {
      if (!isEditing) return values;

      const changed: Partial<FaqFormValues> = {};
      for (const key of Object.keys(dirtyFields) as (keyof FaqFormValues)[]) {
        if (dirtyFields[key]) {
          (changed as Record<string, unknown>)[key] = values[key];
        }
      }
      return changed;
    },
    [isEditing, dirtyFields]
  );

  const mutation = useMutation({
    mutationFn: (values: FaqFormValues) => {
      if (isEditing) {
        const changedFields = getChangedFields(values);
        return websiteApi.updateFaq(faq.id, { ...changedFields, language });
      }
      return websiteApi.createFaq({ ...values, language });
    },
    onSuccess: (response) => {
      toast.success(
        response.data.message ||
          (isEditing ? t('faqs.toast.updated') : t('faqs.toast.created'))
      );
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.saveError'));
    },
  });

  const onSubmit = (values: FaqFormValues) => {
    mutation.mutate(values);
  };

  const isSubmitDisabled = !isValid || (isEditing && !isDirty);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Title as="h3">{isEditing ? t('faqs.edit') : t('faqs.create')}</Title>
        <ActionIcon variant="outline" onClick={onClose}>
          <PiXBold className="h-4 w-4" />
        </ActionIcon>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
        <SelectDropdown
          name="category"
          label={t('faqs.fields.category')}
          options={faqCategories}
          value={watch('category')}
          onChange={(value) => setValue('category', value as string, { shouldDirty: true, shouldValidate: true })}
          errorMessage={errors.category?.message}
        />

        <Input
          color="primary"
          label={t('faqs.fields.question')}
          placeholder={t('faqs.placeholders.question')}
          {...register('question')}
          error={errors.question?.message}
        />

        <Textarea
          color="primary"
          label={t('faqs.fields.answer')}
          placeholder={t('faqs.placeholders.answer')}
          rows={5}
          {...register('answer')}
          error={errors.answer?.message}
        />

        <Input
          color="primary"
          label={t('faqs.fields.sortOrder')}
          type="number"
          {...register('sort_order', { valueAsNumber: true })}
          error={errors.sort_order?.message}
        />

        <Switch
          color="primary"
          label={t('faqs.fields.active')}
          checked={watch('is_active')}
          onChange={(e) =>
            setValue('is_active', (e.target as HTMLInputElement).checked, { shouldDirty: true })
          }
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            {t('common.actions.cancel')}
          </Button>
          <Button
            type="submit"
            color="primary"
            isLoading={mutation.isPending}
            disabled={isSubmitDisabled}
          >
            {isEditing ? t('common.actions.save') : t('common.actions.create')}
          </Button>
        </div>
      </form>
    </div>
  );
}
