'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DateValue } from '@internationalized/date';
import { de, enUS } from 'date-fns/locale';
import { registerLocale } from 'react-datepicker';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import DateRangePicker from '@/components/ui/date-range-picker';
import { RangeValue } from '@heroui/react';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { LessonStatus } from '@/data/api/helper/fahrschule/lesson';
import { useCommonTranslation } from '@/hooks/use-translation';

registerLocale('de', de);
registerLocale('en', enUS);

export const statusOptions = [
  {
    value: LessonStatus.COMPLETED,
    name: LessonStatus.COMPLETED,
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">
          {LessonStatus.COMPLETED}
        </Text>
      </div>
    ),
  },
  {
    value: LessonStatus.SCHEDULED,
    name: LessonStatus.SCHEDULED,
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">
          {LessonStatus.SCHEDULED}
        </Text>
      </div>
    ),
  },
  {
    value: LessonStatus.CANCELLED,
    name: LessonStatus.CANCELLED,
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">
          {LessonStatus.CANCELLED}
        </Text>
      </div>
    ),
  },
  {
    value: LessonStatus.RESCHEDULED,
    name: LessonStatus.RESCHEDULED,
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">
          {LessonStatus.RESCHEDULED}
        </Text>
      </div>
    ),
  },
  {
    value: LessonStatus.ARCHIVED,
    name: LessonStatus.ARCHIVED,
    label: (
      <div className="flex items-center">
        <Badge color="DEFAULT" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">
          {LessonStatus.ARCHIVED}
        </Text>
      </div>
    ),
  },
];

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[] | Date,
    filterType: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  limitFilters?: boolean;
  course: TTrainingCourse;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  ...props
}: FilterElementProps) {
  const { t } = useCommonTranslation();

  // Set the date value — guard against null (initial filter state is [null, null])
  const defaultDate: RangeValue<DateValue> | undefined = useMemo(() => {
    const start = filters['date']?.value?.[0] as DateValue | null;
    const end = filters['date']?.value?.[1] as DateValue | null;
    if (!start || !end) return undefined;
    return { start, end };
  }, [filters]);

  const studentOptions = React.useMemo(() => {
    return props.course?.students
      ? props.course.students.map((student) => ({
          name: `${student.first_name} ${student.last_name}`,
          id: student.id,
          value: student.id,
          email: student.email,
          url: student.image?.url as string,
          key: student.id,
        }))
      : [];
  }, [props.course.students]);

  const renderFilters = () => {
    if (props.limitFilters) {
      return (
        <>
          {isFiltered ? (
            <Button
              size="sm"
              onClick={handleReset}
              className="h-8 bg-gray-200/70"
              variant="flat"
            >
              <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
              {t('button.reset')}
            </Button>
          ) : null}
        </>
      );
    }
    return (
      <>
        <DateRangePicker
          aria-label="Kursdatum"
          onChange={(date) => {
            updateFilter('date', [date?.start, date?.end], 'date');
          }}
          value={defaultDate as any}
          visibleMonths={2}
          className="w-full"
          label={t('filters.lessonDate')}
        />
        <Select
          name="status-filter"
          aria-label="status-filter"
          options={statusOptions}
          withCheckBox
          withChips
          value={filters['status'].value}
          selectedKeys={filters['status'].value}
          returnType="array"
          selectionMode="multiple"
          className="w-full"
          label={t('filters.statusFilter')}
          onChange={(value) => {
            updateFilter('status', value as any[], 'string');
          }}
          placeholder={t('filters.selectStatus')}
        />
        <Select
          name="student-filter"
          aria-label="student-filter"
          options={studentOptions}
          withCheckBox
          withChips
          userSelect
          value={filters['students'].value}
          selectedKeys={filters['students'].value}
          returnType="array"
          selectionMode="multiple"
          className="w-full"
          label={t('filters.studentFilter')}
          onChange={(value) => {
            updateFilter('students', value as any[], 'string');
          }}
          placeholder={t('filters.selectStudent')}
        />
        {isFiltered ? (
          <Button
            size="sm"
            onClick={handleReset}
            className="h-8 bg-gray-200/70"
            variant="flat"
          >
            <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
            {t('button.reset')}
          </Button>
        ) : null}
      </>
    );
  };

  return <>{renderFilters()}</>;
}
