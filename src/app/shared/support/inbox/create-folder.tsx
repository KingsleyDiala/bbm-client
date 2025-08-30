'use client';

import { useState } from 'react';
import { SubmitHandler } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Form } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  CreateFolderInput,
  createFolderSchema,
} from '@/utils/validators/create-folder.schema';

// main category form component for create and update category
export default function CreateFolder({ onClose }: { onClose: () => void }) {
  const [reset, setReset] = useState({});
  const [isLoading, setLoading] = useState(false);
  const tForm = useTranslations('forms');

  const onSubmit: SubmitHandler<CreateFolderInput> = (data) => {
    // set timeout ony required to display loading state of the create category button
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      console.log('data', data);
      setReset({
        name: '',
      });
      onClose();
    }, 600);
  };

  return (
    <Form<CreateFolderInput>
      resetValues={reset}
      onSubmit={onSubmit}
      validationSchema={createFolderSchema(tForm)}
      className="isomorphic-form flex flex-grow flex-col @container"
    >
      {({ register, formState: { errors } }) => (
        <>
          <div className="flex-grow pb-10">
            <Input
              label="Folder Name"
              placeholder="Folder name"
              {...register('name')}
              error={errors.name?.message}
            />
          </div>

          <div className="flex items-center justify-end gap-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="w-full @xl:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isLoading}
              className="w-full @xl:w-auto"
            >
              Create Folder
            </Button>
          </div>
        </>
      )}
    </Form>
  );
}
