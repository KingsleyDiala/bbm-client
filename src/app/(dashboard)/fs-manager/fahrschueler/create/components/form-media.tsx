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
      title="Upload new student images"
      description="Upload student image here"
      className={cn(className)}
    >
      <UploadZone
        className="col-span-full"
        name="studentImage"
        getValues={getValues}
        setValue={setValue}
      />
    </FormGroup>
  );
}
