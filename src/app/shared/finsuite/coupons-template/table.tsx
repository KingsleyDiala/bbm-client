'use client';

import { useMemo, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { getColumns, getCouponStatus } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { Button } from '@/components/ui/button';
import { PiPlusBold } from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import { useCoupons, useDeleteCoupon } from '@/hooks/api/use-coupons';
import {
  TCoupon,
  DiscountType,
  CoverageCategory,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import CreateUpdateCoupon from '@/app/shared/finsuite/modal/coupons/create-update-coupon';
import { DeleteConfirmationModal } from '@/components/ui/delete-confirmation-modal';
import { useAuth } from '@/hooks/use-auth';
import { PERMISSIONS } from '@/data/api/helper/auth';

const FilterElement = dynamic(() => import('./filter-element'), { ssr: false });

// ============================================================================
// TYPES
// ============================================================================

interface CouponFilterState extends FilterState {
  status: { type: 'array'; value: string[] };
  discount_type: { type: 'array'; value: string[] };
  category: { type: 'array'; value: string[] };
}

interface CouponTableProps {
  className?: string;
}

// Initial filter state
const filterState: CouponFilterState = {
  status: { type: 'array', value: [] },
  discount_type: { type: 'array', value: [] },
  category: { type: 'array', value: [] },
};

// ============================================================================
// COMPONENT
// ============================================================================

const CouponTable = ({ className }: CouponTableProps) => {
  const [pageSize, setPageSize] = useState(15);
  const t = useTranslations('creditTransactions');
  const { openModal, closeModal } = useStackedModal();
  const { can } = useAuth();
  const canManage = can.hasPermission(PERMISSIONS.MANAGE_PAYMENTS);

  // Fetch coupons
  const { data: couponsData, isLoading: isQueryLoading } = useCoupons();
  const coupons = useMemo(() => couponsData ?? [], [couponsData]);

  // Delete mutation
  const deleteCoupon = useDeleteCoupon();

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onCreateCoupon = useCallback(() => {
    openModal(<CreateUpdateCoupon onClose={closeModal} />, { size: '3xl' });
  }, [openModal, closeModal]);

  const onEditCoupon = useCallback(
    (coupon: TCoupon) => {
      openModal(<CreateUpdateCoupon coupon={coupon} onClose={closeModal} />, {
        size: '3xl',
      });
    },
    [openModal, closeModal]
  );

  const onDeleteCoupon = useCallback(
    (coupon: TCoupon) => {
      openModal(
        <DeleteConfirmationModal
          title={t('coupons.delete.title')}
          description={t('coupons.delete.description')}
          itemName={`${coupon.code} — ${coupon.name}`}
          onConfirm={async () => {
            await deleteCoupon.mutateAsync(coupon.id);
            closeModal();
          }}
          onClose={closeModal}
          isLoading={deleteCoupon.isPending}
        />,
        { size: 'sm' }
      );
    },
    [openModal, closeModal, deleteCoupon, t]
  );

  // ============================================================================
  // FILTER LOGIC
  // ============================================================================

  const applyFilters = useCallback(
    (data: TCoupon[], filters: FilterState, searchTerm: string) => {
      return data.filter((coupon) => {
        // Filter by computed status
        const statusFilter = filters.status?.value;
        if (
          statusFilter &&
          Array.isArray(statusFilter) &&
          statusFilter.length > 0
        ) {
          const couponStatus = getCouponStatus(coupon);
          if (!statusFilter.includes(couponStatus)) {
            return false;
          }
        }

        // Filter by discount type
        const discountTypeFilter = filters.discount_type?.value;
        if (
          discountTypeFilter &&
          Array.isArray(discountTypeFilter) &&
          discountTypeFilter.length > 0
        ) {
          if (!discountTypeFilter.includes(coupon.discount_type)) {
            return false;
          }
        }

        // Filter by category
        const categoryFilter = filters.category?.value;
        if (
          categoryFilter &&
          Array.isArray(categoryFilter) &&
          categoryFilter.length > 0
        ) {
          // Match if coupon has ALL or any of the selected categories
          const hasMatch =
            coupon.applicable_categories.length === 0 ||
            coupon.applicable_categories.includes(CoverageCategory.ALL) ||
            coupon.applicable_categories.some((cat) =>
              categoryFilter.includes(cat)
            );
          if (!hasMatch) return false;
        }

        // Search filter
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          const matchesSearch = [
            coupon.code,
            coupon.name,
            coupon.description,
          ].some((value) => value?.toLowerCase().includes(searchLower));

          if (!matchesSearch) return false;
        }

        return true;
      });
    },
    []
  );

  // ============================================================================
  // TABLE HOOK
  // ============================================================================

  const {
    isLoading,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    sortConfig,
    handleSort,
    handleSearch,
    isFiltered,
    filters,
    updateFilter,
    handleReset,
    searchTerm,
  } = useTable(coupons, pageSize, applyFilters, filterState);

  // ============================================================================
  // COLUMNS
  // ============================================================================

  const columns = useMemo(
    () =>
      getColumns({
        sortConfig: sortConfig as { key: string; direction: string },
        onHeaderCellClick,
        onEdit: onEditCoupon,
        onDelete: onDeleteCoupon,
        canManage,
        t,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      sortConfig?.key,
      sortConfig?.direction,
      onEditCoupon,
      onDeleteCoupon,
      canManage,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'coupon'
  );

  // ============================================================================
  // LOADING STATE
  // ============================================================================

  if (isQueryLoading && coupons.length === 0) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // ============================================================================
  // RENDER
  // ============================================================================

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    300
  );

  return (
    <div className={className}>
      <ControlledTable
        showSearch
        isLoading={isLoading || isQueryLoading}
        data={tableData}
        scroll={{ x: columnMinWidth }}
        // @ts-expect-error - ControlledTable columns type
        columns={visibleColumns}
        showLoadingText
        variant="classic"
        rowKey={(record) => record.id}
        className="w-full text-sm"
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
          enableDrawerFilter: true,
          showSearchOnTheRight: true,
          menu: canManage ? (
            <Button color="primary" onClick={onCreateCoupon}>
              <PiPlusBold className="me-1.5 h-4 w-4" />
              {t('coupons.actions.create')}
            </Button>
          ) : undefined,
        }}
        filterElement={
          <FilterElement
            isFiltered={isFiltered}
            filters={filters}
            updateFilter={updateFilter}
            handleReset={handleReset}
          />
        }
      />
    </div>
  );
};

export default CouponTable;
