'use client';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import MultiSelect from '@/components/ui/multi-select';
import SimpleBar from '@/components/ui/simplebar';
import { Controller, UseFormReturn } from 'react-hook-form';
import { CreateUpdateLessonTemplateInput } from '@/utils/validators/create-update-lesson-template.schema';
import { TLessonTemplate } from '@/data/api/helper/fahrschule/lesson-template';
import { Text } from '@/components/ui/text';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useTranslations } from 'next-intl';

interface TemplateFormModalContentProps {
  template?: TLessonTemplate;
  methods: UseFormReturn<CreateUpdateLessonTemplateInput>;
  instructorOptions: any[];
  chapterOptions: any[];
  isLoadingChapters: boolean;
  onCancel: () => void;
}

export const TemplateFormModalContent: React.FC<
  TemplateFormModalContentProps
> = ({
  template,
  methods,
  instructorOptions,
  chapterOptions,
  isLoadingChapters,
  onCancel,
}) => {
  const {
    register,
    control,
    formState: { errors },
  } = methods;

  const { t } = useCommonTranslation();
  const tForm = useTranslations('forms');

  return (
    <div className="flex w-full flex-col">
      {/* Modal Header */}
      <div className="flex shrink-0 flex-row items-center justify-between gap-2 border-b border-default-200/50 pb-3">
        <h4 className="text-lg font-semibold">
          {template
            ? t('lessonTemplates.editTemplate')
            : t('lessonTemplates.createTemplate')}
        </h4>
      </div>

      {/* Modal Body - Scrollable */}
      <SimpleBar className="max-h-[calc(70vh-100px)]">
        <div className="space-y-4 pb-4 pr-1 pt-4">
          {/* Name Field */}
          <Input
            label={`${t('lessonTemplates.name')} *`}
            color="primary"
            placeholder={t('lessonTemplates.placeholders.enterName')}
            {...register('name')}
            error={errors.name?.message}
            required
            inputClassName="h-11"
          />

          {/* Description Field */}
          <Textarea
            color="primary"
            label={`${t('lessonTemplates.description_field')} (${tForm(
              'optional'
            )})`}
            placeholder={t('lessonTemplates.placeholders.enterDescription')}
            {...register('description')}
            error={errors.description?.message}
            rows={4}
            textareaClassName="min-h-[100px]"
          />

          {/* Duration Field */}
          <Input
            type="number"
            color="primary"
            label={`${t('lessonTemplates.duration')} *`}
            placeholder={t('lessonTemplates.placeholders.enterDuration')}
            {...register('duration_minutes', { valueAsNumber: true })}
            error={errors.duration_minutes?.message}
            required
            inputClassName="h-11"
            suffix={
              <Text className="text-sm text-gray-500">
                {t('lessonTemplates.minutes')}
              </Text>
            }
          />

          {/* Chapter Selection */}
          <Controller
            control={control}
            name="chapter_ids"
            render={({ field: { onChange, value } }) => (
              <MultiSelect
                label={`${t('lessonTemplates.chapters')} (${tForm(
                  'optional'
                )})`}
                options={chapterOptions}
                value={value || []}
                onChange={onChange}
                dropdownClassName="!z-[100]"
                searchable
                clearable
                multiple
                withChips
                placeholder={t('lessonTemplates.placeholders.selectChapters')}
                error={errors.chapter_ids?.message}
                isLoading={isLoadingChapters}
              />
            )}
          />

          {/* Instructor Selection */}
          <Controller
            control={control}
            name="instructor_id"
            render={({ field: { onChange, value } }) => (
              <MultiSelect
                label={`${t('lessonTemplates.instructor')} (${tForm(
                  'optional'
                )})`}
                options={instructorOptions}
                value={value ? [value] : []}
                onChange={(selected) => onChange(selected[0] || undefined)}
                dropdownClassName="!z-[100]"
                searchable
                clearable
                placeholder={t('lessonTemplates.placeholders.selectInstructor')}
                error={errors.instructor_id?.message}
              />
            )}
          />
        </div>
      </SimpleBar>

      {/* Modal Footer - Fixed */}
      <div className="mt-4 flex shrink-0 items-center justify-end gap-3 border-t border-default-200/50 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="w-full @xl:w-auto"
        >
          {t('cancel')}
        </Button>
        <Button
          type="submit"
          color="primary"
          isLoading={methods.formState.isSubmitting}
          disabled={
            !methods.formState.isDirty ||
            !methods.formState.isValid ||
            methods.formState.isSubmitting
          }
          className="w-full @xl:w-auto"
        >
          {template ? t('update') : t('create')}
        </Button>
      </div>
    </div>
  );
};
