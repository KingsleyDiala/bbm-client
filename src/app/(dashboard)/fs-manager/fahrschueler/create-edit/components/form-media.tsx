import { useFormContext } from 'react-hook-form';
import UploadZone from '@/components/ui/file-upload/upload-zone';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import toast from 'react-hot-toast';
import imageApi from '@/data/api/fs-manager/upload-api';
import { useState } from 'react';
import { TImage } from '@/data/api/helper/fahrschule/upload';

interface ProductMediaProps {
  className?: string;
  image?: TImage;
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
          size: defaultMedia?.file_size,
          type: defaultMedia?.file_type,
        }
      : undefined
  );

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
    </FormGroup>
  );
}
