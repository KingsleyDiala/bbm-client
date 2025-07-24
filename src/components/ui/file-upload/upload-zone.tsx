'use client';

import Image from 'next/image';
import isEmpty from 'lodash/isEmpty';
import prettyBytes from 'pretty-bytes';
import React, { useCallback, useState } from 'react';
import { useDropzone } from '@uploadthing/react';
import { PiCheckBold, PiTrashBold, PiUploadSimpleBold } from 'react-icons/pi';
import { generateClientDropzoneAccept } from 'uploadthing/client';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import UploadIcon from '@/components/shape/upload';
import { FieldError } from '@/components/ui/field-error';
import { endsWith, isArray } from 'lodash';
import { Spinner } from '@heroui/react';
import { TFile } from '@/data/api/helper/fahrschule/upload';

interface UploadZoneProps {
  label?: string;
  value?: File | File[] | undefined;
  onChange?: (value: File | File[] | undefined) => void;
  className?: string;
  accept?: string[];
  multiple?: boolean;
  onBlur?: VoidFunction;
  onUpload?: (files: File | File[]) => void;
  onDeleteUploadFiles?: (files: TFile[]) => void;
  error?: string;
  placeholder?: string;
  defaultUploadedFiles?: TFile[];
}

export default function UploadZone({
  label,
  className,
  error,
  defaultUploadedFiles = [],
  ...props
}: UploadZoneProps) {
  const [files, setFiles] = useState<File[]>(
    props.value ? (isArray(props.value) ? props.value : [props.value]) : []
  );
  const [uploadedItems, setUploadedItems] =
    useState<TFile[]>(defaultUploadedFiles);

  React.useEffect(() => {
    setUploadedItems(defaultUploadedFiles);
  }, [defaultUploadedFiles]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const newFiles = props.multiple
        ? [...files, ...acceptedFiles]
        : [acceptedFiles[0]];
      setFiles(newFiles);
      // Always call onChange with the new value (array, single file, or null)
      if (props.onChange) {
        if (props.multiple) {
          props.onChange(newFiles.length ? newFiles : undefined);
        } else {
          props.onChange(newFiles[0] || undefined);
        }
      }
    },
    [files, props.onChange, props.multiple]
  );

  function handleRemoveFile(index: number) {
    const updatedFiles = [...files];
    updatedFiles.splice(index, 1);
    setFiles(updatedFiles);
    // Always call onChange with the new value (array, single file, or null)
    if (props.onChange) {
      if (props.multiple) {
        props.onChange(updatedFiles.length ? updatedFiles : undefined);
      } else {
        props.onChange(updatedFiles[0] || undefined);
      }
    }
  }

  function handleRemoveUploadedFile(file: TFile) {
    // Remove the file at the specified index
    setUploadedItems((prev) => prev.filter((item) => item.id !== file.id));
    props.onDeleteUploadFiles && props.onDeleteUploadFiles([file]);
  }

  // const uploadedItem = isEmpty(getValues(name)) ? [] : getValues(name);

  const [isHover, setIsHover] = useState<boolean>(false);

  const notUploadedItems = files.filter(
    (file) =>
      !uploadedItems?.some(
        (uploadedFile) => uploadedFile.original_name === file.name
      )
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: props.accept
      ? generateClientDropzoneAccept(props.accept)
      : undefined,
    multiple: props.multiple,
  });

  return (
    <div className={cn('grid', className)}>
      {label && (
        <span className="mb-1.5 block font-semibold text-gray-900">
          {label}
        </span>
      )}
      <div
        className={cn(
          'rounded-md border',
          !isEmpty(files) && 'flex items-center justify-between pr-6'
        )}
      >
        <div
          {...getRootProps()}
          className={cn(
            'flex cursor-pointer items-center gap-4 px-6 py-5 transition-all duration-300',
            isEmpty(files) ? 'justify-center' : 'flex-grow justify-start'
          )}
        >
          <input {...getInputProps()} />
          <UploadIcon className="h-12 w-12" />
          <Text className="text-base font-medium">
            {props.placeholder || 'Datei ablegen oder auswählen'}
          </Text>
        </div>

        {!isEmpty(files) && !isEmpty(notUploadedItems) && (
          <>
            <UploadButtons
              files={notUploadedItems}
              isLoading={false}
              onClear={() => setFiles([])}
              onUpload={() => props.onUpload && props.onUpload(files)}
              showUploadButton={!!props.onUpload}
            />
          </>
        )}

        {isEmpty(files) && !isEmpty(notUploadedItems) && (
          <UploadButtons
            files={notUploadedItems}
            isLoading={false}
            onClear={() => setFiles([])}
            onUpload={() => props.onUpload && props.onUpload(files)}
            showUploadButton={!!props.onUpload}
          />
        )}

        {!isEmpty(files) && isEmpty(notUploadedItems) && (
          <>
            <UploadButtons
              files={files}
              isLoading={false}
              onClear={() => setFiles([])}
              onUpload={() => props.onUpload && props.onUpload(files)}
              showUploadButton={!!props.onUpload}
            />
          </>
        )}
      </div>

      {(!isEmpty(uploadedItems) || !isEmpty(notUploadedItems)) && (
        <div className="mt-5 grid grid-cols-6 gap-4">
          {uploadedItems.map((file, index: number) => (
            <div
              onMouseEnter={() => setIsHover(true)}
              onMouseLeave={() => setIsHover(false)}
              key={index}
              className={cn('relative')}
            >
              {isHover ? (
                <figure className="group relative h-40 w-40 rounded-md bg-gray-50">
                  {file?.original_name && file?.url ? (
                    <MediaPreview name={file.original_name} url={file.url} />
                  ) : (
                    <div className="text-gray-500">Invalid file</div>
                  )}
                  {
                    <button
                      type="button"
                      onClick={() => handleRemoveUploadedFile(file)}
                      className="absolute right-0 top-0 rounded-full bg-primary p-1.5 opacity-20 transition duration-300 hover:bg-red-dark group-hover:opacity-100"
                    >
                      <PiTrashBold className="text-white" />
                    </button>
                  }
                </figure>
              ) : (
                <figure className="group relative h-40 w-40 rounded-md bg-gray-50">
                  <MediaPreview name={file?.original_name} url={file?.url} />
                  <button
                    type="button"
                    className="absolute right-0 top-0 rounded-full bg-primary p-1.5 transition duration-300"
                  >
                    <PiCheckBold className="text-white" />
                  </button>
                </figure>
              )}
              <MediaCaption name={file?.original_name} size={file?.size} />
            </div>
          ))}
          {notUploadedItems.map((file, index: number) => (
            <div key={index} className={cn('relative')}>
              <figure className="group relative h-40 w-40 rounded-md bg-gray-50">
                <MediaPreview
                  name={file?.name}
                  url={URL.createObjectURL(file)}
                />
                {
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(index)}
                    className="absolute right-0 top-0 rounded-full bg-primary p-1.5 opacity-20 transition duration-300 hover:bg-red-dark group-hover:opacity-100"
                  >
                    <PiTrashBold className="text-white" />
                  </button>
                }
              </figure>
              <MediaCaption name={file.name} size={file.size} />
            </div>
          ))}
        </div>
      )}

      {error && <FieldError error={error} />}
    </div>
  );
}

function UploadButtons({
  files,
  onClear,
  onUpload,
  isLoading,
  showUploadButton,
}: {
  files: any[];
  isLoading: boolean;
  onClear: () => void;
  onUpload: () => void;
  showUploadButton: boolean;
}) {
  return (
    <div className="flex items-center gap-4">
      <Button
        variant="outline"
        className="gap-2"
        isLoading={isLoading}
        onClick={onClear}
      >
        <PiTrashBold />
        Dateien {files.length} löschen
      </Button>
      {onUpload && showUploadButton && (
        <Button
          className="gap-2 bg-primary hover:bg-primary-dark dark:text-gray-1000"
          isLoading={isLoading}
          onClick={onUpload}
        >
          <PiUploadSimpleBold /> Dateien {files.length} hochladen
        </Button>
      )}
    </div>
  );
}

export function MediaPreview({ name, url }: { name: string; url: string }) {
  return endsWith(name, '.pdf') ? (
    <object data={url} type="application/pdf" width="100%" height="100%">
      <p>
        Alternativtext - bitte einen Link{' '}
        <a href={url}>zur PDF-Datei angeben!</a>
      </p>
    </object>
  ) : (
    <Image
      fill
      src={url}
      alt={name ?? 'media-preview'}
      className="transform rounded-md object-contain shadow-lg"
      sizes="(max-width: 768px) 100vw, 
               (max-width: 1200px) 50vw, 
               33vw"
      priority
    />
  );
}

function MediaCaption({ name, size }: { name: string; size: number }) {
  return (
    <div className="mt-1 text-xs">
      <p className="break-words font-medium text-gray-700">{name}</p>
      <p className="mt-1 font-mono">{prettyBytes(size)}</p>
    </div>
  );
}
interface LoadingSpinnerProps {
  width?: number;
  height?: number;
  label?: string;
  className?: string;
}
export function LoadingSpinner(props: LoadingSpinnerProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4',
        props.className
      )}
    >
      <Spinner classNames={{ label: 'text-foreground mt-4' }} size="lg" />
      {props.label && <p>{props.label}</p>}
    </div>
  );
}
