'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import toast from 'react-hot-toast';
import type { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { IFilterState } from '@/app/(dashboard)/fs-manager/students/student-table';
import { getLocalTimeZone } from '@internationalized/date';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { getColumns } from '@/app/shared/vehicles/vehicle-list/columns';
import ControlledTable from '@/components/controlled-table';
import VehicleContainerView from '@/app/(dashboard)/fs-manager/vehicles/create-edit/components/container';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import ArchiveConfirmationModal from '@/components/ui/archive-confirmation-modal';
import RestoreConfirmationModal from '@/components/ui/restore-confirmation-modal';
import {
  useCommonTranslation,
  CommonTranslationFn,
} from '@/hooks/use-translation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import VehicleExportModal from './export-modal';
import BulkAssignClassesModal from './bulk-assign-classes-modal';
import BulkAssignInstructorsModal from './bulk-assign-instructors-modal';
import { PiArrowLineUpBold, PiBookOpenBold, PiUsersBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import ButtonGroupComponent from '@/components/ui/button-group';
import {
  MdCheckCircle,
  MdBuild,
  MdOutlineWarning,
  MdBlock,
} from 'react-icons/md';

// Keep only FilterElement and TableFooter as dynamic imports
const FilterElement = dynamic(
  () => import('@/app/shared/vehicles/vehicle-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});
function BulkStatusConfirmation({
  count,
  statusLabel,
  t,
  onConfirm,
  onClose,
}: {
  count: number;
  statusLabel: string;
  t: CommonTranslationFn;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const [isLoading, setIsLoading] = useState(false);
  return (
    <div className="p-6">
      <h3 className="mb-2 text-lg font-semibold text-gray-900">
        {t('vehicleBulk.confirmStatusChange')}
      </h3>
      <p className="mb-6 text-sm text-gray-500">
        {t('vehicleBulk.confirmStatusChangeDescription', {
          count,
          status: statusLabel,
        })}
      </p>
      <div className="flex justify-end gap-3">
        <Button variant="outline" size="sm" onClick={onClose}>
          {t('cancel')}
        </Button>
        <Button
          size="sm"
          isLoading={isLoading}
          onClick={async () => {
            setIsLoading(true);
            try {
              await onConfirm();
            } finally {
              setIsLoading(false);
            }
          }}
        >
          {t('vehicleBulk.changeStatus')}
        </Button>
      </div>
    </div>
  );
}

function StatusPickerModal({
  options,
  onSelect,
  onClose,
  t,
}: {
  options: {
    title: string;
    status: string;
    startContent: React.ReactNode;
    color: string;
  }[];
  onSelect: (status: string, title: string) => void;
  onClose: () => void;
  t: CommonTranslationFn;
}) {
  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold text-gray-900">
        {t('vehicleBulk.selectStatus')}
      </h3>
      <div className="flex flex-col gap-2">
        {options.map((opt) => (
          <button
            key={opt.status}
            type="button"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
            onClick={() => {
              onClose();
              onSelect(opt.status, opt.title);
            }}
          >
            {opt.startContent}
            {opt.title}
          </button>
        ))}
      </div>
    </div>
  );
}

const filterState: IFilterState = {
  status: {
    type: 'array',
    value: [
      'ACTIVE',
      'IN_MAINTENANCE',
      'RESERVED',
      'AWAITING_APPROVAL',
      'PENDING_MAINTENANCE',
      'DAMAGED',
      'OUT_OF_SERVICE',
    ],
  },
  class: { type: 'array', value: [] },
  transmission: { type: 'array', value: [] },
  instructor: { type: 'array', value: [] },
};

export default function VehiclesTable() {
  const [pageSize, setPageSize] = useState(10);
  const store = useVehicleStore();
  const { closeModal, openModal } = useStackedModal();
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const { canRead, canUpdate, canDelete } = useEntityPermissions('vehicles');

  // Fetch vehicles data
  const vehicleQuery = useQuery({
    queryKey: [QUERY_KEYS.VEHICLES],
    queryFn: () => vehicleApi.getAll(),
  });

  // Handle success (v5 pattern)
  React.useEffect(() => {
    if (vehicleQuery.data) {
      store.setVehicles(vehicleQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicleQuery.data]);

  // Filter function
  const applyFilters = (
    data: TVehicle[],
    filters: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      // Filter by branch
      // if (
      //   filters?.branch?.value?.length &&
      //   filters.branch.value.some((value: string) => value !== '')
      // ) {
      //   if (!filters.branch.value?.includes(item.branch?.id)) return false;
      // }

      // Filter by status
      if (
        filters?.status?.value?.length &&
        filters.status.value.some((value: string) => value !== '')
      ) {
        if (!filters.status.value?.includes(item.status)) return false;
      }

      // Filter by class
      if (
        filters?.class?.value?.length &&
        filters.class.value.some((value: string) => value !== '')
      ) {
        if (
          !item.classes?.filter((x) => filters.class?.value?.includes(x.id))
            ?.length
        )
          return false;
      }

      // Filter by instructor
      if (
        filters?.instructor?.value?.length &&
        filters.instructor.value.some((value: string) => value !== '')
      ) {
        if (
          !item.driving_instructors?.filter(
            (x) => filters.instructor?.value?.includes(x.id)
          )?.length
        )
          return false;
      }

      // Filter by date range
      if (filters?.createdAt?.value?.length === 2 && item.created_at) {
        const [startDate, endDate] = filters.createdAt.value;
        if (startDate && endDate) {
          const studentDate = new Date(item.created_at).toLocaleDateString();
          const start = new Date(
            startDate?.toDate(getLocalTimeZone())
          ).toLocaleDateString();
          const end = new Date(
            endDate?.toDate(getLocalTimeZone())
          ).toLocaleDateString();

          if (studentDate < start || studentDate > end) {
            // Exclude dates before start or after end
            return false;
          }
        }
      }
      // Filter by transmission (normalize German DB values to English filter values)
      if (
        filters?.transmission?.value?.length &&
        filters.transmission.value.some((value: string) => value !== '')
      ) {
        const transmissionLower = item.transmission?.toLowerCase();
        const normalizedTransmission =
          transmissionLower === 'schaltung'
            ? 'manual'
            : transmissionLower === 'automatik'
            ? 'automatic'
            : transmissionLower;
        if (!filters.transmission.value?.includes(normalizedTransmission))
          return false;
      }

      // Filter by search term
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const itemMatchesSearch = Object.values(item).some(
          (value) =>
            value && String(value).toLowerCase().includes(searchTermLower)
        );
        if (!itemMatchesSearch) return false;
      }

      return true;
    });
  };

  const {
    isLoading,
    isFiltered,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    filters,
    updateFilter,
    searchTerm,
    handleSearch,
    sortConfig,
    handleSort,
    selectedRowKeys,
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(store.vehicles, pageSize, applyFilters, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(
    async (id: string) => {
      try {
        await vehicleApi.deleteVehicle(id);
        store.removeVehicle(id);
        handleDelete(id);
        toast.success(t('toast.success.vehicleDeleted'));
        closeModal();
      } catch (error: unknown) {
        closeModal();
        const err = error as {
          response?: { data?: { message?: string } };
          message?: string;
        };
        showError(
          err?.response?.data?.message ||
            err?.message ||
            t('toast.errors.deletingVehicle'),
          { title: t('error') }
        );
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [t]
  );

  const onArchiveItem = useCallback(
    async (id: string) => {
      try {
        const vehicle = await vehicleApi.update({
          id,
          archived_at: new Date().toISOString() as unknown as Date,
          status: 'ARCHIVED',
        });
        store.updateVehicle(vehicle.data);
        toast.success(t('toast.success.vehicleArchived'));
        closeModal();
      } catch (error: unknown) {
        closeModal();
        const err = error as {
          response?: { data?: { message?: string } };
          message?: string;
        };
        showError(
          err?.response?.data?.message ||
            err?.message ||
            t('toast.errors.archivingVehicle'),
          { title: t('error') }
        );
      }
    },
    [t, showError, closeModal]
  );
  const onRestoreItem = useCallback(
    async (id: string) => {
      try {
        const response = await vehicleApi.update({
          id,
          archived_at: null as unknown as Date,
          status: 'ACTIVE',
        });
        store.updateVehicle(response.data);
        toast.success(t('toast.success.vehicleRestored'));
        closeModal();
      } catch (error: unknown) {
        closeModal();
        const err = error as {
          response?: { data?: { message?: string } };
          message?: string;
        };
        showError(
          err?.response?.data?.message ||
            err?.message ||
            t('toast.errors.restoringVehicle'),
          { title: t('error') }
        );
      }
    },
    [t, showError, closeModal]
  );

  const onStatusChange = useCallback(
    async (vehicle: TVehicle, newStatus: string) => {
      try {
        const response = await vehicleApi.update({
          id: vehicle.id,
          status: newStatus,
        });
        store.updateVehicle(response.data);
        toast.success(t('toast.success.vehicleStatusUpdated'));
      } catch (error) {
        showError(t('toast.errors.updatingVehicleStatus'), {
          title: t('error'),
        });
      }
    },
    [t, showError]
  );

  const onUpdate = React.useCallback(
    (vehicle: TVehicle) => {
      openModal(
        <VehicleContainerView onClose={closeModal} vehicle={vehicle} />,
        {
          size: '4xl',
        }
      );
    },
    [store.vehicles]
  );

  const onViewVehicle = useCallback(
    (vehicle: TVehicle) => {
      if (vehicle?.id) {
        import('@/app/(dashboard)/fs-manager/vehicles/details/index').then(
          (module) => {
            const { VehicleView } = module;
            openModal(<VehicleView vehicle={vehicle} onClose={closeModal} />, {
              size: '5xl',
              className: 'max-w-[1710px]',
            });
          }
        );
      }
    },
    [openModal, closeModal]
  );

  const handleConfirmDelete = useCallback(
    (vehicle: TVehicle) => {
      if (vehicle) {
        openModal(
          <DeleteConfirmationModal
            title={t('dialogs.titles.deleteVehicle')}
            description={t('dialogs.confirmations.deleteVehicleDescription', {
              name: vehicle.name,
            })}
            itemName={vehicle.name}
            onConfirm={async () => await onDeleteItem(vehicle.id)}
            onClose={closeModal}
          />,
          {
            size: 'md',
            isDismissible: true,
            isOpen: true,
          }
        );
      }
    },
    [openModal, closeModal, onDeleteItem, t]
  );

  const handleConfirmArchive = useCallback(
    (vehicle: TVehicle) => {
      if (vehicle) {
        openModal(
          <ArchiveConfirmationModal
            title={t('dialogs.titles.archiveVehicle')}
            description={t('dialogs.confirmations.archiveVehicleDescription', {
              name: vehicle.name,
            })}
            itemName={vehicle.name}
            onConfirm={async () => await onArchiveItem(vehicle.id)}
            onClose={closeModal}
          />,
          {
            size: 'md',
            isDismissible: true,
          }
        );
      }
    },
    [openModal, closeModal, onArchiveItem, t]
  );

  const handleConfirmRestore = useCallback(
    (vehicle: TVehicle) => {
      if (vehicle) {
        openModal(
          <RestoreConfirmationModal
            title={t('dialogs.titles.restoreVehicle')}
            description={t('dialogs.confirmations.restoreVehicleDescription', {
              name: vehicle.name,
            })}
            itemName={vehicle.name}
            onConfirm={async () => await onRestoreItem(vehicle.id)}
            onClose={closeModal}
          />,
          {
            size: 'md',
            isDismissible: true,
          }
        );
      }
    },
    [openModal, closeModal, onRestoreItem, t]
  );

  const handleExport = () => {
    const selectedVehicles = store.vehicles.filter((v) =>
      selectedRowKeys.includes(v.id)
    );
    openModal(
      <VehicleExportModal vehicles={selectedVehicles} onClose={closeModal} />,
      { size: 'xl' }
    );
  };

  const handleBulkAssignClasses = useCallback(() => {
    if (selectedRowKeys.length === 0) return;
    openModal(
      <BulkAssignClassesModal
        selectedIds={selectedRowKeys}
        onClose={closeModal}
        onSuccess={() => setSelectedRowKeys([])}
      />,
      { size: 'lg' }
    );
  }, [selectedRowKeys, openModal, closeModal]);

  const handleBulkAssignInstructors = useCallback(() => {
    if (selectedRowKeys.length === 0) return;
    openModal(
      <BulkAssignInstructorsModal
        selectedIds={selectedRowKeys}
        onClose={closeModal}
        onSuccess={() => setSelectedRowKeys([])}
      />,
      { size: 'lg' }
    );
  }, [selectedRowKeys, openModal, closeModal]);

  const queryClient = useQueryClient();

  const handleBulkStatusChange = useCallback(
    async (status: string, statusLabel: string) => {
      const count = selectedRowKeys.length;
      if (count === 0) return;

      openModal(
        <BulkStatusConfirmation
          count={count}
          statusLabel={statusLabel}
          t={t}
          onConfirm={async () => {
            try {
              const result = await vehicleApi.bulkUpdate(selectedRowKeys, {
                status,
              });
              const updated = result.data.updated;
              const failed = result.data.failed;
              if (updated > 0) {
                toast.success(
                  result.data.message ||
                    t('vehicleBulk.statusChangeSuccess', { count: updated })
                );
              }
              if (failed.length > 0) {
                showError(t('vehicleBulk.statusChangeFailed'), {
                  title: t('error'),
                });
              }
              queryClient.invalidateQueries({
                queryKey: [QUERY_KEYS.VEHICLES],
              });
              setSelectedRowKeys([]);
              closeModal();
            } catch (error: unknown) {
              closeModal();
              const err = error as {
                response?: { data?: { message?: string } };
                message?: string;
              };
              showError(
                err?.response?.data?.message ||
                  err?.message ||
                  t('vehicleBulk.statusChangeFailed'),
                { title: t('error') }
              );
            }
          }}
          onClose={closeModal}
        />,
        { size: 'md', isDismissible: true }
      );
    },
    [selectedRowKeys, t, openModal, closeModal, showError, queryClient]
  );

  const bulkStatusOptions = React.useMemo(
    () => [
      {
        title: t('vehicleBulk.setToActive'),
        status: 'ACTIVE',
        startContent: (
          <MdCheckCircle className="h-5 w-5 flex-shrink-0 text-success" />
        ),
        color: 'success' as const,
      },
      {
        title: t('vehicleBulk.setToInMaintenance'),
        status: 'IN_MAINTENANCE',
        startContent: (
          <MdBuild className="h-5 w-5 flex-shrink-0 text-warning" />
        ),
        color: 'warning' as const,
      },
      {
        title: t('vehicleBulk.setToDamaged'),
        status: 'DAMAGED',
        startContent: (
          <MdOutlineWarning className="h-5 w-5 flex-shrink-0 text-danger" />
        ),
        color: 'danger' as const,
      },
      {
        title: t('vehicleBulk.setToInactive'),
        status: 'INACTIVE',
        startContent: (
          <MdBlock className="h-5 w-5 flex-shrink-0 text-default-500" />
        ),
        color: 'default' as const,
      },
      {
        title: t('vehicleBulk.setToReserved'),
        status: 'RESERVED',
        startContent: (
          <MdCheckCircle className="h-5 w-5 flex-shrink-0 text-primary" />
        ),
        color: 'primary' as const,
      },
    ],
    [t]
  );

  const handleOpenStatusPicker = useCallback(() => {
    openModal(
      <StatusPickerModal
        options={bulkStatusOptions}
        onSelect={handleBulkStatusChange}
        onClose={closeModal}
        t={t}
      />,
      { size: 'sm', isDismissible: true }
    );
  }, [bulkStatusOptions, handleBulkStatusChange, openModal, closeModal, t]);

  const bulkDropdownButtons = React.useMemo(() => {
    const items: {
      label: string;
      description: string;
      onClick: () => void;
      startContent?: React.ReactNode;
    }[] = [];

    if (canUpdate) {
      items.push({
        label: t('vehicleBulk.assignClasses'),
        description: t('vehicleBulk.assignClassesDesc'),
        onClick: handleBulkAssignClasses,
        startContent: <PiBookOpenBold className="h-4 w-4 text-primary" />,
      });
      items.push({
        label: t('vehicleBulk.assignInstructors'),
        description: t('vehicleBulk.assignInstructorsDesc'),
        onClick: handleBulkAssignInstructors,
        startContent: <PiUsersBold className="h-4 w-4 text-primary" />,
      });
    }

    items.push({
      label: t('vehicleExport.button'),
      description: t('vehicleBulk.exportDesc'),
      onClick: handleExport,
      startContent: <PiArrowLineUpBold className="h-4 w-4 text-primary" />,
    });

    return items;
  }, [
    canUpdate,
    handleBulkAssignClasses,
    handleBulkAssignInstructors,
    handleExport,
    t,
  ]);

  const columns = React.useMemo(
    () =>
      getColumns({
        data: store.vehicles,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onChecked: handleRowSelect,
        handleSelectAll,
        onViewVehicle: canRead ? onViewVehicle : undefined,
        t,
        // Permission-protected actions: only pass handlers if user has permission
        onDeleteItem: canDelete ? handleConfirmDelete : undefined,
        onArchiveItem: canUpdate ? handleConfirmArchive : undefined,
        onRestoreItem: canUpdate ? handleConfirmRestore : undefined,
        onUpdate: canUpdate ? onUpdate : undefined,
        onStatusChange: canUpdate ? onStatusChange : undefined,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedRowKeys,
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      onDeleteItem,
      handleRowSelect,
      handleSelectAll,
      onArchiveItem,
      onRestoreItem,
      onStatusChange,
      onViewVehicle,
      t,
      canRead,
      canUpdate,
      canDelete,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  return (
    <>
      <ControlledTable
        variant="modern"
        scroll={{ x: columnMinWidth }}
        data={tableData}
        isLoading={isLoading || vehicleQuery.isLoading}
        showLoadingText={true}
        // @ts-ignore
        columns={visibleColumns}
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        filterOptions={{
          searchTerm,
          onSearchClear: () => {
            handleSearch('');
          },
          onSearchChange: (event) => {
            handleSearch(event.target.value);
          },
          hasSearched: isFiltered,
          columns,
          checkedColumns,
          setCheckedColumns,
        }}
        filterElement={
          <FilterElement
            isFiltered={isFiltered}
            filters={filters}
            updateFilter={updateFilter}
            handleReset={handleReset}
          />
        }
        tableFooter={
          <TableFooter
            checkedItems={selectedRowKeys}
            handleDelete={(ids: string[]) => {
              setSelectedRowKeys([]);
              handleDelete(ids);
            }}
          >
            <ButtonGroupComponent
              size="sm"
              mainButton={{
                label: canUpdate
                  ? t('vehicleBulk.changeStatus')
                  : t('vehicleExport.button'),
                onClick: canUpdate ? handleOpenStatusPicker : handleExport,
                startContent: canUpdate ? (
                  <MdCheckCircle className="h-4 w-4" />
                ) : (
                  <PiArrowLineUpBold className="h-4 w-4" />
                ),
              }}
              dropdownButtons={bulkDropdownButtons}
            />
          </TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
}
