'use client';

import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import adkApi, {
  AdkCurriculumTopic,
  AdkStage,
  CreateCustomTopicPayload,
} from '@/data/api/fs-manager/adk-api';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import SwitchComponent from '@/components/ui/switch-component';

const Select = dynamic(() => import('@/components/ui/select-dropdown'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

const ADK_QUERY_KEY = 'adk-curriculum';

const ADK_STAGE_KEYS = [
  'BASIC',
  'INTERMEDIATE',
  'ADVANCED',
  'SPECIAL_DRIVES',
  'EXAM_PREPARATION',
  'BASIC_DRIVING_TASKS',
] as const;

const schema = z.object({
  stage: z.enum([
    'BASIC',
    'INTERMEDIATE',
    'ADVANCED',
    'SPECIAL_DRIVES',
    'EXAM_PREPARATION',
    'BASIC_DRIVING_TASKS',
  ]),
  topic_number: z.coerce.number().int().positive().optional(),
  name_de: z.string().min(1, 'Name (DE) ist erforderlich').max(255),
  name_en: z.string().max(255).optional(),
  description_de: z.string().max(1000).optional(),
  description_en: z.string().max(1000).optional(),
  is_grundfahraufgabe: z.boolean().default(false),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  topic?: AdkCurriculumTopic;
  onClose?: VoidFunction;
}

export default function CreateUpdateAdkTopicForm({ topic, onClose }: Props) {
  const t = useTranslations('common');
  const { showError } = useFeedbackModal();

  const adkStageOptions = ADK_STAGE_KEYS.map((key) => ({
    value: key,
    name: t(`adk.stages.${key}` as `adk.stages.BASIC`),
  }));
  const queryClient = useQueryClient();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty, isValid },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'all',
    defaultValues: {
      stage: topic?.stage || 'BASIC',
      topic_number: topic?.topic_number || undefined,
      name_de: topic?.name_de || '',
      name_en: topic?.name_en || '',
      description_de: topic?.description_de || '',
      description_en: topic?.description_en || '',
      is_grundfahraufgabe: topic?.is_grundfahraufgabe || false,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateCustomTopicPayload) => adkApi.createCustomTopic(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADK_QUERY_KEY] });
      toast.success(t('adk.curriculum.createSuccess'));
      onClose?.();
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('adk.curriculum.createError'),
        { title: t('error') }
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateCustomTopicPayload>;
    }) => adkApi.updateCustomTopic(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADK_QUERY_KEY] });
      toast.success(t('adk.curriculum.updateSuccess'));
      onClose?.();
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('adk.curriculum.updateError'),
        { title: t('error') }
      );
    },
  });

  const onSubmit = async (data: FormValues) => {
    const payload: CreateCustomTopicPayload = {
      stage: data.stage,
      name_de: data.name_de,
      ...(data.topic_number && { topic_number: data.topic_number }),
      ...(data.name_en && { name_en: data.name_en }),
      ...(data.description_de && { description_de: data.description_de }),
      ...(data.description_en && { description_en: data.description_en }),
      is_grundfahraufgabe: data.is_grundfahraufgabe,
    };

    if (topic) {
      await updateMutation.mutateAsync({ id: topic.id, data: payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending || isSubmitting;

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        {topic ? t('adk.curriculum.editTopic') : t('adk.curriculum.addTopic')}
      </Title>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Controller
          control={control}
          name="stage"
          render={({ field: { onChange, value, onBlur } }) => (
            <Select
              name="stage"
              label={t('adk.curriculum.form.stage')}
              options={adkStageOptions}
              value={value}
              onChange={(val) => onChange(val as AdkStage)}
              onBlur={onBlur}
              returnType="string"
              errorMessage={errors.stage?.message}
            />
          )}
        />

        <div className="flex gap-4">
          <Input
            type="number"
            label={t('adk.curriculum.form.topicNumber')}
            labelClassName="text-sm font-medium text-gray-900"
            placeholder="z.B. 5"
            className="w-32"
            {...register('topic_number')}
            error={errors.topic_number?.message}
            color="primary"
          />
        </div>

        <Input
          type="text"
          label={t('adk.curriculum.form.nameDe')}
          labelClassName="text-sm font-medium text-gray-900"
          placeholder={t('adk.curriculum.form.nameDePlaceholder')}
          {...register('name_de')}
          error={errors.name_de?.message}
          color="primary"
        />

        <Input
          type="text"
          label={t('adk.curriculum.form.nameEn')}
          labelClassName="text-sm font-medium text-gray-900"
          placeholder={t('adk.curriculum.form.nameEnPlaceholder')}
          {...register('name_en')}
          error={errors.name_en?.message}
          color="primary"
        />

        <Input
          type="text"
          label={t('adk.curriculum.form.descriptionDe')}
          labelClassName="text-sm font-medium text-gray-900"
          placeholder={t('adk.curriculum.form.descriptionDePlaceholder')}
          {...register('description_de')}
          error={errors.description_de?.message}
          color="primary"
        />

        <Input
          type="text"
          label={t('adk.curriculum.form.descriptionEn')}
          labelClassName="text-sm font-medium text-gray-900"
          placeholder={t('adk.curriculum.form.descriptionEnPlaceholder')}
          {...register('description_en')}
          error={errors.description_en?.message}
          color="primary"
        />

        <Controller
          name="is_grundfahraufgabe"
          control={control}
          render={({ field: { value, onChange } }) => (
            <SwitchComponent
              name="is_grundfahraufgabe"
              isSelected={value}
              onChange={onChange}
              className="mt-2"
            >
              {t('adk.curriculum.form.isGfa')}
            </SwitchComponent>
          )}
        />

        <div className="mt-4 flex justify-end gap-3">
          <Button
            className="w-auto"
            variant="outline"
            type="button"
            onClick={onClose}
          >
            {t('cancel')}
          </Button>
          <Button
            color="primary"
            type="submit"
            isLoading={isLoading}
            disabled={!isDirty || !isValid || isLoading}
            className="w-auto"
          >
            {topic ? t('save') : t('adk.curriculum.createTopic')}
          </Button>
        </div>
      </form>
    </div>
  );
}
