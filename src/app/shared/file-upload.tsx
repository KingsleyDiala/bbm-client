'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import cn from '@/utils/class-names';
import { PiArrowLineDownBold, PiTrashBold, PiXBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { ActionIcon } from '@/components/ui/action-icon';
import Upload from '@/components/ui/upload';
import SimpleBar from '@/components/ui/simplebar';
import toast from 'react-hot-toast';
import { uploadApi } from '@/data/api/upload-api';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { getFileIconByType } from '@/utils/get-file-icon-by-type';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from './modal-views/modal-stack/use-modal-stack';

type AcceptedFiles = 'img' | 'pdf' | 'csv' | 'imgAndPdf' | 'all';

export default function FileUpload({
  label,
  btnLabel,
  fieldLabel,
  multiple = true,
  accept = 'all',
}: {
  label?: string;
  fieldLabel?: string;
  btnLabel?: string;
  multiple?: boolean;
  accept?: AcceptedFiles;
}) {
  const { closeModal } = useStackedModal();
  const queryClient = useQueryClient();
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const [isLoading, setIsLoading] = useState(false); // Track upload state

  async function handleFileUpload(files: File[]) {
    if (files.length) {
      setIsLoading(true);
      try {
        const response = await uploadApi.uploadMultipleFiles(files);
        // Backend returns data directly, not wrapped in ApiResponse
        const responseData = response.data as any;

        if (responseData.success === false) {
          showError(responseData.message || t('fileUpload.uploadError'), {
            title: t('error'),
          });
          return;
        }

        await queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.FILES_QUERY],
        });
        await queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.FILES_ANALYTICS],
        });
        toast.success(
          <Text as="b">
            {responseData.message || t('fileUpload.uploadSuccess')}
          </Text>
        );
        closeModal();
      } catch (error) {
        showError(t('fileUpload.uploadError'), { title: t('error') });
      } finally {
        setIsLoading(false);
      }
    } else {
      showError(t('fileUpload.dropFile'), { title: t('error') });
    }
  }

  return (
    <div className="m-auto px-5 pb-8 pt-5 @lg:pt-6 @2xl:px-7">
      <div className="mb-6 flex items-center justify-between">
        <Title as="h3" className="text-lg">
          {label ?? t('fileUpload.uploadFiles')}
        </Title>
        <ActionIcon
          size="sm"
          variant="text"
          onClick={() => closeModal()}
          className="p-0 text-gray-500 hover:!text-gray-900"
        >
          <PiXBold className="h-[18px] w-[18px]" />
        </ActionIcon>
      </div>

      <FileInput
        handleFileUpload={handleFileUpload}
        accept={accept}
        multiple={multiple}
        label={fieldLabel}
        btnLabel={btnLabel ?? t('fileUpload.upload')}
        isLoading={isLoading} // Pass loading state
      />
    </div>
  );
}

export const FileInput = ({
  label,
  btnLabel,
  multiple = true,
  accept = 'img',
  className,
  isLoading = false,
  ...props
}: {
  className?: string;
  label?: React.ReactNode;
  multiple?: boolean;
  btnLabel?: string;
  accept?: AcceptedFiles;
  isLoading?: boolean;
  handleFileUpload: (files: File[]) => void;
}) => {
  const { t } = useCommonTranslation();
  const [files, setFiles] = useState<Array<File>>([]);
  const imageRef = useRef<HTMLInputElement>(null);

  function handleFileDrop(event: React.ChangeEvent<HTMLInputElement>) {
    const uploadedFiles = (event.target as HTMLInputElement).files;
    const newFiles = Object.entries(uploadedFiles as object)
      .map((file) => {
        if (file[1]) return file[1];
      })
      .filter((file) => file !== undefined);
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }

  function handleImageDelete(index: number) {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    (imageRef.current as HTMLInputElement).value = '';
  }

  return (
    <div className={className}>
      <Upload
        label={label}
        ref={imageRef}
        accept={accept}
        multiple={multiple}
        onChange={(event) => handleFileDrop(event)}
        className="mb-6 min-h-[280px] justify-center border-dashed bg-gray-50 dark:bg-transparent"
      />

      {files.length > 1 ? (
        <Text className="mb-2 text-gray-500">
          {t('fileUpload.files', { count: files.length })}
        </Text>
      ) : null}

      {files.length > 0 && (
        <SimpleBar className="max-h-[280px]">
          <div className="grid grid-cols-1 gap-4">
            {files?.map((file: File, index: number) => (
              <div
                className="flex min-h-[58px] w-full items-center rounded-xl border border-gray-200 px-3 dark:border-gray-300"
                key={file.name}
              >
                <div className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 object-cover px-2 py-1.5 dark:bg-transparent">
                  {file.type.includes('image') ? (
                    <Image
                      src={URL.createObjectURL(file)}
                      fill
                      className=" object-contain"
                      priority
                      alt={file.name}
                      sizes="(max-width: 768px) 100vw"
                    />
                  ) : (
                    <>{getFileIconByType(file.type)}</>
                  )}
                </div>
                <div className="truncate px-2.5">{file.name}</div>
                <ActionIcon
                  onClick={() => handleImageDelete(index)}
                  size="sm"
                  variant="flat"
                  color="danger"
                  className="ms-auto flex-shrink-0 p-0 dark:bg-red-dark/20"
                >
                  <PiTrashBold className="w-6" />
                </ActionIcon>
              </div>
            ))}
          </div>
        </SimpleBar>
      )}
      <div className="mt-4 flex justify-end gap-3">
        <Button
          variant="outline"
          className={cn(!files.length && 'hidden', 'w-full')}
          onClick={() => setFiles([])}
        >
          {t('fileUpload.reset')}
        </Button>
        <Button
          color="primary"
          className="w-full"
          onClick={() => props.handleFileUpload(files)}
          isLoading={isLoading}
        >
          <PiArrowLineDownBold className="me-1.5 h-[17px] w-[17px]" />
          {btnLabel ?? t('fileUpload.upload')}
        </Button>
      </div>
    </div>
  );
};
