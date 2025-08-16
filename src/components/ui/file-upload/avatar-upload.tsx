'use client';

import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';
import { Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import UploadIcon from '@/components/shape/upload';
import { FieldError } from '@/components/ui/field-error';
import { PiPencilSimple } from 'react-icons/pi';

interface AvatarUploadProps {
  value?: string | File | undefined;
  onChange?: (file: File | undefined) => void;
  className?: string;
  error?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

const sizeClasses = {
  sm: 'h-24 w-24',
  md: 'h-32 w-32',
  lg: 'h-40 w-40',
};

export default function AvatarUpload({
  value,
  onChange,
  className,
  error,
  placeholder = 'Datei auswählen',
  size = 'lg',
  disabled = false,
}: AvatarUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Determine what image to display
  const displayImage = preview || (typeof value === 'string' ? value : null);

  const handleFileSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];

      if (file) {
        // Validate file type
        if (!file.type.startsWith('image/')) {
          alert('Bitte wählen Sie eine gültige Bilddatei aus.');
          return;
        }

        // Create preview URL
        const previewUrl = URL.createObjectURL(file);
        setPreview(previewUrl);

        // Call onChange with the selected file
        onChange?.(file);
      }
    },
    [onChange]
  );

  const handleClick = useCallback(() => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  }, [disabled]);

  const handleClear = useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();

      // Clear preview
      if (preview) {
        URL.revokeObjectURL(preview);
        setPreview(null);
      }

      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Call onChange with null
      onChange?.(undefined);
    },
    [preview, onChange]
  );

  return (
    <div className={cn('grid gap-5', className)}>
      <div
        className={cn(
          'relative grid place-content-center rounded-full border border-gray-300 transition-all duration-200',
          sizeClasses[size],
          !disabled && 'cursor-pointer hover:border-gray-400',
          disabled && 'cursor-not-allowed opacity-50'
        )}
        onClick={handleClick}
      >
        {/* Background image */}
        {displayImage && (
          <div className="absolute inset-0 overflow-hidden rounded-full">
            <Image
              fill
              alt="Avatar preview"
              src={displayImage}
              className="rounded-full object-cover"
            />
          </div>
        )}

        {/* Foreground content */}
        <div
          className={cn(
            'relative z-10 grid place-content-center text-center',
            displayImage && 'rounded-full bg-black/60 p-4 text-white'
          )}
        >
          {displayImage ? (
            <div className="flex flex-col items-center gap-2">
              <PiPencilSimple className="h-5 w-5" />
              <Text className="text-xs font-medium">Ändern</Text>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 p-4">
              <UploadIcon className="h-8 w-8 text-gray-400" />
              <Text className="text-sm font-medium text-gray-600">
                {placeholder}
              </Text>
            </div>
          )}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
          disabled={disabled}
        />

        {/* Clear button for selected images */}
        {displayImage && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute -right-2 -top-2 z-20 rounded-full bg-red-500 p-1 text-white transition-colors duration-200 hover:bg-red-600"
            title="Bild entfernen"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {error && <FieldError error={error} />}
    </div>
  );
}
