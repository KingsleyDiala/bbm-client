import { useFormContext } from 'react-hook-form';
import UploadZone from '@/components/ui/file-upload/upload-zone';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';

interface ProductMediaProps {
  className?: string;
}

export default function StudentMedia({ className }: ProductMediaProps) {
  const { getValues, setValue } = useFormContext();

  return (
    <FormGroup
      title="Ein Bild hochladen"
      description="Lade hier ein Bild hoch, das sich auf den Fahrlehrer bezieht"
      className={cn(className)}
    >
      <UploadZone
        className="col-span-full"
        name="instructorImage"
        getValues={getValues}
        setValue={setValue}
      />
    </FormGroup>
  );
}
