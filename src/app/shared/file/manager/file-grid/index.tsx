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
import AlertComponent from '@/components/alert';
import { uploadApi } from '@/data/api/upload-api';
import { useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import { QUERY_KEYS } from '@/config/query-config';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';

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
  const [filterState, setFilterState] =
    React.useState<Partial<Record<string, IFilterCriteria>>>(
      defaultFilterState
    );
  const { openModal, closeModal } = useCustomModal();
  const queryClient = useQueryClient();
  const [, copyToClipboard] = useCopyToClipboard();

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
      await uploadApi.deleteFile(file.id);
      handleDelete(file.id);
      await queryClient.invalidateQueries(QUERY_KEYS.FILES_QUERY);
      closeModal();
      toast.success('Datei erfolgreich gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen der Datei! Versuch es noch einmal.');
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
      toast.success('Datei wird heruntergeladen');
    } catch (error) {
      toast.error('Fehler beim Herunterladen der Datei!');
    }
  };

  // Copy file link handler
  const handleCopyLink = (url: string) => {
    if (!url) return;
    copyToClipboard(url);
    toast.success('Link wurde in die Zwischenablage kopiert');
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
        onCopyLink={handleCopyLink}
        onDownload={handleDownload}
        data={paginatedData}
        onDeleteItem={onDeleteItem}
      />

      {remainingItems > 0 && (
        <div className="mt-5 flex flex-col items-center xs:mt-6 sm:mt-8">
          <Button
            isLoading={isLoading}
            onClick={() => handleLoadMore()}
            color="primary"
            variant="solid"
          >
            Mehr laden
          </Button>
        </div>
      )}
    </>
  );
}
