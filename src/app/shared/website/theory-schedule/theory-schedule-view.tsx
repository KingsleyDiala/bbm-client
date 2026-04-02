'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button } from 'rizzui';
import { PiPlusBold } from 'react-icons/pi';
import { Tab } from '@headlessui/react';
import PencilIcon from '@/components/icons/pencil';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import DeletePopover from '@/app/shared/delete-popover';
import {
  websiteApi,
  TWebsiteTheoryCourse,
  TWebsiteKompaktkurs,
} from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import { HeaderCell } from '@/components/ui/table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import { format, parseISO } from 'date-fns';
import cn from '@/utils/class-names';
import { useColumn } from '@/hooks/use-column';
import { useTable, type FilterState } from '@/hooks/use-table';
import SelectDropdown from '@/components/ui/select-dropdown';
import TheoryCourseWizard from './theory-course-wizard';
import KompaktkursWizard from './kompaktkurs-wizard';

const THEORY_COURSES_KEY = ['website-theory-courses'];
const KOMPAKTKURSE_KEY = ['website-kompaktkurse'];

type TheoryTab = 'regular' | 'kompakt';
const TABS: TheoryTab[] = ['regular', 'kompakt'];

export default function TheoryScheduleView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const pageHeader = {
    title: t('theorySchedule.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('theorySchedule.breadcrumb') },
    ],
  };

  // ==================== Theory Courses ====================

  const { data: coursesData, isLoading: coursesLoading } = useQuery({
    queryKey: THEORY_COURSES_KEY,
    queryFn: async () => {
      const response = await websiteApi.getTheoryCourses();
      return response.data.data;
    },
  });

  const deleteCourseMutation = useMutation({
    mutationFn: (id: string) => websiteApi.deleteTheoryCourse(id),
    onSuccess: (response) => {
      toast.success(
        response.data.message || t('theorySchedule.regular.toast.deleted')
      );
      queryClient.invalidateQueries({ queryKey: THEORY_COURSES_KEY });
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || t('common.toast.deleteError')
      );
    },
  });

  const handleCreateCourse = useCallback(() => {
    openModal(
      <TheoryCourseWizard
        onClose={closeModal}
        onSuccess={() => {
          closeModal();
          queryClient.invalidateQueries({ queryKey: THEORY_COURSES_KEY });
        }}
      />,
      { size: 'xl' }
    );
  }, [openModal, closeModal, queryClient]);

  const handleEditCourse = useCallback(
    (item: TWebsiteTheoryCourse) => {
      openModal(
        <TheoryCourseWizard
          course={item}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            queryClient.invalidateQueries({ queryKey: THEORY_COURSES_KEY });
          }}
        />,
        { size: 'xl' }
      );
    },
    [openModal, closeModal, queryClient]
  );

  const courseColumns = useMemo(
    () => [
      {
        title: <HeaderCell title={t('theorySchedule.regular.fields.branch')} />,
        dataIndex: 'branch',
        key: 'branch',
        width: 160,
        render: (branch: TWebsiteTheoryCourse['branch']) => (
          <span className="font-medium">{branch?.name || '--'}</span>
        ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.regular.fields.classCategoryHeader')} />,
        dataIndex: 'class_category',
        key: 'class_category',
        width: 100,
        render: (cat: string) => (
          <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
            {cat || 'B'}
          </span>
        ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.regular.fields.daysOfWeek')} />,
        dataIndex: 'days_of_week',
        key: 'days_of_week',
        width: 180,
        render: (days: number[]) => (
          <div className="flex flex-wrap gap-1">
            {days
              .slice()
              .sort((a, b) => a - b)
              .map((day) => (
                <span
                  key={day}
                  className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700"
                >
                  {t(`theorySchedule.days.${day}` as any)}
                </span>
              ))}
          </div>
        ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.regular.fields.timeHeader')} />,
        dataIndex: 'start_time',
        key: 'time',
        width: 140,
        render: (_: string, row: TWebsiteTheoryCourse) => (
          <span>
            {row.start_time} - {row.end_time}
          </span>
        ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.regular.fields.cycleStartDate')} />,
        dataIndex: 'cycle_start_date',
        key: 'cycle_start_date',
        width: 130,
        render: (date: string) => {
          if (!date) return <span className="text-gray-400">--</span>;
          try {
            const d = new Date(date);
            return (
              <span>
                {String(d.getDate()).padStart(2, '0')}.
                {String(d.getMonth() + 1).padStart(2, '0')}.
                {d.getFullYear()}
              </span>
            );
          } catch {
            return <span>{date}</span>;
          }
        },
      },
      {
        title: <HeaderCell title={t('theorySchedule.regular.fields.topicHeader')} />,
        dataIndex: 'cycle_start_topic',
        key: 'cycle_start_topic',
        width: 120,
        render: (topic: number) => (
          <span className="rounded-md bg-primary-lighter/20 px-2 py-0.5 text-sm font-medium text-primary">
            {topic}/14
          </span>
        ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.regular.fields.perCycleHeader')} />,
        dataIndex: 'sessions_per_cycle',
        key: 'sessions_per_cycle',
        width: 100,
        render: (count: number) => <span>{count}</span>,
      },
      {
        title: <HeaderCell title={t('theorySchedule.regular.fields.instructor')} />,
        dataIndex: 'instructor',
        key: 'instructor',
        width: 160,
        render: (instructor: string | null) =>
          instructor ? (
            <span>{instructor}</span>
          ) : (
            <span className="text-gray-400">--</span>
          ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.regular.fields.active')} />,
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
        title: <></>,
        dataIndex: 'id',
        key: 'actions',
        width: 100,
        render: (_: string, row: TWebsiteTheoryCourse) => (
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
                onClick={() => handleEditCourse(row)}
              >
                <PencilIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
            <DeletePopover
              title={t('theorySchedule.regular.confirmDelete')}
              description={t('theorySchedule.regular.confirmDelete')}
              onClick={() => deleteCourseMutation.mutate(row.id)}
            />
          </div>
        ),
      },
    ],
    [handleEditCourse, deleteCourseMutation, t]
  );

  // ==================== Kompaktkurse ====================

  const { data: kompaktkurseData, isLoading: kompaktkurseLoading } = useQuery({
    queryKey: KOMPAKTKURSE_KEY,
    queryFn: async () => {
      const response = await websiteApi.getKompaktkurse();
      return response.data.data;
    },
  });

  const deleteKompaktkursMutation = useMutation({
    mutationFn: (id: string) => websiteApi.deleteKompaktkurs(id),
    onSuccess: (response) => {
      toast.success(
        response.data.message || t('theorySchedule.kompakt.toast.deleted')
      );
      queryClient.invalidateQueries({ queryKey: KOMPAKTKURSE_KEY });
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || t('common.toast.deleteError')
      );
    },
  });

  const handleCreateKompaktkurs = useCallback(() => {
    openModal(
      <KompaktkursWizard
        onClose={closeModal}
        onSuccess={() => {
          closeModal();
          queryClient.invalidateQueries({ queryKey: KOMPAKTKURSE_KEY });
        }}
      />,
      { size: 'xl' }
    );
  }, [openModal, closeModal, queryClient]);

  const handleEditKompaktkurs = useCallback(
    (item: TWebsiteKompaktkurs) => {
      openModal(
        <KompaktkursWizard
          kompaktkurs={item}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            queryClient.invalidateQueries({ queryKey: KOMPAKTKURSE_KEY });
          }}
        />,
        { size: 'xl' }
      );
    },
    [openModal, closeModal, queryClient]
  );

  const kompaktkursColumns = useMemo(
    () => [
      {
        title: <HeaderCell title={t('theorySchedule.kompakt.fields.name')} />,
        dataIndex: 'name',
        key: 'name',
        width: 220,
        render: (name: string) => (
          <span className="font-medium">{name}</span>
        ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.kompakt.fields.branch')} />,
        dataIndex: 'branch',
        key: 'branch',
        width: 150,
        render: (branch: TWebsiteKompaktkurs['branch']) => (
          <span>{branch?.name || '--'}</span>
        ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.kompakt.fields.dateRangeHeader')} />,
        dataIndex: 'start_date',
        key: 'dates',
        width: 200,
        render: (_: string, row: TWebsiteKompaktkurs) => (
          <span>
            {format(parseISO(row.start_date), 'dd.MM.yyyy')} –{' '}
            {format(parseISO(row.end_date), 'dd.MM.yyyy')}
          </span>
        ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.kompakt.fields.session1Header')} />,
        dataIndex: 'session1_start',
        key: 'session1',
        width: 160,
        render: (_: string, row: TWebsiteKompaktkurs) => (
          <span>
            {row.session1_start} - {row.session1_end}
          </span>
        ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.kompakt.fields.session2Header')} />,
        dataIndex: 'session2_start',
        key: 'session2',
        width: 160,
        render: (_: string, row: TWebsiteKompaktkurs) => (
          <span>
            {row.session2_start} - {row.session2_end}
          </span>
        ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.kompakt.fields.instructor')} />,
        dataIndex: 'instructor',
        key: 'instructor',
        width: 160,
        render: (instructor: string | null) =>
          instructor ? (
            <span>{instructor}</span>
          ) : (
            <span className="text-gray-400">--</span>
          ),
      },
      {
        title: <HeaderCell title={t('theorySchedule.kompakt.fields.active')} />,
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
        title: <></>,
        dataIndex: 'id',
        key: 'actions',
        width: 100,
        render: (_: string, row: TWebsiteKompaktkurs) => (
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
                onClick={() => handleEditKompaktkurs(row)}
              >
                <PencilIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
            <DeletePopover
              title={t('theorySchedule.kompakt.confirmDelete')}
              description={t('theorySchedule.kompakt.confirmDelete')}
              onClick={() => deleteKompaktkursMutation.mutate(row.id)}
            />
          </div>
        ),
      },
    ],
    [handleEditKompaktkurs, deleteKompaktkursMutation, t]
  );

  const { visibleColumns: visibleCourseColumns, checkedColumns: checkedCourseColumns, setCheckedColumns: setCheckedCourseColumns } = useColumn(
    courseColumns,
    'website-theory-courses'
  );

  const { visibleColumns: visibleKompaktkursColumns, checkedColumns: checkedKompaktkursColumns, setCheckedColumns: setCheckedKompaktkursColumns } = useColumn(
    kompaktkursColumns,
    'website-kompaktkurse'
  );

  const courseColumnMinWidth = visibleCourseColumns.reduce(
    (acc: number, col: any) => acc + (col.width || 0),
    0
  );

  const kompaktkursColumnMinWidth = visibleKompaktkursColumns.reduce(
    (acc: number, col: any) => acc + (col.width || 0),
    0
  );

  // Client-side filtering for regular courses
  const courses = useMemo(() => (coursesData || []) as TWebsiteTheoryCourse[], [coursesData]);

  const applyCourseFilters = useCallback(
    (data: TWebsiteTheoryCourse[], filters: FilterState, searchTerm: string) => {
      let filtered = [...data];
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(
          (c) =>
            c.branch?.name?.toLowerCase().includes(term) ||
            c.class_category?.toLowerCase().includes(term) ||
            c.instructor?.toLowerCase().includes(term)
        );
      }
      if (filters.is_active?.value === 'true') filtered = filtered.filter((c) => c.is_active);
      else if (filters.is_active?.value === 'false') filtered = filtered.filter((c) => !c.is_active);
      if (filters.branch?.value) filtered = filtered.filter((c) => c.branch_id === filters.branch?.value);
      if (filters.class_category?.value) filtered = filtered.filter((c) => c.class_category === filters.class_category?.value);
      return filtered;
    },
    []
  );

  const courseFilterState: FilterState = {
    is_active: { type: 'string', value: '' },
    branch: { type: 'string', value: '' },
    class_category: { type: 'string', value: '' },
  };
  const {
    isFiltered: isCourseFiltered,
    tableData: courseTableData,
    currentPage: courseCurrentPage,
    totalItems: courseTotalItems,
    handlePaginate: courseHandlePaginate,
    filters: courseFilters,
    updateFilter: courseUpdateFilter,
    searchTerm: courseSearchTerm,
    handleSearch: courseHandleSearch,
    handleReset: courseHandleReset,
  } = useTable(courses, 20, applyCourseFilters, courseFilterState);

  // Client-side filtering for kompaktkurse
  const kompaktkurse = useMemo(() => (kompaktkurseData || []) as TWebsiteKompaktkurs[], [kompaktkurseData]);

  const applyKompaktkursFilters = useCallback(
    (data: TWebsiteKompaktkurs[], filters: FilterState, searchTerm: string) => {
      let filtered = [...data];
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(
          (k) =>
            k.name?.toLowerCase().includes(term) ||
            k.branch?.name?.toLowerCase().includes(term) ||
            k.instructor?.toLowerCase().includes(term)
        );
      }
      if (filters.is_active?.value === 'true') filtered = filtered.filter((k) => k.is_active);
      else if (filters.is_active?.value === 'false') filtered = filtered.filter((k) => !k.is_active);
      if (filters.branch?.value) filtered = filtered.filter((k) => k.branch_id === filters.branch?.value);
      return filtered;
    },
    []
  );

  const kompaktkursFilterState: FilterState = {
    is_active: { type: 'string', value: '' },
    branch: { type: 'string', value: '' },
  };
  const {
    isFiltered: isKompaktkursFiltered,
    tableData: kompaktkursTableData,
    currentPage: kompaktkursCurrentPage,
    totalItems: kompaktkursTotalItems,
    handlePaginate: kompaktkursHandlePaginate,
    filters: kompaktkursFilters,
    updateFilter: kompaktkursUpdateFilter,
    searchTerm: kompaktkursSearchTerm,
    handleSearch: kompaktkursHandleSearch,
    handleReset: kompaktkursHandleReset,
  } = useTable(kompaktkurse, 20, applyKompaktkursFilters, kompaktkursFilterState);

  // Build filter options from data
  const courseBranchOptions = useMemo(() => {
    const branches = new Map<string, string>();
    courses.forEach((c) => { if (c.branch) branches.set(c.branch_id, c.branch.name); });
    return [
      { name: t('theorySchedule.filter.all'), value: '' },
      ...Array.from(branches, ([id, name]) => ({ name, value: id })),
    ];
  }, [courses, t]);

  const classCategoryOptions = useMemo(() => {
    const cats = new Set<string>();
    courses.forEach((c) => { if (c.class_category) cats.add(c.class_category); });
    return [
      { name: t('theorySchedule.filter.all'), value: '' },
      ...Array.from(cats).sort().map((cat) => ({ name: cat, value: cat })),
    ];
  }, [courses, t]);

  const kompaktkursBranchOptions = useMemo(() => {
    const branches = new Map<string, string>();
    kompaktkurse.forEach((k) => { if (k.branch) branches.set(k.branch_id, k.branch.name); });
    return [
      { name: t('theorySchedule.filter.all'), value: '' },
      ...Array.from(branches, ([id, name]) => ({ name, value: id })),
    ];
  }, [kompaktkurse, t]);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <div className="mt-6">
        <Tab.Group selectedIndex={selectedIndex} onChange={setSelectedIndex}>
          <div className="flex items-center justify-between">
            <Tab.List className="flex gap-2 border-b border-gray-200 pb-px">
              {TABS.map((tab) => (
                <Tab
                  key={tab}
                  className={({ selected }) =>
                    cn(
                      'px-4 py-2.5 text-sm font-medium outline-none transition-colors',
                      '-mb-px border-b-2',
                      selected
                        ? 'border-primary text-primary'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    )
                  }
                >
                  {t(`theorySchedule.tabs.${tab}`)}
                </Tab>
              ))}
            </Tab.List>

            <div className="flex items-center gap-3">
              {selectedIndex === 0 ? (
                <Button color="primary" onClick={handleCreateCourse}>
                  <PiPlusBold className="me-1.5 h-4 w-4" />
                  {t('theorySchedule.regular.addCourse')}
                </Button>
              ) : (
                <Button color="primary" onClick={handleCreateKompaktkurs}>
                  <PiPlusBold className="me-1.5 h-4 w-4" />
                  {t('theorySchedule.kompakt.addKurs')}
                </Button>
              )}
            </div>
          </div>

          <Tab.Panels className="mt-4">
            <Tab.Panel>
              <ControlledTable
                scroll={{ x: courseColumnMinWidth }}
                variant="modern"
                data={courseTableData}
                columns={visibleCourseColumns as any}
                isLoading={coursesLoading}
                showLoadingText={true}
                filterOptions={{
                  searchTerm: courseSearchTerm,
                  onSearchClear: () => courseHandleSearch(''),
                  onSearchChange: (event) => courseHandleSearch(event.target.value),
                  hasSearched: isCourseFiltered,
                  columns: courseColumns,
                  checkedColumns: checkedCourseColumns,
                  setCheckedColumns: setCheckedCourseColumns,
                  hideIndex: 1,
                }}
                filterElement={
                  <div className="flex w-full flex-col gap-5">
                    <SelectDropdown
                      name="course-branch-filter"
                      returnType="string"
                      placeholder={t('theorySchedule.filter.branch')}
                      options={courseBranchOptions}
                      value={courseFilters.branch?.value ?? ''}
                      onChange={(val) => courseUpdateFilter('branch', val as string, 'string')}
                      className="w-full"
                    />
                    <SelectDropdown
                      name="course-category-filter"
                      returnType="string"
                      placeholder={t('theorySchedule.filter.classCategory')}
                      options={classCategoryOptions}
                      value={courseFilters.class_category?.value ?? ''}
                      onChange={(val) => courseUpdateFilter('class_category', val as string, 'string')}
                      className="w-full"
                    />
                    <SelectDropdown
                      name="course-active-filter"
                      returnType="string"
                      placeholder={t('theorySchedule.filter.status')}
                      options={[
                        { name: t('theorySchedule.filter.all'), value: '' },
                        { name: t('theorySchedule.filter.active'), value: 'true' },
                        { name: t('theorySchedule.filter.inactive'), value: 'false' },
                      ]}
                      value={courseFilters.is_active?.value ?? ''}
                      onChange={(val) => courseUpdateFilter('is_active', val as string, 'string')}
                      className="w-full"
                    />
                    {isCourseFiltered && (
                      <Button size="sm" variant="flat" className="w-full" onClick={courseHandleReset}>
                        {t('theorySchedule.filter.reset')}
                      </Button>
                    )}
                  </div>
                }
                paginatorOptions={{
                  pageSize: 20,
                  total: courseTotalItems,
                  current: courseCurrentPage,
                  onChange: (page: number) => courseHandlePaginate(page),
                }}
              />
            </Tab.Panel>
            <Tab.Panel>
              <ControlledTable
                scroll={{ x: kompaktkursColumnMinWidth }}
                variant="modern"
                data={kompaktkursTableData}
                columns={visibleKompaktkursColumns as any}
                isLoading={kompaktkurseLoading}
                showLoadingText={true}
                filterOptions={{
                  searchTerm: kompaktkursSearchTerm,
                  onSearchClear: () => kompaktkursHandleSearch(''),
                  onSearchChange: (event) => kompaktkursHandleSearch(event.target.value),
                  hasSearched: isKompaktkursFiltered,
                  columns: kompaktkursColumns,
                  checkedColumns: checkedKompaktkursColumns,
                  setCheckedColumns: setCheckedKompaktkursColumns,
                  hideIndex: 1,
                }}
                filterElement={
                  <div className="flex w-full flex-col gap-5">
                    <SelectDropdown
                      name="kompakt-branch-filter"
                      returnType="string"
                      placeholder={t('theorySchedule.filter.branch')}
                      options={kompaktkursBranchOptions}
                      value={kompaktkursFilters.branch?.value ?? ''}
                      onChange={(val) => kompaktkursUpdateFilter('branch', val as string, 'string')}
                      className="w-full"
                    />
                    <SelectDropdown
                      name="kompakt-active-filter"
                      returnType="string"
                      placeholder={t('theorySchedule.filter.status')}
                      options={[
                        { name: t('theorySchedule.filter.all'), value: '' },
                        { name: t('theorySchedule.filter.active'), value: 'true' },
                        { name: t('theorySchedule.filter.inactive'), value: 'false' },
                      ]}
                      value={kompaktkursFilters.is_active?.value ?? ''}
                      onChange={(val) => kompaktkursUpdateFilter('is_active', val as string, 'string')}
                      className="w-full"
                    />
                    {isKompaktkursFiltered && (
                      <Button size="sm" variant="flat" className="w-full" onClick={kompaktkursHandleReset}>
                        {t('theorySchedule.filter.reset')}
                      </Button>
                    )}
                  </div>
                }
                paginatorOptions={{
                  pageSize: 20,
                  total: kompaktkursTotalItems,
                  current: kompaktkursCurrentPage,
                  onChange: (page: number) => kompaktkursHandlePaginate(page),
                }}
              />
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </>
  );
}
