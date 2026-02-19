'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { Button } from '@/components/ui/button';
import { useColumn } from '@/hooks/use-column';
import { getColumns } from '@/app/shared/file/manager/file-list/columns';
import FileFilters from '@/app/shared/file/manager/file-filters';
import ControlledTable from '@/components/controlled-table';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { IFilterState } from '@/app/(dashboard)/fs-manager/students/student-table';
import { isSameDay, isWithinInterval, parseISO } from 'date-fns';
import ApiError from '@/components/ui/api-error';
import AlertComponent from '@/components/alert';
import { uploadApi } from '@/data/api/upload-api';
import { featuredImageApi } from '@/data/api/featured-image-api';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import useCopyToClipboard from 'react-use/lib/useCopyToClipboard';
import { convertHeicToJpeg } from '@/utils/heic-to-jpeg';
import FilePreviewModal from './file-preview-modal';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  type: { type: 'array', value: [] },
  created_at: { type: 'array', value: [] },
};

export default function FileListTable({
  className,
  ...props
}: {
  className?: string;
  data: TFile[];
  isLoading: boolean;
  isError: boolean;
  error: any;
  refetch: VoidFunction;
}) {
  const { t } = useCommonTranslation();
  const [pageSize, setPageSize] = useState(10);
  const { openModal, closeModal } = useStackedModal();
  const queryClient = useQueryClient();
  const [_, copyToClipboard] = useCopyToClipboard();
  const { showError } = useFeedbackModal();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = async (file: TFile) => {
    openModal(
      <AlertComponent
        title={t('alert.deleteFile.title')}
        description={t('alert.deleteFile.description')}
        cancelButton={{
          onClick: async () => closeModal(),
          label: t('button.cancel'),
          variant: 'flat',
        }}
        actionButton={{
          onClick: async () => await deleteFile(file),
          label: t('button.delete'),
          color: 'danger',
          variant: 'solid',
        }}
      />,
      {}
    );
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
      await featuredImageApi.delete(featured.id);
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

  // Filter function
  const applyFilters = (
    data: TFile[],
    state: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      // Filter by search term
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const itemMatchesSearch = Object.values(item).some(
          (value) =>
            value && String(value).toLowerCase().includes(searchTermLower)
        );
        if (!itemMatchesSearch) return false;
      }

      // Filter by type
      if (state.type?.value?.length) {
        if (
          !item.type ||
          !state.type.value.some((typeValue: string) =>
            item.type.includes(typeValue)
          )
        ) {
          return false;
        }
      }

      // Filter by created_at (date or range)
      if (state.created_at?.value) {
        const value = state.created_at.value;
        if (
          Array.isArray(value) &&
          value.length === 2 &&
          value[0] &&
          value[1]
        ) {
          // value can be Date or string
          const startDate =
            value[0] instanceof Date
              ? value[0]
              : typeof value[0] === 'string'
              ? parseISO(value[0])
              : null;
          const endDate =
            value[1] instanceof Date
              ? value[1]
              : typeof value[1] === 'string'
              ? parseISO(value[1])
              : null;
          const itemDate = item.created_at ? parseISO(item.created_at) : null;
          if (
            !itemDate ||
            !startDate ||
            !endDate ||
            !isWithinInterval(itemDate, { start: startDate, end: endDate })
          ) {
            return false;
          }
        } else if (value.length === 1 && value[0]) {
          const filterDate =
            value[0] instanceof Date
              ? value[0]
              : typeof value[0] === 'string'
              ? parseISO(value[0])
              : null;
          const itemDate = item.created_at ? parseISO(item.created_at) : null;
          if (!itemDate || !filterDate || !isSameDay(itemDate, filterDate)) {
            return false;
          }
        }
      }

      return true;
    });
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

  const handleCopyToClipboard = (url: string) => {
    copyToClipboard(url);
    toast.success(t('toast.success.linkCopied'));
  };

  const {
    isLoading,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    filters,
    handleDelete,
    updateFilter,
    searchTerm,
    handleSearch,
    sortConfig,
    handleSort,
    selectedRowKeys,
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    isFiltered,
  } = useTable(
    (props.data as TFile[]) ?? [],
    pageSize,
    applyFilters,
    filterState
  );

  // View file handler (preview in modal if supported)
  const onViewFile = async (file: TFile) => {
    // Supported preview types
    const previewTypes = [
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/gif',
      'image/svg+xml',
      'application/pdf',
      'image/heic',
      'image/heif',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/msword', // .doc
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
      'application/vnd.ms-powerpoint', // .ppt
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
      openModal(
        <FilePreviewModal
          file={file}
          previewUrl={''}
          isHeic={isHeic}
          isLoading={true}
        />,
        {
          size: '4xl',
          isDismissible: true,
        }
      );
      previewUrl = (await convertHeicToJpeg(file.url)) || '';
      isLoading = false;
      if (!previewUrl) {
        showError(t('toast.errors.heicConversionFailed'), {
          title: t('error'),
        });
        return;
      }
    }
    openModal(
      <FilePreviewModal
        file={file}
        previewUrl={previewUrl}
        isHeic={isHeic}
        isLoading={isLoading}
      />,
      {
        size: '4xl',
        isDismissible: true,
      }
    );
  };

  const columns = useMemo(
    () =>
      getColumns({
        data: props.data,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem,
        onChecked: handleRowSelect,
        handleSelectAll,
        onDownload: handleDownload,
        onCopy: handleCopyToClipboard,
        onAddToFeaturedImage,
        onRemoveFeaturedImage,
        onViewFile,
      }),
    [
      selectedRowKeys,
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      onDeleteItem,
      handleRowSelect,
      handleSelectAll,
    ]
  );

  const { visibleColumns } = useColumn(columns);

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  // Bulk download handler
  const handleBulkDownload = async () => {
    if (!selectedRowKeys.length) return;
    try {
      // Get URLs from tableData for selected files
      const files = tableData
        .filter((file) => selectedRowKeys.includes(file.id) && file.url)
        .map((file) => ({
          url: file.url,
          name: file.original_name || file.id,
        }));
      await Promise.all(
        files.map(async ({ url, name }) => {
          const response = await fetch(url);
          const blob = await response.blob();
          const link = document.createElement('a');
          link.href = window.URL.createObjectURL(blob);
          link.download = name;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(link.href);
        })
      );
      toast.success(t('toast.success.filesDownloading'));
    } catch (error) {
      showError(t('toast.errors.downloadFiles'), {
        title: t('error'),
      });
    }
  };

  // Bulk delete handler
  const handleBulkDelete = async () => {
    if (!selectedRowKeys.length) return;
    openModal(
      <AlertComponent
        title={t('alert.deleteFiles.title')}
        description={t('alert.deleteFiles.description', {
          count: selectedRowKeys.length,
        })}
        cancelButton={{
          onClick: async () => closeModal(),
          label: t('button.cancel'),
          variant: 'flat',
        }}
        actionButton={{
          onClick: async () => {
            try {
              const response = await uploadApi.deleteFiles(selectedRowKeys);
              const responseData = response.data as any;

              if (responseData.success === false) {
                showError(
                  responseData.message || t('toast.errors.deleteFiles'),
                  {
                    title: t('error'),
                  }
                );
                return;
              }

              handleDelete(selectedRowKeys);
              await queryClient.invalidateQueries({
                queryKey: [QUERY_KEYS.FILES_QUERY],
              });
              await queryClient.invalidateQueries({
                queryKey: [QUERY_KEYS.FILES_ANALYTICS],
              });
              setSelectedRowKeys([]);
              closeModal();
              toast.success(
                responseData.message || t('toast.success.filesDeleted')
              );
            } catch (error) {
              showError(t('toast.errors.deleteFiles'), {
                title: t('error'),
              });
            }
          },
          label: t('button.delete'),
          color: 'danger',
          variant: 'solid',
        }}
      />,
      {}
    );
  };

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
    <div className={className}>
      <FileFilters
        isFiltered={isFiltered}
        filters={filters}
        updateFilter={updateFilter}
        onSearch={handleSearch}
        searchTerm={searchTerm}
        selectedFilter={filters}
      />
      <ControlledTable
        isLoading={isLoading || props.isLoading}
        showLoadingText={true}
        data={tableData}
        // @ts-ignore
        columns={visibleColumns}
        scroll={{ x: columnMinWidth }}
        variant="modern"
        tableLayout="fixed"
        rowKey={(record) => record.id}
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        tableFooter={
          <TableFooter checkedItems={selectedRowKeys}>
            <div className="flex gap-3">
              <Button
                size="sm"
                className="dark:bg-gray-300 dark:text-gray-800"
                onClick={handleBulkDownload}
              >
                {t('button.download')}
              </Button>
              <Button color="danger" size="sm" onClick={handleBulkDelete}>
                {selectedRowKeys.length > 1
                  ? t('button.deleteFiles')
                  : t('button.deleteFile')}
              </Button>
            </div>
          </TableFooter>
        }
      />
    </div>
  );
}
