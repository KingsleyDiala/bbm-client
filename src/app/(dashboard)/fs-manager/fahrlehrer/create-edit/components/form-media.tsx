import { useFormContext } from 'react-hook-form';
import UploadZone from '@/components/ui/file-upload/upload-zone';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { useParams } from 'next/navigation';
import useInstructorStore from 'store/fs-manager/instructors';
import { TInstructor } from 'store/fs-manager/types';
import FeaturedAvatars from '../../../fahrschueler/create-edit/components/featured-avatars';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import React from 'react';
import { useQuery } from 'react-query';
import toast from 'react-hot-toast';
import { QUERY_KEYS } from '@/config/query-config';
import { featuredImageApi } from '@/data/api/helper/fahrschule/featured-image';

interface ProductMediaProps {
  className?: string;
  image?: TFile;
}

export default function InstructorMedia({
  className,
  ...props
}: ProductMediaProps) {
  const { getValues, setValue } = useFormContext();
  const instructors = useInstructorStore();
  const params = useParams();
  const id = params['id'] && (params['id'][0] as string);
  const defaultMedia = props.image
    ? props.image
    : id && (instructors.getInstructor(id) as TInstructor)?.image;

  const media = defaultMedia && {
    name: defaultMedia.file_name,
    url: defaultMedia.url,
    size: defaultMedia.size,
    type: defaultMedia.type,
  };

  // FETCH FEATURED AVATARS
  const avatarsQuery = useQuery({
    queryKey: QUERY_KEYS.AVATARS,
    queryFn: () => featuredImageApi.getAll(),
    onError: () => toast.error('Fehler beim Laden der Bilder!'),
    select: (data) => data.data.map((img) => img.file),
  });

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
      <UploadZone
        className="col-span-full"
        name="image_id"
        getValues={getValues}
        setValue={setValue}
        defaultFiles={defaultMedia ? [media] : undefined}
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
