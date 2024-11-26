import { useFormContext } from 'react-hook-form';
import UploadZone from '@/components/ui/file-upload/upload-zone';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { useParams } from 'next/navigation';
import useInstructorStore from 'store/fs-manager/instructors';
import { TInstructor } from 'store/fs-manager/types';

interface ProductMediaProps {
  className?: string;
}

export default function InstructorMedia({ className }: ProductMediaProps) {
  const { getValues, setValue } = useFormContext();
  const instructors = useInstructorStore();
  const params = useParams();
  const id = params['id'] && (params['id'][0] as string);
  const defaultMedia =
    id && (instructors.getInstructor(id) as TInstructor)?.image;

  const media = defaultMedia && {
    name: defaultMedia.file_name,
    url: defaultMedia.url,
    size: defaultMedia.file_size,
    type: defaultMedia.file_type,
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
    </FormGroup>
  );
}
