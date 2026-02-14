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
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { isAxiosError } from 'axios';
import SelectDropdown from '@/components/ui/select-dropdown';
import RefreshDataButton from '../settings/refresh-data-button';
import { useCommonTranslation } from '@/hooks/use-translation';
import { getDocumentTypeLabel } from '@/utils/document-types';
import { getDocumentStatusBadge } from '@/app/shared/finsuite/document-templates/columns';
import cn from '@/utils/class-names';
import { Accordion, AccordionItem } from '@heroui/react';
import { sanitizeHtml } from '@/utils/sanitize-html';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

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
  const { t: tCommon } = useCommonTranslation();
  // Cast t to accept any string key for dynamic translation keys
  const t = tCommon as (key: string) => string;
  const { showError } = useFeedbackModal();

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
  } = useQuery({
    queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES, 'preview', template.id, options],
    queryFn: () =>
      documentTemplatesApi.generatePreview(template.id, {
        sample_data: template.template_variables || {}, // Use default sample data
        format: options.format,
        options: {
          page_size: options.page_size,
          orientation: options.orientation,
        },
      }),
    enabled: !!template.id,
    retry: 1,
  });

  // Handle error with useEffect (v5 pattern)
  React.useEffect(() => {
    if (error) {
      console.error('Preview generation error:', error);

      if (isAxiosError(error)) {
        if (error.response?.status === 404) {
          showError(t('templateNotFound'), { title: t('error') });
        } else if (error.response?.status === 403) {
          showError(t('noPermissionToViewTemplate'), { title: t('error') });
        } else if (error.response?.status === 400) {
          showError(t('invalidTemplateData'), { title: t('error') });
        } else {
          showError(t('failedToGeneratePreview'), { title: t('error') });
        }
      } else {
        showError(t('failedToGeneratePreview'), { title: t('error') });
      }
    }
  }, [error, t, showError]);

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
      showError(t('failedToDownloadPreview'), { title: t('error') });
    }
  }, [previewResponse, options.format, template.name, t, showError]);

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
        <div className="flex h-full min-h-[500px] flex-col items-center justify-center space-y-4 p-4">
          <Loader size="lg" className="sm:size-xl" />
          <Text className="text-center text-sm text-gray-600 sm:text-base">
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
        <div className="flex h-full min-h-[500px] flex-col items-center justify-center space-y-4 p-4">
          <IoDocumentTextOutline className="h-12 w-12 text-gray-400 sm:h-16 sm:w-16" />
          <Text className="text-center text-sm text-gray-600 sm:text-base">
            {error ? t('failedToGeneratePreview') : t('noPreviewAvailable')}
          </Text>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            {t('actions.tryAgain')}
          </Button>
        </div>
      );
    }

    const { preview_data, content_type } = previewResponse.data;

    // Additional guard: ensure preview_data is a non-empty string
    if (
      !preview_data ||
      typeof preview_data !== 'string' ||
      preview_data.trim() === ''
    ) {
      return (
        <div className="flex h-full min-h-[500px] flex-col items-center justify-center space-y-4 p-4">
          <IoDocumentTextOutline className="h-12 w-12 text-gray-400 sm:h-16 sm:w-16" />
          <Text className="text-center text-sm text-gray-600 sm:text-base">
            {t('noPreviewAvailable')}
          </Text>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            {t('actions.tryAgain')}
          </Button>
        </div>
      );
    }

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
      // HTML preview - sanitize decoded content to prevent XSS
      const htmlContent = sanitizeHtml(atob(preview_data));
      return (
        <div className="h-full w-full overflow-auto rounded-lg border bg-white">
          <div className="flex min-h-full items-start justify-center p-2 sm:p-4 lg:p-8">
            <div
              className="w-full max-w-full overflow-hidden rounded-lg bg-white shadow-lg"
              style={{
                maxWidth: options.page_size === 'A4' ? '210mm' : '8.5in',
                minHeight: options.page_size === 'A4' ? '297mm' : '11in',
              }}
            >
              <div
                className="min-h-full w-full p-4 sm:p-6 lg:p-8"
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div>
      <div className="mb-4 sm:mb-6">
        {/* Header - Mobile: Stack vertically, Desktop: Side by side */}
        <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
          <div className="flex items-center space-x-3">
            <IoDocumentTextOutline className="h-6 w-6 text-primary sm:h-8 sm:w-8" />
            <div className="min-w-0 flex-1">
              <Text className="text-xs font-medium uppercase tracking-wide text-gray-500">
                {t('documentPreview.title')}
              </Text>
              <Text className="truncate text-lg font-semibold sm:text-xl">
                {template.name}
              </Text>
              <div className="mt-1 flex flex-wrap items-center gap-2 sm:gap-4">
                <Badge variant="outline" className="text-xs">
                  {getDocumentTypeLabel(template.document_type, t)}
                </Badge>
                {getDocumentStatusBadge(template.status, t)}
              </div>
            </div>
          </div>

          {/* Options and Actions - Mobile: Stack, Desktop: Horizontal */}
          <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:space-x-2 sm:space-y-0">
            {/* Preview Options - Mobile: Full width, Desktop: Inline */}
            <div className="flex flex-wrap items-center gap-2 sm:mr-4">
              <SelectDropdown
                name="format"
                options={formatOptions}
                value={options.format}
                onChange={(value) =>
                  handleOptionsChange({ format: value as PreviewFormat })
                }
                returnType="string"
                className="w-20 sm:w-24"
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
                className="w-24 sm:w-28"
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
                className="w-28 sm:w-36"
                variant="bordered"
                isDisabled={isGenerating || isRefetching}
                radius="sm"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              {previewResponse?.success &&
                previewResponse.data?.preview_data && (
                  <Button
                    onClick={downloadPreview}
                    variant="flat"
                    className="flex items-center space-x-1 sm:space-x-2"
                    size="sm"
                  >
                    <HiOutlineDownload className="h-4 w-4" />
                    <span className="hidden sm:inline">{t('download')}</span>
                  </Button>
                )}

              <RefreshDataButton
                variant="icon"
                onRefreshComplete={() => refetch()}
                queryKeys={['preview', template.id]}
                size="DEFAULT"
              />

              <Button
                onClick={handleClose}
                variant="outline"
                className="flex items-center space-x-1 sm:space-x-2"
                size="sm"
              >
                <HiOutlineX className="h-4 w-4" />
                <span className="hidden sm:inline">{t('close')}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Area and Description - Side by side on large screens */}
      <div className="flex flex-col space-y-4 lg:flex-row lg:space-x-6 lg:space-y-0">
        {/* Preview Area - Responsive height based on screen size */}
        <div
          className={cn(
            'w-full rounded-lg bg-gray-50 lg:flex-1',
            previewResponse?.success && previewResponse.data?.preview_data
              ? 'h-[50vh] sm:h-[60vh] lg:h-[70vh] xl:h-[75vh]'
              : 'h-auto min-h-[300px]'
          )}
        >
          {renderPreview()}
        </div>

        {/* Description - Side panel on large screens, below on smaller screens */}
        {template.description && (
          <div className="lg:w-80 lg:flex-shrink-0">
            <div className="lg:hidden">
              <Accordion variant="splitted" selectionMode="multiple">
                <AccordionItem
                  key="description"
                  aria-label={t('forms.labels.description')}
                  title={t('forms.labels.description')}
                  classNames={{
                    base: 'rounded-lg bg-gray-50',
                    content: 'px-3 pb-3 sm:px-4 sm:pb-4',
                    title: 'text-sm font-medium sm:text-base',
                  }}
                >
                  <Text className="text-sm leading-relaxed text-gray-600">
                    {template.description}
                  </Text>
                </AccordionItem>
              </Accordion>
            </div>

            <div className="hidden lg:block">
              <div className="rounded-lg bg-gray-50 p-4">
                <Text className="mb-3 text-base font-medium">
                  {t('forms.labels.description')}
                </Text>
                <Text className="text-sm leading-relaxed text-gray-600">
                  {template.description}
                </Text>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentPreviewModal;
