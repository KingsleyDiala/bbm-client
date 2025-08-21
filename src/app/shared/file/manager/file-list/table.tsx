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
import { IFilterState } from '@/app/(dashboard)/fs-manager/fahrschueler/student-table';
import { isSameDay, isWithinInterval, parseISO } from 'date-fns';
import ApiError from '@/components/ui/api-error';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import AlertComponent from '@/components/alert';
import { uploadApi } from '@/data/api/upload-api';
import { featuredImageApi } from '@/data/api/featured-image-api';
import toast from 'react-hot-toast';
import { useQueryClient } from 'react-query';
import { QUERY_KEYS } from '@/config/query-config';
import useCopyToClipboard from 'react-use/lib/useCopyToClipboard';
import { convertHeicToJpeg } from '@/utils/heic-to-jpeg';
import FilePreviewModal from './file-preview-modal';
import { useCommonTranslation } from '@/hooks/use-translation';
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
  const { openModal, closeModal } = useCustomModal();
  const queryClient = useQueryClient();
  const [_, copyToClipboard] = useCopyToClipboard();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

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
      await uploadApi.deleteFile(file.id);
      await queryClient.invalidateQueries(QUERY_KEYS.FILES_QUERY);
      closeModal();
      toast.success(t('toast.success.fileDeleted'));
    } catch (error) {
      toast.error(t('toast.errors.deleteFile'));
    }
  };

  // Add file to featured image handler
  const onAddToFeaturedImage = async (file: TFile) => {
    try {
      await featuredImageApi.create({ file_id: file.id });
      await queryClient.invalidateQueries(QUERY_KEYS.FILES_QUERY);
      toast.success(t('toast.success.addedToFeatured'));
    } catch (error) {
      toast.error(t('toast.errors.addToFeatured'));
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
        toast.error('Dieses Bild wird nicht angezeigt');
        return;
      }
      await featuredImageApi.delete(featured.id);
      await queryClient.invalidateQueries(QUERY_KEYS.FILES_QUERY);
      toast.success('Datei wurde aus Featured Images entfernt');
    } catch (error) {
      toast.error('Fehler beim Entfernen aus Featured Images!');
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
      toast.success('Datei wird heruntergeladen');
    } catch (error) {
      toast.error('Fehler beim Herunterladen der Datei!');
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
      toast.error('Dateityp kann nicht angezeigt werden.');
      return;
    }
    let previewUrl = file.url;
    let isHeic =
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
        toast.error('HEIC-Datei konnte nicht konvertiert werden.');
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
      toast.success('Dateien werden heruntergeladen');
    } catch (error) {
      toast.error('Fehler beim Herunterladen der Dateien!');
    }
  };

  // Bulk delete handler
  const handleBulkDelete = async () => {
    if (!selectedRowKeys.length) return;
    openModal({
      view: (
        <AlertComponent
          title="Dateien löschen"
          description={`Diese ${selectedRowKeys.length} Datei(en) können nicht wiederhergestellt werden. Bist du sicher, dass du sie löschen willst?`}
          cancelButton={{
            onClick: async () => closeModal(),
            label: 'Abbrechen',
            variant: 'flat',
          }}
          actionButton={{
            onClick: async () => {
              try {
                await uploadApi.deleteFiles(selectedRowKeys);
                handleDelete(selectedRowKeys);
                await queryClient.invalidateQueries(QUERY_KEYS.FILES_QUERY);
                setSelectedRowKeys([]);
                closeModal();
                toast.success('Dateien erfolgreich gelöscht');
              } catch (error) {
                toast.error(
                  'Fehler beim Löschen der Dateien! Versuch es noch einmal.'
                );
              }
            },
            label: 'Löschen',
            color: 'danger',
            variant: 'solid',
          }}
        />
      ),
      noPadding: true,
    });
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
        scroll={{ x: 1300 }}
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
                Herunterladen
              </Button>
              <Button color="danger" size="sm" onClick={handleBulkDelete}>
                {selectedRowKeys.length > 1 ? 'Dateien' : 'Datei'} Löschen
              </Button>
            </div>
          </TableFooter>
        }
      />
    </div>
  );
}
