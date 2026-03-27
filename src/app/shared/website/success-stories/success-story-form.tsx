'use client';

import { useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Textarea, Button, Switch, Title, ActionIcon } from 'rizzui';
import { PiXBold } from 'react-icons/pi';
import {
  websiteApi,
  TWebsiteSuccessStory,
} from '@/data/api/helper/fahrschule/website';
import { uploadApi } from '@/data/api/upload-api';
import AvatarUpload from '@/components/ui/file-upload/avatar-upload';
import { useTranslations } from 'next-intl';

interface SuccessStoryFormProps {
  story?: TWebsiteSuccessStory;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SuccessStoryForm({
  story,
  onClose,
  onSuccess,
}: SuccessStoryFormProps) {
  const t = useTranslations('website');
  const isEditing = !!story;

  const storySchema = useMemo(
    () =>
      z.object({
        quote: z
          .string()
          .min(
            1,
            t('common.validation.required', {
              field: t('successStories.fields.quote'),
            })
          ),
        class_name: z.string().optional().nullable(),
        rating: z
          .number()
          .int()
          .min(1)
          .max(5)
          .optional()
          .nullable(),
        sort_order: z.number().int().min(0).optional(),
        is_active: z.boolean().optional(),
        photo: z
          .union([z.instanceof(File), z.string(), z.undefined()])
          .optional(),
      }),
    [t]
  );

  type FormValues = z.infer<typeof storySchema>;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(storySchema),
    defaultValues: {
      quote: story?.quote || '',
      class_name: story?.class_name || '',
      rating: story?.rating ?? null,
      sort_order: story?.sort_order ?? 0,
      is_active: story?.is_active ?? true,
      photo: story?.image?.url || undefined,
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      let imageId: string | null = story?.image_id || null;
      const oldImageId = story?.image_id || null;

      // Upload photo if a new file was selected
      if (values.photo instanceof File) {
        const uploadResponse = await uploadApi.uploadFile(values.photo);
        imageId = uploadResponse.data.file.id;

        // Delete the old image after successful upload (non-blocking)
        if (oldImageId && oldImageId !== imageId) {
          uploadApi.deleteFile(oldImageId).catch((err) => {
            console.warn('Failed to delete old photo:', err);
          });
        }
      } else if (values.photo === undefined && oldImageId) {
        // Photo was cleared — delete the old image
        uploadApi.deleteFile(oldImageId).catch((err) => {
          console.warn('Failed to delete cleared photo:', err);
        });
        imageId = null;
      }

      // Clean empty strings to null for optional fields
      const { photo: _photo, ...rest } = values;
      const payload = {
        ...rest,
        class_name: rest.class_name || null,
        rating: rest.rating || null,
        image_id: imageId,
      };

      if (isEditing) {
        return websiteApi.updateSuccessStory(story.id, payload);
      }
      return websiteApi.createSuccessStory(payload);
    },
    onSuccess: (response) => {
      toast.success(
        response.data.message ||
          (isEditing
            ? t('successStories.toast.updated')
            : t('successStories.toast.created'))
      );
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.saveError'));
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Title as="h3">
          {isEditing
            ? t('successStories.editStory')
            : t('successStories.addStory')}
        </Title>
        <ActionIcon variant="outline" onClick={onClose}>
          <PiXBold className="h-4 w-4" />
        </ActionIcon>
      </div>

      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-4"
      >
        {/* Photo Upload */}
        <div className="flex justify-center">
          <Controller
            name="photo"
            control={control}
            render={({ field }) => (
              <AvatarUpload
                value={field.value}
                onChange={field.onChange}
                size="lg"
                enableCrop
                cropAspectRatio={5 / 4}
                cropOutputWidth={400}
              />
            )}
          />
        </div>

        <Textarea
          color="primary"
          label={t('successStories.fields.quote')}
          placeholder={t('successStories.fields.quotePlaceholder')}
          rows={4}
          {...register('quote')}
          error={errors.quote?.message}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            color="primary"
            label={t('successStories.fields.className')}
            placeholder={t('successStories.fields.classNamePlaceholder')}
            {...register('class_name')}
          />
          <Input
            color="primary"
            label={t('successStories.fields.rating') + ' (1-5)'}
            type="number"
            min={1}
            max={5}
            {...register('rating', {
              setValueAs: (v) => {
                if (v === '' || v === null || v === undefined) return null;
                return parseInt(v, 10);
              },
            })}
            error={errors.rating?.message}
          />
        </div>

        <Input
          color="primary"
          label={t('successStories.fields.sortOrder')}
          type="number"
          {...register('sort_order', { valueAsNumber: true })}
        />

        <Switch
          color="primary"
          label={t('successStories.fields.active')}
          checked={watch('is_active')}
          onChange={(e) =>
            setValue('is_active', (e.target as HTMLInputElement).checked)
          }
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            {t('common.actions.cancel')}
          </Button>
          <Button type="submit" color="primary" isLoading={mutation.isPending}>
            {isEditing ? t('common.actions.save') : t('common.actions.create')}
          </Button>
        </div>
      </form>
    </div>
  );
}
