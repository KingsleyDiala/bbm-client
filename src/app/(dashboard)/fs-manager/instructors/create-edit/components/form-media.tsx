'use client';

import { Controller, useFormContext } from 'react-hook-form';
import UploadZone from '@/components/ui/file-upload/upload-zone';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { useParams } from 'next/navigation';
import useInstructorStore from 'store/fs-manager/instructors';
import { TInstructor } from 'store/fs-manager/types';
import FeaturedAvatars from '@/app/shared/fs-manager/featured-avatars';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { featuredImageApi } from '@/data/api/featured-image-api';
import { isArray } from 'lodash';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface ProductMediaProps {
  className?: string;
  image?: TFile;
}

export default function InstructorMedia({
  className,
  ...props
}: ProductMediaProps) {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const { getValues, setValue, control } = useFormContext();
  const instructors = useInstructorStore();
  const params = useParams();
  const id = params['id'] && (params['id'][0] as string);

  const [defaultMedia, setDefaultMedia] = React.useState<TFile | undefined>(
    props.image
      ? props.image
      : id
      ? (instructors.getInstructor(id) as TInstructor)?.image
      : undefined
  );

  // FETCH FEATURED AVATARS
  const avatarsQuery = useQuery({
    queryKey: [QUERY_KEYS.AVATARS],
    queryFn: () => featuredImageApi.list(),
    select: (data) => data.data.map((img) => img.file),
  });

  // Handle error (v5 pattern)
  React.useEffect(() => {
    if (avatarsQuery.error) {
      showError(t('toast.errors.loadImages'), { title: t('error') });
    }
  }, [avatarsQuery.error, t, showError]);

  const imageId: string = getValues('image_id');

  const selectedAvatar: TFile | undefined = React.useMemo(() => {
    const image = props.image
      ? props.image
      : avatarsQuery.data?.find((image) => image.id === imageId);
    if (image) return image;
  }, [imageId]);

  const onSelectFeaturedAvatar = (image: TFile | undefined) => {
    if (image) {
      setValue('image_id', image.id, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
    } else {
      setValue('image_id', null, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
    }
  };

  return (
    <FormGroup
      title="Ein Bild hochladen"
      description="Lade hier ein Bild hoch, das sich auf den Fahrlehrer bezieht"
      className={cn(className)}
    >
      <Controller
        name="new_image"
        control={control}
        render={({ field, fieldState }) => (
          <UploadZone
            placeholder="Foto ablegen oder auswählen"
            className="col-span-full"
            value={field.value}
            onChange={(file) => {
              field.onChange(file);
              if ((isArray(file) && file.length) || file instanceof File) {
                setValue('image_id', undefined, {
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
                setValue('image_id', null, {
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
      <FeaturedAvatars
        avatars={avatarsQuery.data ?? []}
        isLoading={avatarsQuery.isLoading}
        selectedAvatar={selectedAvatar}
        defaultOpen={false}
        onSelect={onSelectFeaturedAvatar}
      />
    </FormGroup>
  );
}
