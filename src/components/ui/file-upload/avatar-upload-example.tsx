// Example usage of the refactored AvatarUpload component
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import AvatarUpload from './avatar-upload';
import { Button } from '@/components/ui/button';

interface FormData {
  avatar: File | string | null;
  name: string;
}

export default function AvatarUploadExample() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { handleSubmit, register, setValue, watch } = useForm<FormData>({
    defaultValues: {
      avatar: 'https://example.com/default-avatar.jpg', // Default image URL
      name: '',
    },
  });

  const currentAvatar = watch('avatar');

  const handleAvatarChange = (file: File | null) => {
    setSelectedFile(file);
    setValue('avatar', file);
  };

  const onSubmit = (data: FormData) => {
    console.log('Form data:', data);
    console.log('Selected file:', selectedFile);

    // Here you would typically upload the file to your server
    // and then save the returned URL to your database
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto max-w-md space-y-6 p-6"
    >
      <div>
        <label className="mb-2 block text-sm font-medium">Profile Avatar</label>
        <AvatarUpload
          value={currentAvatar || undefined}
          onChange={() => handleAvatarChange}
          placeholder="Upload avatar"
          size="lg"
          error={undefined} // Add validation error here if needed
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Name</label>
        <input
          {...register('name', { required: 'Name is required' })}
          className="w-full rounded-md border px-3 py-2"
          placeholder="Enter your name"
        />
      </div>

      <Button type="submit" className="w-full">
        Save Profile
      </Button>
    </form>
  );
}
