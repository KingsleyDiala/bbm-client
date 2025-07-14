import { useFormContext } from 'react-hook-form';
import UploadZone from '@/components/ui/file-upload/upload-zone';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import toast from 'react-hot-toast';
import imageApi from '@/data/api/fs-manager/upload-api';
import React, { useState } from 'react';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { useQuery } from 'react-query';
import FeaturedAvatars from './featured-avatars';
import { QUERY_KEYS } from '@/config/query-config';
import { featuredImageApi } from '@/data/api/helper/fahrschule/featured-image';

interface ProductMediaProps {
  className?: string;
  image?: TFile;
}

export default function StudentMedia({
  className,
  ...props
}: ProductMediaProps) {
  const { getValues, setValue } = useFormContext();
  const students = useStudentStore();
  const params = useParams();
  const id = params['id'] && (params['id'][0] as string);
  const defaultMedia = props.image
    ? props.image
    : id && (students.getStudent(id) as TStudent)?.image;
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [media, setMedia] = useState<
    | {
        name: string;
        url: string;
        size: number;
        type: string;
      }
    | undefined
  >(
    defaultMedia
      ? {
          name: defaultMedia?.file_name,
          url: defaultMedia?.url,
          size: defaultMedia?.size,
          type: defaultMedia?.type,
        }
      : undefined
  );

  // FETCH FEATURED AVATARS
  const avatarsQuery = useQuery({
    queryKey: QUERY_KEYS.AVATARS,
    queryFn: () => featuredImageApi.getAll(),
    onError: () => toast.error('Fehler beim Laden der Bilder!'),
    select: (data) => data?.data?.map((item) => item.file) ?? [],
  });

  const deleteFiles = async (
    url: string,
    callback: (index: number) => void,
    index: number
  ) => {
    try {
      setIsDeleting(true);
      // Delete file from uploadthing database
      await fetch('/api/uploadthing', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }), // Send the body as JSON
      });

      // Delete file from backend api
      await imageApi.delete([url]);

      // Delete file from UI
      callback(index);
      setMedia(undefined);

      toast.success('Bild gelöscht');
    } catch (error) {
      toast.error(
        'Fehler beim Löschen. Versuch es erneut oder kontaktiere den Support.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const imageId: string = getValues('image_id');

  const selectedAvatar: TFile | undefined = React.useMemo(() => {
    const image = props.image
      ? props.image
      : avatarsQuery.data?.find((img) => img?.id === imageId);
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
      title="Schülerbild hochladen"
      description="Läd hier ein Schülerbild hoch"
      className={cn(className)}
    >
      <UploadZone
        placeholder="Foto ablegen oder auswählen"
        className="col-span-full"
        name="image_id"
        getValues={getValues}
        setValue={setValue}
        defaultFiles={media ? [media] : undefined}
        deleteFile={deleteFiles}
        isDeleting={isDeleting}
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
