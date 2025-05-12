'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DateValue } from '@internationalized/date';
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';
import { registerLocale } from 'react-datepicker';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import DateRangePicker from '@/components/ui/date-range-picker';
import { RangeValue } from '@heroui/react';
import CreateUpdateLessonDrawer from '@/app/(dashboard)/fs-manager/kursplanner/[[...id]]/lesson/create-edit';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import { LessonStatus } from '@/data/api/helper/fahrschule/lesson';

registerLocale('de', de);
registerLocale('en', en);

export const statusOptions = [
  {
    value: LessonStatus.ABGESCHLOSSEN,
    name: LessonStatus.ABGESCHLOSSEN,
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">
          {LessonStatus.ABGESCHLOSSEN}
        </Text>
      </div>
    ),
  },
  {
    value: LessonStatus.GEPLANT,
    name: LessonStatus.GEPLANT,
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">
          {LessonStatus.GEPLANT}
        </Text>
      </div>
    ),
  },
  {
    value: LessonStatus.ABGESAGT,
    name: LessonStatus.ABGESAGT,
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">
          {LessonStatus.ABGESAGT}
        </Text>
      </div>
    ),
  },
  {
    value: LessonStatus.VERSCHOBEN,
    name: LessonStatus.VERSCHOBEN,
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">
          {LessonStatus.VERSCHOBEN}
        </Text>
      </div>
    ),
  },
  {
    value: LessonStatus.ARCHIVIERT,
    name: LessonStatus.ARCHIVIERT,
    label: (
      <div className="flex items-center">
        <Badge color="DEFAULT" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">
          {LessonStatus.ARCHIVIERT}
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
  const courseStore = useTrainingCourseStore();

  const course = courseStore.getCourse(props.course.id) as TTrainingCourse;

  // Set the date value
  const defaultDate: RangeValue<DateValue> = useMemo(() => {
    return {
      start: filters['date'].value[0] as DateValue,
      end: filters['date'].value[1] as DateValue,
    };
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
          <CreateUpdateLessonDrawer course={course} />
          {isFiltered ? (
            <Button
              size="sm"
              onClick={handleReset}
              className="h-8 bg-gray-200/70"
              variant="flat"
            >
              <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" /> Filter
              zurücksetzen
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
          label="Unterrichtsdatum"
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
          label="Statusfilter"
          onChange={(value) => {
            updateFilter('status', value as any[], 'string');
          }}
          placeholder="Status auswählen"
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
          label="Schülerfilter"
          onChange={(value) => {
            updateFilter('students', value as any[], 'string');
          }}
          placeholder="Schüler auswählen"
        />
        {isFiltered ? (
          <Button
            size="sm"
            onClick={handleReset}
            className="h-8 bg-gray-200/70"
            variant="flat"
          >
            <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" /> Zurücksetzen
          </Button>
        ) : null}
      </>
    );
  };

  return <>{renderFilters()}</>;
}
