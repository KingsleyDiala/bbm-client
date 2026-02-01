'use client';

import React, { useCallback, useState, useEffect, useRef } from 'react';
import { useDropzone } from '@uploadthing/react';
import { generateClientDropzoneAccept } from 'uploadthing/client';
import {
  PiTrashBold,
  PiUploadSimpleBold,
  PiFilePdf,
  PiImage,
  PiFile,
  PiEye,
} from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import { FieldError } from '@/components/ui/field-error';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { uploadApi } from '@/data/api/upload-api';
import toast from 'react-hot-toast';
import { Spinner } from '@heroui/react';
import prettyBytes from 'pretty-bytes';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface SingleFileUploadProps {
  label?: string;
  value?: string | null; // file_id
  onChange?: (fileId: string | null) => void;
  className?: string;
  accept?: string[];
  error?: string;
  placeholder?: string;
  existingFile?: TFile | null;
  disabled?: boolean;
  /** When true, prevents auto-deletion of uploaded file on unmount (set to true before form submission) */
  preventDeleteOnUnmount?: boolean;
  /** Callback to open file preview */
  onPreview?: (file: TFile) => void;
  /** When true, uploads file to private bucket (required for sensitive documents like compliance docs) */
  isPrivate?: boolean;
}

/**
 * Single file upload component with preview
 * Uploads file immediately and returns file_id
 * If unmounted without preventDeleteOnUnmount=true, newly uploaded files will be auto-deleted
 */
export function SingleFileUpload({
  label,
  value: _value, // Kept for future controlled component support
  onChange,
  className,
  accept = ['image/*', 'application/pdf'],
  error,
  placeholder,
  existingFile,
  disabled,
  preventDeleteOnUnmount = false,
  onPreview,
  isPrivate = false,
}: SingleFileUploadProps) {
  const t = useTranslations('compliance');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();
  const [_file, setFile] = useState<File | null>(null); // Used for tracking upload state
  const [uploadedFile, setUploadedFile] = useState<TFile | null>(
    existingFile || null
  );
  const [isUploading, setIsUploading] = useState(false);

  // Refs for cleanup logic - track newly uploaded files that should be deleted on cancel
  const uploadedFileIdRef = useRef<string | null>(null);
  const existingFileIdRef = useRef<string | undefined>(existingFile?.id);
  const preventDeleteRef = useRef(preventDeleteOnUnmount);

  // Keep refs in sync with props
  useEffect(() => {
    preventDeleteRef.current = preventDeleteOnUnmount;
  }, [preventDeleteOnUnmount]);

  useEffect(() => {
    existingFileIdRef.current = existingFile?.id;
  }, [existingFile?.id]);

  // Cleanup on unmount - delete newly uploaded files if form was cancelled
  useEffect(() => {
    return () => {
      const uploadedId = uploadedFileIdRef.current;
      const existingId = existingFileIdRef.current;

      // Only delete if:
      // 1. We uploaded a new file in this session
      // 2. It's not the original existingFile
      // 3. preventDelete is not set (form wasn't submitted)
      if (
        uploadedId &&
        uploadedId !== existingId &&
        !preventDeleteRef.current
      ) {
        uploadApi.deleteFile(uploadedId).catch(() => {
          // Silently fail - file might already be deleted or in use
        });
      }
    };
  }, []);

  // Helper function for file type icon
  const getFileIcon = () => {
    if (!uploadedFile) return <PiFile className="h-8 w-8 text-gray-500" />;
    const fileName = (
      uploadedFile.original_name ||
      uploadedFile.file_name ||
      ''
    ).toLowerCase();
    const ext = fileName.split('.').pop() || '';
    if (ext === 'pdf') {
      return <PiFilePdf className="h-8 w-8 text-red-500" />;
    }
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
      return <PiImage className="h-8 w-8 text-blue-500" />;
    }
    return <PiFile className="h-8 w-8 text-gray-500" />;
  };

  // Sync existingFile prop
  useEffect(() => {
    if (existingFile) {
      setUploadedFile(existingFile);
    }
  }, [existingFile]);

  const uploadFile = useCallback(
    async (selectedFile: File) => {
      setIsUploading(true);
      try {
        const response = await uploadApi.uploadFile(selectedFile, {
          private: isPrivate,
        });
        // httpClient already unwraps response.data, so access .data directly
        const fileData = response.data?.file;
        if (response.success && fileData) {
          setUploadedFile(fileData);
          uploadedFileIdRef.current = fileData.id; // Track for cleanup
          onChange?.(fileData.id);
          // No success toast - file upload is a silent operation
        } else {
          showError(t('upload.error'), { title: tCommon('error') });
        }
      } catch (error) {
        console.error('Upload failed:', error);
        showError(t('upload.error'), { title: tCommon('error') });
      } finally {
        setIsUploading(false);
        setFile(null);
      }
    },
    [isPrivate, onChange, t, tCommon, showError]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0 && !disabled) {
        const selectedFile = acceptedFiles[0];
        setFile(selectedFile);
        uploadFile(selectedFile);
      }
    },
    [disabled, uploadFile]
  );

  const handleRemove = async () => {
    if (uploadedFile) {
      try {
        await uploadApi.deleteFile(uploadedFile.id);
        // Clear the ref so cleanup doesn't try to delete again
        uploadedFileIdRef.current = null;
        toast.success(t('upload.deleted'));
      } catch (error) {
        console.error('Failed to delete file:', error);
      }
    }
    setUploadedFile(null);
    setFile(null);
    onChange?.(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept ? generateClientDropzoneAccept(accept) : undefined,
    multiple: false,
    disabled: disabled || isUploading,
  });

  // Show uploaded file info with icon
  if (uploadedFile) {
    return (
      <div className={cn('grid gap-1.5', className)}>
        {label && (
          <span className="block text-sm font-medium text-gray-900">
            {label}
          </span>
        )}
        <div className="relative flex items-center gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
          {/* File type icon */}
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-md bg-gray-100">
            {getFileIcon()}
          </div>

          {/* File info */}
          <div className="min-w-0 flex-1">
            <Text className="truncate text-sm font-medium text-gray-900">
              {uploadedFile.original_name || uploadedFile.file_name}
            </Text>
            {uploadedFile.size && (
              <Text className="text-xs text-gray-500">
                {prettyBytes(uploadedFile.size)}
              </Text>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {onPreview && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="p-2"
                onClick={() => onPreview(uploadedFile)}
                title={t('preview.title')}
              >
                <PiEye className="h-4 w-4" />
              </Button>
            )}
            {!disabled && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                color="danger"
                className="p-2"
                onClick={handleRemove}
              >
                <PiTrashBold className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        {error && <FieldError error={error} />}
      </div>
    );
  }

  // Show upload zone
  return (
    <div className={cn('grid gap-1.5', className)}>
      {label && (
        <span className="block text-sm font-medium text-gray-900">{label}</span>
      )}
      <div
        {...getRootProps()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-6 py-8 transition-all duration-200',
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-gray-300 bg-gray-50 hover:!border-primary hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-30 dark:hover:bg-gray-50',
          disabled && 'cursor-not-allowed opacity-50',
          error && 'border-red-500'
        )}
      >
        <input {...getInputProps()} />
        {isUploading ? (
          <>
            <Spinner size="md" />
            <Text className="text-sm text-gray-500">
              {t('upload.uploading')}
            </Text>
          </>
        ) : (
          <>
            <PiUploadSimpleBold className="h-10 w-10 text-gray-400" />
            <Text className="text-center text-sm text-gray-500">
              {placeholder || t('upload.placeholder')}
            </Text>
            <Text className="text-xs text-gray-400">
              {t('upload.supportedFormats')}
            </Text>
          </>
        )}
      </div>
      {error && <FieldError error={error} />}
    </div>
  );
}

export default SingleFileUpload;
