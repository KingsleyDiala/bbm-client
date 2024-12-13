import { useFormContext } from 'react-hook-form';
import UploadZone from '@/components/ui/file-upload/upload-zone';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';

interface ProductMediaProps {
  className?: string;
}

export default function StudentMedia({ className }: ProductMediaProps) {
  const { getValues, setValue } = useFormContext();
  const instructors = useStudentStore();
  const params = useParams();
  const id = params['id'] && (params['id'][0] as string);
  const defaultMedia = id && (instructors.getStudent(id) as TStudent)?.image;

  const media = defaultMedia && {
    name: defaultMedia.file_name,
    url: defaultMedia.url,
    size: defaultMedia.file_size,
    type: defaultMedia.file_type,
  };

  return (
    <FormGroup
      title="Schülerbild hochladen"
      description="Läd hier ein Schülerbild hoch"
      className={cn(className)}
    >
      <UploadZone
        className="col-span-full"
        name="image_id"
        getValues={getValues}
        setValue={setValue}
        defaultFiles={media ? [media] : undefined}
      />
    </FormGroup>
  );
}
