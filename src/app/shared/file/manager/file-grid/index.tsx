'use client';

import { Button } from '@/components/ui/button';
import Spinner from '@/components/ui/spinner';
import FileFilters from '@/app/shared/file/manager/file-filters';
import { useGrid } from './use-grid';
import Grid from './grid';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import React, { useMemo } from 'react';
import type { IFilterCriteria } from '@/hooks/use-table';
import ApiError from '@/components/ui/api-error';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { convertHeicToJpeg } from '@/utils/heic-to-jpeg';
import FilePreviewModal from '../file-list/file-preview-modal';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { uploadApi } from '@/data/api/upload-api';
import { featuredImageApi } from '@/data/api/featured-image-api';
import toast from 'react-hot-toast';
import AlertComponent from '@/components/alert';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const tableDataPerPage = 30;

const defaultFilterState: Partial<Record<string, IFilterCriteria>> = {
  type: { type: 'array', value: [] },
  created_at: { type: 'date', value: [] },
};

interface FileGridProps {
  data: TFile[];
  isLoading: boolean;
  isError: boolean;
  error: any;
  refetch: VoidFunction;
}
export default function FileGrid(props: FileGridProps) {
  const { t } = useCommonTranslation();
  const [filterState, setFilterState] =
    React.useState<Partial<Record<string, IFilterCriteria>>>(
      defaultFilterState
    );
  const { openModal, closeModal } = useCustomModal();
  const queryClient = useQueryClient();
  const [, copyToClipboard] = useCopyToClipboard();
  const { showError } = useFeedbackModal();

  // Memoize filterState to avoid unnecessary re-renders
  const memoizedFilterState = useMemo(
    () => filterState,
    [
      filterState.type?.value?.toString(),
      filterState.created_at?.value?.toString(),
    ]
  );

  const {
    isLoading,
    paginatedData,
    remainingItems,
    searchTerm,
    handleDelete,
    handleSearch,
    handleLoadMore,
  } = useGrid(props.data, tableDataPerPage, memoizedFilterState);

  // Helper to update a filter
  const updateFilter = React.useCallback(
    (
      columnId: string,
      filterValue: any,
      filterType: IFilterCriteria['type']
    ) => {
      setFilterState((prev) => ({
        ...prev,
        [columnId]: { type: filterType, value: filterValue },
      }));
    },
    []
  );

  const isFiltered = Object.values(filterState).some((f) =>
    f?.value && Array.isArray(f?.value) ? f.value.length > 0 : !!f?.value
  );

  const onDeleteItem = async (file: TFile) => {
    openModal({
      view: (
        <AlertComponent
          title="Datei löschen"
          description={
            'Diese Datei kann nicht wiederhergestellt werden. Bist du sicher, dass du sie löschen willst?'
          }
          cancelButton={{
            onClick: async () => closeModal(),
            label: 'Abbrechen',
            variant: 'flat',
          }}
          actionButton={{
            onClick: async () => await deleteFile(file),
            label: 'Löschen',
            color: 'danger',
            variant: 'solid',
          }}
        />
      ),
      noPadding: true,
    });
  };

  const deleteFile = async (file: TFile) => {
    try {
      const response = await uploadApi.deleteFile(file.id);
      const responseData = response.data as any;

      if (responseData.success === false) {
        showError(responseData.message || t('toast.errors.deleteFile'), {
          title: t('error'),
        });
        return;
      }

      handleDelete(file.id);
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FILES_QUERY],
      });
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FILES_ANALYTICS],
      });
      closeModal();
      toast.success(responseData.message || t('toast.success.fileDeleted'));
    } catch (error) {
      showError(t('toast.errors.deleteFile'), {
        title: t('error'),
      });
    }
  };

  // Single file download handler
  const handleDownload = async (file: TFile) => {
    if (!file.url) return;
    try {
      const response = await fetch(file.url);
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = file.original_name || file.id;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(link.href);
      toast.success(t('toast.success.fileDownloading'));
    } catch (error) {
      showError(t('toast.errors.downloadFile'), {
        title: t('error'),
      });
    }
  };

  // Copy file link handler
  const handleCopyLink = (url: string) => {
    if (!url) return;
    copyToClipboard(url);
    toast.success(t('toast.success.linkCopied'));
  };

  // Add file to featured image handler
  const onAddToFeaturedImage = async (file: TFile) => {
    try {
      await featuredImageApi.create({ file_id: file.id });
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FILES_QUERY],
      });
      toast.success(t('toast.success.addedToFeatured'));
    } catch (error) {
      showError(t('toast.errors.addToFeatured'), {
        title: t('error'),
      });
    }
  };

  // Remove file from featured image handler
  const onRemoveFeaturedImage = async (file: TFile) => {
    try {
      // file.feat_images is an array of featured image objects, use the first one's id
      const featured =
        Array.isArray(file.feat_images) && file.feat_images.length > 0
          ? file.feat_images[0]
          : null;
      if (!featured || !featured.id) {
        showError(t('toast.errors.imageNotDisplayed'), {
          title: t('error'),
        });
        return;
      }
      await featuredImageApi.delete(featured.id as string);
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FILES_QUERY],
      });
      toast.success(t('toast.success.removedFromFeatured'));
    } catch (error) {
      showError(t('toast.errors.removeFromFeatured'), {
        title: t('error'),
      });
    }
  };

  // Preview handler (like onViewFile from table.tsx)
  const handlePreview = async (file: TFile) => {
    const previewTypes = [
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/gif',
      'image/svg+xml',
      'application/pdf',
      'image/heic',
      'image/heif',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.ms-powerpoint',
    ];
    if (!file.url || !previewTypes.includes(file.type)) {
      showError(t('toast.errors.fileTypeNotSupported'), {
        title: t('error'),
      });
      return;
    }
    let previewUrl = file.url;
    const isHeic =
      file.type === 'image/heic' ||
      file.type === 'image/heif' ||
      file.original_name?.toLowerCase().endsWith('.heic');
    let isLoading = false;
    if (isHeic) {
      isLoading = true;
      openModal({
        view: (
          <FilePreviewModal
            file={file}
            previewUrl={''}
            isHeic={isHeic}
            isLoading={true}
          />
        ),
        size: '4xl',
        isDismissible: true,
      });
      previewUrl = (await convertHeicToJpeg(file.url)) || '';
      isLoading = false;
      if (!previewUrl) {
        showError(t('toast.errors.heicConversionFailed'), {
          title: t('error'),
        });
        return;
      }
    }
    openModal({
      view: (
        <FilePreviewModal
          file={file}
          previewUrl={previewUrl}
          isHeic={isHeic}
          isLoading={isLoading}
        />
      ),
      size: '4xl',
      isDismissible: true,
    });
  };

  if (props.isLoading || isLoading) {
    return (
      <div className="grid h-32 flex-grow place-content-center items-center">
        <Spinner size="xl" />
      </div>
    );
  }

  if (props.isError) {
    return (
      <ApiError
        error={props.error as any}
        retry={props.refetch}
        width={100}
        height={100}
      />
    );
  }

  return (
    <>
      <FileFilters
        isFiltered={isFiltered}
        selectedFilter={filterState}
        filters={filterState}
        updateFilter={updateFilter}
        onSearch={handleSearch}
        searchTerm={searchTerm}
      />
      <Grid
        onPreview={handlePreview}
        onCopyLink={handleCopyLink}
        onDownload={handleDownload}
        data={paginatedData}
        onDeleteItem={onDeleteItem}
        onAddToFeaturedImage={onAddToFeaturedImage}
        onRemoveFeaturedImage={onRemoveFeaturedImage}
      />

      {remainingItems > 0 && (
        <div className="mt-5 flex flex-col items-center xs:mt-6 sm:mt-8">
          <Button
            isLoading={isLoading}
            onClick={() => handleLoadMore()}
            color="primary"
            variant="solid"
          >
            {t('loadMore')}
          </Button>
        </div>
      )}
    </>
  );
}
