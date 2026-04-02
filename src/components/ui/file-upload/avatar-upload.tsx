'use client';

import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';
import { Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import UploadIcon from '@/components/shape/upload';
import { FieldError } from '@/components/ui/field-error';
import { PiPencilSimple } from 'react-icons/pi';
import toast from 'react-hot-toast';
import { useTranslations } from 'next-intl';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import ImageCropModal from './image-crop-modal';

interface AvatarUploadProps {
  value?: string | File | undefined;
  onChange?: (file: File | undefined) => void;
  className?: string;
  error?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  disabled?: boolean;
  /** Enable crop modal before accepting the image */
  enableCrop?: boolean;
  /** Aspect ratio for crop (width/height). E.g. 4/5 = 0.8. Only used when enableCrop is true. */
  cropAspectRatio?: number;
  /** Target output width in pixels after crop. Only used when enableCrop is true. */
  cropOutputWidth?: number;
}

const sizeClasses = {
  sm: 'h-24 w-24',
  md: 'h-32 w-32',
  lg: 'h-40 w-40',
  xl: 'h-48 w-full max-w-xs rounded-xl',
};

export default function AvatarUpload({
  value,
  onChange,
  className,
  error,
  placeholder = '',
  size = 'lg',
  disabled = false,
  enableCrop = false,
  cropAspectRatio,
  cropOutputWidth,
}: AvatarUploadProps) {
  const t = useTranslations('common');
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { openModal, closeModal } = useStackedModal();

  // Determine what image to display
  const displayImage = preview || (typeof value === 'string' ? value : null);

  const acceptCroppedFile = useCallback(
    (croppedFile: File) => {
      const previewUrl = URL.createObjectURL(croppedFile);
      setPreview(previewUrl);
      onChange?.(croppedFile);
      closeModal();
    },
    [onChange, closeModal]
  );

  const handleFileSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];

      if (file) {
        // Validate file type
        if (!file.type.startsWith('image/')) {
          toast.error(t('avatarUpload.invalidFileType'));
          return;
        }

        if (enableCrop) {
          // Open crop modal
          const tempUrl = URL.createObjectURL(file);
          openModal(
            <ImageCropModal
              imageSrc={tempUrl}
              fileName={file.name}
              mimeType={file.type}
              aspectRatio={cropAspectRatio}
              outputWidth={cropOutputWidth}
              onCrop={(croppedFile) => {
                URL.revokeObjectURL(tempUrl);
                acceptCroppedFile(croppedFile);
              }}
              onClose={() => {
                URL.revokeObjectURL(tempUrl);
                closeModal();
              }}
            />,
            { size: 'lg' }
          );
        } else {
          // Direct upload without crop
          const previewUrl = URL.createObjectURL(file);
          setPreview(previewUrl);
          onChange?.(file);
        }
      }
    },
    [onChange, enableCrop, openModal, closeModal, acceptCroppedFile]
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
              sizes="200px"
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
              <Text className="text-xs font-medium">{t('avatarUpload.change')}</Text>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 p-4">
              <UploadIcon className="h-8 w-8 text-gray-400" />
              <Text className="text-sm font-medium text-gray-600">
                {placeholder || t('avatarUpload.selectFile')}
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
            title={t('avatarUpload.remove')}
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
