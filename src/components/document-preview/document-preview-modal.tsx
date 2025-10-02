'use client';

import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/components/ui/loader';
import toast from 'react-hot-toast';
import { HiOutlineDownload, HiOutlineX } from 'react-icons/hi';
import { IoDocumentTextOutline } from 'react-icons/io5';
import { documentTemplatesApi } from '@/data/api/fs-manager/finSuite/document-templates-api';
import { TDocumentTemplate } from '@/types/document-templates';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useQuery } from 'react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { isAxiosError } from 'axios';
import SelectDropdown from '@/components/ui/select-dropdown';
import RefreshDataButton from '../settings/refresh-data-button';
import { useCommonTranslation } from '@/hooks/use-translation';
import { getDocumentTypeLabel } from '@/utils/document-types';
import { getDocumentStatusBadge } from '@/app/shared/finsuite/document-templates/columns';
import cn from '@/utils/class-names';
import { Accordion, AccordionItem } from '@heroui/react';

interface DocumentPreviewModalProps {
  template: TDocumentTemplate;
  onClose: () => void;
}

type PreviewFormat = 'pdf' | 'html';
type PageSize = 'A4' | 'Letter';
type Orientation = 'portrait' | 'landscape';

interface PreviewOptions {
  format: PreviewFormat;
  page_size: PageSize;
  orientation: Orientation;
}

// Translation function will be available in component, so we'll create dynamic options

// Page size options will be created dynamically in component

// Orientation options will be created dynamically in component

const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  template,
  onClose,
}) => {
  const { closeModal } = useStackedModal();
  const { t } = useCommonTranslation();

  // Create translated options
  const formatOptions = [
    {
      value: 'pdf',
      name: t('documentPreview.formats.pdf'),
      label: t('documentPreview.formats.pdf'),
    },
    {
      value: 'html',
      name: t('documentPreview.formats.html'),
      label: t('documentPreview.formats.html'),
    },
  ];

  const pageSizeOptions = [
    {
      value: 'A4',
      name: t('documentPreview.pageSizes.a4'),
      label: t('documentPreview.pageSizes.a4'),
    },
    {
      value: 'Letter',
      name: t('documentPreview.pageSizes.letter'),
      label: t('documentPreview.pageSizes.letter'),
    },
  ];

  const orientationOptions = [
    {
      value: 'portrait',
      name: t('documentPreview.orientations.portrait'),
      label: t('documentPreview.orientations.portrait'),
    },
    {
      value: 'landscape',
      name: t('documentPreview.orientations.landscape'),
      label: t('documentPreview.orientations.landscape'),
    },
  ];

  const [options, setOptions] = useState<PreviewOptions>({
    format: 'pdf',
    page_size: 'A4',
    orientation: 'portrait',
  });

  // Use useQuery to fetch the preview data
  const {
    data: previewResponse,
    isLoading: isGenerating,
    isRefetching,
    error,
    refetch,
  } = useQuery(
    [QUERY_KEYS.DOCUMENT_TEMPLATES, 'preview', template.id, options],
    () =>
      documentTemplatesApi.generatePreview(template.id, {
        sample_data: {}, // Use default sample data
        format: options.format,
        options: {
          page_size: options.page_size,
          orientation: options.orientation,
        },
      }),
    {
      enabled: !!template.id,
      retry: 1,
      onError: (error) => {
        console.error('Preview generation error:', error);

        if (isAxiosError(error)) {
          if (error.response?.status === 404) {
            toast.error(t('templateNotFound'));
          } else if (error.response?.status === 403) {
            toast.error(t('noPermissionToViewTemplate'));
          } else if (error.response?.status === 400) {
            toast.error(t('invalidTemplateData'));
          } else {
            toast.error(t('failedToGeneratePreview'));
          }
        } else {
          toast.error(t('failedToGeneratePreview'));
        }
      },
    }
  );

  const downloadPreview = useCallback(() => {
    if (!previewResponse?.success || !previewResponse.data?.preview_data)
      return;

    try {
      const { preview_data, content_type } = previewResponse.data;
      const byteCharacters = atob(preview_data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: content_type });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      const extension = options.format === 'pdf' ? 'pdf' : 'html';
      link.download = `${template.name}_preview.${extension}`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success(t('previewDownloadedSuccessfully'));
    } catch (error) {
      console.error('Download error:', error);
      toast.error(t('failedToDownloadPreview'));
    }
  }, [previewResponse, options.format, template.name]);

  const handleClose = useCallback(() => {
    closeModal();
    onClose();
  }, [closeModal, onClose]);

  const handleOptionsChange = useCallback(
    (newOptions: Partial<PreviewOptions>) => {
      setOptions((prev) => ({ ...prev, ...newOptions }));
    },
    []
  );

  const renderPreview = () => {
    if (isGenerating || isRefetching) {
      return (
        <div className="flex h-[600px] flex-col items-center justify-center space-y-4">
          <Loader size="xl" />
          <Text className="text-gray-600">
            {t('loadingStates.generatingPreview')}
          </Text>
        </div>
      );
    }

    if (
      error ||
      !previewResponse?.success ||
      !previewResponse.data?.preview_data
    ) {
      return (
        <div className="flex h-[600px] flex-col items-center justify-center space-y-4">
          <IoDocumentTextOutline className="h-16 w-16 text-gray-400" />
          <Text className="text-gray-600">
            {error ? t('failedToGeneratePreview') : t('noPreviewAvailable')}
          </Text>
          <Button onClick={() => refetch()} variant="outline">
            {t('actions.tryAgain')}
          </Button>
        </div>
      );
    }

    const { preview_data, content_type } = previewResponse.data;

    if (content_type === 'application/pdf') {
      const pdfUrl = `data:application/pdf;base64,${preview_data}`;
      return (
        <div className="h-full w-full">
          <iframe
            src={pdfUrl}
            className="h-full w-full rounded-lg border-0"
            title={`${template.name} Preview`}
          />
        </div>
      );
    } else {
      // HTML preview
      const htmlContent = atob(preview_data);
      return (
        <div className="h-full w-full overflow-auto rounded-lg border bg-white">
          <div
            className="min-h-full p-8"
            style={{
              width: options.page_size === 'A4' ? '210mm' : '8.5in',
              minHeight: options.page_size === 'A4' ? '297mm' : '11in',
              margin: '0 auto',
              boxShadow: '0 0 10px rgba(0,0,0,0.1)',
            }}
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </div>
      );
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <IoDocumentTextOutline className="h-8 w-8 text-primary" />
          <div>
            <Text className="text-xl font-semibold">{template.name}</Text>
            <div className="mt-1 flex items-center space-x-4">
              <Badge variant="outline" className="text-xs">
                {getDocumentTypeLabel(template.document_type, t)}
              </Badge>
              {getDocumentStatusBadge(template.status, t)}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Preview Options */}
          <div className="mr-4 flex items-center space-x-2">
            <SelectDropdown
              name="format"
              options={formatOptions}
              value={options.format}
              onChange={(value) =>
                handleOptionsChange({ format: value as PreviewFormat })
              }
              returnType="string"
              className="w-24"
              variant="bordered"
              isDisabled={isGenerating || isRefetching}
              isLoading={isGenerating || isRefetching}
              radius="sm"
            />

            <SelectDropdown
              name="page_size"
              options={pageSizeOptions}
              value={options.page_size}
              isLoading={isGenerating || isRefetching}
              onChange={(value) =>
                handleOptionsChange({ page_size: value as PageSize })
              }
              returnType="string"
              className="w-28"
              variant="bordered"
              isDisabled={isGenerating || isRefetching}
              radius="sm"
            />

            <SelectDropdown
              name="orientation"
              options={orientationOptions}
              value={options.orientation}
              isLoading={isGenerating || isRefetching}
              onChange={(value) =>
                handleOptionsChange({
                  orientation: value as Orientation,
                })
              }
              returnType="string"
              className="w-36"
              variant="bordered"
              isDisabled={isGenerating || isRefetching}
              radius="sm"
            />
          </div>

          {previewResponse?.success && previewResponse.data?.preview_data && (
            <Button
              onClick={downloadPreview}
              variant="flat"
              className="flex items-center space-x-2"
            >
              <HiOutlineDownload className="h-4 w-4" />
              <span>{t('download')}</span>
            </Button>
          )}

          <RefreshDataButton
            variant="icon"
            onRefreshComplete={() => refetch()}
            queryKeys={['preview', template.id]}
            size="lg"
          />

          <Button
            onClick={handleClose}
            variant="outline"
            className="flex items-center space-x-2"
          >
            <HiOutlineX className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Preview Area */}
      <div
        className={cn(
          'h-full rounded-lg bg-gray-50',
          previewResponse?.success && previewResponse.data?.preview_data
            ? 'h-[70vh]'
            : 'h-auto'
        )}
      >
        {renderPreview()}
      </div>

      {template.description && (
        <div className="mt-4">
          <Accordion variant="splitted" selectionMode="multiple">
            <AccordionItem
              key="description"
              aria-label={t('forms.labels.description')}
              title={t('forms.labels.description')}
              classNames={{
                base: 'rounded-lg bg-gray-50',
                content: 'px-4 pb-4',
                title: 'text-sm font-medium',
              }}
            >
              <Text className="text-sm text-gray-600">
                {template.description}
              </Text>
            </AccordionItem>
          </Accordion>
        </div>
      )}
    </div>
  );
};

export default DocumentPreviewModal;
