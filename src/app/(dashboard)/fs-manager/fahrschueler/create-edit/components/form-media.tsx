'use client';

import { Controller, useFormContext } from 'react-hook-form';
import UploadZone from '@/components/ui/file-upload/upload-zone';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import toast from 'react-hot-toast';
import React from 'react';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { useQuery } from 'react-query';
import FeaturedAvatars from './featured-avatars';
import { QUERY_KEYS } from '@/config/query-config';
import { featuredImageApi } from '@/data/api/featured-image-api';
import { CreateStudentInput } from '@/utils/validators/create-student.schema';
import { isArray } from 'lodash';
import { useCommonTranslation } from '@/hooks/use-translation';

interface ProductMediaProps {
  className?: string;
  image?: TFile;
}

export default function StudentMedia({
  className,
  ...props
}: ProductMediaProps) {
  const { t } = useCommonTranslation();
  const { control, setValue } = useFormContext<CreateStudentInput>();
  const students = useStudentStore();
  const params = useParams();
  const id = params['id'] && (params['id'][0] as string);
  const [defaultMedia, setDefaultMedia] = React.useState<TFile | undefined>(
    props.image
      ? props.image
      : id
      ? (students.getStudent(id) as TStudent)?.image
      : undefined
  );

  // FETCH FEATURED AVATARS
  const avatarsQuery = useQuery({
    queryKey: QUERY_KEYS.AVATARS,
    queryFn: () => featuredImageApi.list(),
    onError: () => toast.error(t('toast.errors.loadImages')),
    select: (data) => data?.data?.map((item) => item.file) ?? [],
  });

  return (
    <FormGroup
      title={t('forms.sections.media')}
      description="Läd hier ein Schülerbild hoch"
      className={cn(className)}
    >
      <Controller
        name="new_image"
        control={control}
        render={({ field, fieldState }) => (
          <UploadZone
            placeholder={t('forms.placeholders.dropFile')}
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
      <Controller
        name="image_id"
        render={({ field }) => (
          <FeaturedAvatars
            avatars={avatarsQuery.data ?? []}
            isLoading={avatarsQuery.isLoading}
            selectedAvatar={avatarsQuery.data?.find(
              (img) => img?.id === field.value
            )}
            defaultOpen={false}
            onSelect={(image) => {
              field.onChange(image ? image.id : null);
              setDefaultMedia(image);
            }}
          />
        )}
      />
    </FormGroup>
  );
}
