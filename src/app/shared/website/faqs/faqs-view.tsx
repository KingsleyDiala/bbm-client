'use client';

import { useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Badge } from 'rizzui';
import { PiPlusBold } from 'react-icons/pi';
import { EmptyState } from '@/components/ui/empty-state';
import PencilIcon from '@/components/icons/pencil';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import DeletePopover from '@/app/shared/delete-popover';
import {
  websiteApi,
  TWebsiteFaq,
} from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import { HeaderCell } from '@/components/ui/table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import SelectDropdown from '@/components/ui/select-dropdown';
import { useColumn } from '@/hooks/use-column';
import { useTable, type FilterState } from '@/hooks/use-table';
import FaqForm from './faq-form';

const QUERY_KEY = ['website-faqs'];
const LANGUAGE_KEYS = ['de', 'en', 'ar', 'uk', 'fr'] as const;
const PAGE_SIZE = 20;

export default function WebsiteFaqsView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();

  const pageHeader = {
    title: t('faqs.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('faqs.breadcrumb') },
    ],
  };

  // Fetch all FAQs for all languages at once
  const { data: allFaqs, isLoading: isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      // Fetch all languages in parallel
      const results = await Promise.all(
        LANGUAGE_KEYS.map(async (lang) => {
          const response = await websiteApi.getFaqs({ language: lang });
          return (response.data.data || []) as TWebsiteFaq[];
        })
      );
      const all = results.flat();
      const seen = new Set<string>();
      return all.filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
    },
  });

  const faqs = useMemo(() => allFaqs ?? [], [allFaqs]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => websiteApi.deleteFaq(id),
    onSuccess: (response) => {
      toast.success(response.data.message || t('faqs.toast.deleted'));
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || t('common.toast.deleteError')
      );
    },
  });

  // Client-side filtering
  const applyFilters = useCallback(
    (data: TWebsiteFaq[], filters: FilterState, searchTerm: string) => {
      let filtered = [...data];

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(
          (faq) =>
            faq.question.toLowerCase().includes(term) ||
            faq.answer.toLowerCase().includes(term) ||
            faq.category.toLowerCase().includes(term)
        );
      }

      if (filters.language?.value) {
        filtered = filtered.filter(
          (faq) => faq.language === filters.language?.value
        );
      }

      if (filters.is_active?.value === 'true') {
        filtered = filtered.filter((faq) => faq.is_active);
      } else if (filters.is_active?.value === 'false') {
        filtered = filtered.filter((faq) => !faq.is_active);
      }

      return filtered;
    },
    []
  );

  const initialFilterState: FilterState = {
    language: { type: 'string', value: 'de' },
    is_active: { type: 'string', value: '' },
  };

  const {
    isLoading: isTableLoading,
    isFiltered,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    filters,
    updateFilter,
    searchTerm,
    handleSearch,
    handleReset,
  } = useTable(faqs, PAGE_SIZE, applyFilters, initialFilterState);

  const currentLanguage = (filters.language?.value as string) || 'de';

  const handleCreate = useCallback(() => {
    openModal(
      <FaqForm
        language={currentLanguage}
        onClose={closeModal}
        onSuccess={() => {
          closeModal();
          queryClient.invalidateQueries({ queryKey: QUERY_KEY });
        }}
      />,
      { size: 'lg' }
    );
  }, [currentLanguage, openModal, closeModal, queryClient]);

  const handleEdit = useCallback(
    (faq: TWebsiteFaq) => {
      openModal(
        <FaqForm
          faq={faq}
          language={faq.language}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            queryClient.invalidateQueries({ queryKey: QUERY_KEY });
          }}
        />,
        { size: 'lg' }
      );
    },
    [openModal, closeModal, queryClient]
  );

  const columns = useMemo(
    (): any[] => [
      {
        title: <HeaderCell title={t('faqs.fields.category')} />,
        dataIndex: 'category',
        key: 'category',
        width: 150,
        render: (category: string) => {
          const key = `faqs.categories.${category}` as const;
          return (
            <Badge variant="flat" color="primary">
              {t(key)}
            </Badge>
          );
        },
      },
      {
        title: <HeaderCell title={t('faqs.fields.question')} />,
        dataIndex: 'question',
        key: 'question',
        width: 400,
        render: (text: string) => (
          <span className="line-clamp-2">{text}</span>
        ),
      },
      {
        title: <HeaderCell title={t('faqs.fields.language')} />,
        dataIndex: 'language',
        key: 'language',
        width: 80,
        render: (lang: string) => (
          <Badge variant="flat" color="secondary">
            {lang.toUpperCase()}
          </Badge>
        ),
      },
      {
        title: <HeaderCell title={t('faqs.fields.active')} />,
        dataIndex: 'is_active',
        key: 'is_active',
        width: 80,
        render: (active: boolean) => (
          <span className={active ? 'text-green-600' : 'text-gray-400'}>
            {active ? t('common.boolean.yes') : t('common.boolean.no')}
          </span>
        ),
      },
      {
        title: <HeaderCell title={t('faqs.fields.sortOrder')} />,
        dataIndex: 'sort_order',
        key: 'sort_order',
        width: 100,
      },
      {
        title: <></>,
        dataIndex: 'id',
        key: 'actions',
        width: 100,
        render: (_: string, row: TWebsiteFaq) => (
          <div className="flex items-center justify-end gap-3 pe-4">
            <Tooltip
              size="sm"
              content={() => t('common.actions.edit')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                tag="span"
                size="sm"
                variant="outline"
                className="hover:text-gray-700"
                onClick={() => handleEdit(row)}
              >
                <PencilIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
            <DeletePopover
              title={t('faqs.confirmDelete')}
              description={t('faqs.confirmDelete')}
              onClick={() => deleteMutation.mutate(row.id)}
            />
          </div>
        ),
      },
    ],
    [handleEdit, deleteMutation, t]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'website-faqs'
  );

  const columnMinWidth = visibleColumns.reduce(
    (acc: number, col: any) => acc + (col.width || 0),
    0
  );

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Button color="primary" onClick={handleCreate}>
          <PiPlusBold className="me-1.5 h-4 w-4" />
          {t('faqs.create')}
        </Button>
      </PageHeader>

      <ControlledTable
        scroll={{ x: columnMinWidth }}
        variant="modern"
        data={tableData}
        columns={visibleColumns}
        isLoading={isFetching || isTableLoading}
        className="mt-4"
        showLoadingText={true}
        filterOptions={{
          searchTerm,
          onSearchClear: () => handleSearch(''),
          onSearchChange: (event) => handleSearch(event.target.value),
          hasSearched: isFiltered,
          columns,
          checkedColumns,
          setCheckedColumns,
          hideIndex: 1,
        }}
        filterElement={
          <div className="flex w-full flex-col gap-5">
            <SelectDropdown
              name="language-filter"
              returnType="string"
              placeholder={t('faqs.filter.language')}
              options={[
                { name: t('faqs.filter.allLanguages'), value: '' },
                ...LANGUAGE_KEYS.map((k) => ({
                  name: t(`languages.${k}`),
                  value: k,
                })),
              ]}
              value={filters.language?.value ?? ''}
              onChange={(val) =>
                updateFilter('language', val as string, 'string')
              }
              className="w-full"
            />
            <SelectDropdown
              name="active-filter"
              returnType="string"
              placeholder={t('faqs.filter.status')}
              options={[
                { name: t('faqs.filter.all'), value: '' },
                { name: t('faqs.filter.active'), value: 'true' },
                { name: t('faqs.filter.inactive'), value: 'false' },
              ]}
              value={filters.is_active?.value ?? ''}
              onChange={(val) =>
                updateFilter('is_active', val as string, 'string')
              }
              className="w-full"
            />
            {isFiltered && (
              <Button
                size="sm"
                variant="flat"
                className="w-full"
                onClick={handleReset}
              >
                {t('faqs.filter.reset')}
              </Button>
            )}
          </div>
        }
        paginatorOptions={{
          pageSize: PAGE_SIZE,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        tableFooter={
          !isFetching && faqs.length === 0 ? (
            <EmptyState
              title={t('faqs.emptyState.title')}
              description={t('faqs.emptyState.description')}
            />
          ) : undefined
        }
      />
    </>
  );
}
