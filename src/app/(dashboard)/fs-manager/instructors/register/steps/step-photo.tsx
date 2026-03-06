'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import UploadZone from '@/components/ui/file-upload/upload-zone';
import cn from '@/utils/class-names';
import type { FullInstructorSchemaType } from '../types';
import FeaturedAvatars from '@/app/shared/fs-manager/featured-avatars';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { featuredImageApi } from '@/data/api/featured-image-api';
import { isArray } from 'lodash';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface StepPhotoProps {
  className?: string;
  existingImage?: TFile;
}

export default function StepPhoto({
  className,
  existingImage,
}: StepPhotoProps) {
  const t = useTranslations('common.instructorRegistration.steps.photo');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();
  const { getValues, setValue, control } =
    useFormContext<FullInstructorSchemaType>();

  const [defaultMedia, setDefaultMedia] = React.useState<TFile | undefined>(
    existingImage
  );

  // Fetch featured avatars
  const avatarsQuery = useQuery({
    queryKey: [QUERY_KEYS.AVATARS],
    queryFn: () => featuredImageApi.list(),
    select: (data) => data.data.map((img) => img.file),
  });

  // Handle error (v5 pattern)
  React.useEffect(() => {
    if (avatarsQuery.error) {
      showError(t('loadingError'), { title: tCommon('error') });
    }
  }, [avatarsQuery.error, t, tCommon, showError]);

  const imageId: string = getValues('photo.image_id');

  const selectedAvatar: TFile | undefined = React.useMemo(() => {
    const image = existingImage
      ? existingImage
      : avatarsQuery.data?.find((image) => image.id === imageId);
    if (image) return image;
  }, [imageId, existingImage, avatarsQuery.data]);

  const onSelectFeaturedAvatar = (image: TFile | undefined) => {
    if (image) {
      setValue('photo.image_id', image.id, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
      setValue('photo.new_image', undefined, {
        shouldDirty: true,
      });
      setDefaultMedia(undefined);
    } else {
      setValue('photo.image_id', null, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
    }
  };

  return (
    <div className={cn('flex flex-1 flex-col space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">{t('title')}</h3>
        <p className="mt-1 text-sm text-gray-500">{t('description')}</p>
      </div>

      {/* Upload Zone */}
      <div className="grid gap-6">
        <Controller
          name="photo.new_image"
          control={control}
          render={({ field, fieldState }) => (
            <UploadZone
              placeholder={t('dragDrop')}
              className="col-span-full"
              value={field.value}
              onChange={(file) => {
                field.onChange(file);
                if ((isArray(file) && file.length) || file instanceof File) {
                  setValue('photo.image_id', undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                    shouldTouch: true,
                  });
                  setDefaultMedia(undefined);
                }
              }}
              accept={['image/*']}
              multiple={false}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              defaultUploadedFiles={defaultMedia ? [defaultMedia] : []}
              onDeleteUploadFiles={(files) => {
                if (
                  defaultMedia &&
                  files.some((x) => x.id === defaultMedia?.id)
                ) {
                  setValue('photo.image_id', null, {
                    shouldValidate: true,
                    shouldDirty: true,
                    shouldTouch: true,
                  });
                  setDefaultMedia(undefined);
                }
              }}
            />
          )}
        />

        {/* Featured Avatars */}
        <FeaturedAvatars
          avatars={avatarsQuery.data ?? []}
          isLoading={avatarsQuery.isLoading}
          selectedAvatar={selectedAvatar}
          defaultOpen={false}
          onSelect={onSelectFeaturedAvatar}
        />
      </div>
    </div>
  );
}
