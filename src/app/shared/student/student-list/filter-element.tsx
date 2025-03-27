'use client';

import React, { useEffect, useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import PriceField from '@/components/controlled-table/price-field';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { AxiosResponse } from 'axios';
import useClassStore from 'store/fs-manager/class-store';
import { IFilterCriteria } from '@/hooks/use-table';
import useBenefactorStore from 'store/fs-manager/benefactors';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import BenefactorField from '@/components/controlled-table/benefactor-field';
import { SelectOption } from '@/components/ui/select';
import Select from '@/components/ui/select-dropdown';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import useInstructorStore from 'store/fs-manager/instructors';
import { TInstructor } from 'store/fs-manager/types';
import usePriceListStore, {
  TPriceList,
} from 'store/fs-manager/finsuite/price-list-store';
import priceListApi from '@/data/api/fs-manager/finSuite/price-list-api';
import trainingCourseApi from '@/data/api/fs-manager/stammdaten/training-course-api';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import DateRangePicker from '@/components/ui/date-range-picker';
import { DateValue, RangeValue } from '@heroui/react';

type TStatusOptions = {
  value: string;
  name: string;
  label: React.ReactNode;
}[];
const statusOptions: TStatusOptions = [
  {
    value: 'Aktiv',
    name: 'Aktiv',
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Aktiv</Text>
      </div>
    ),
  },
  {
    value: 'Entwurf',
    name: 'Entwurf',
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">Entwurf</Text>
      </div>
    ),
  },
  {
    value: 'Inaktiv',
    name: 'Inaktiv',
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-red-dark">Inaktiv</Text>
      </div>
    ),
  },
  {
    value: 'Archiviert',
    name: 'Archiviert',
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">Archiviert</Text>
      </div>
    ),
  },
];

interface FilterElementProps {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    type: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  showArchive?: boolean;
  onShowArchive?: () => void;
  onHideArchive?: () => void;
  onBlendInArchive?: () => void;
  onBlendOutArchive?: () => void;
  isArchived?: string;
}

// FilterElement utility data types
type TData = {
  branches: AxiosResponse<TBranch[], any>;
  classes: AxiosResponse<TClass[], any>;
  benefactors: AxiosResponse<TBenefactor[], any>;
  instructors: AxiosResponse<TInstructor[], any>;
  priceLists: AxiosResponse<TPriceList[], any>;
  courses: AxiosResponse<TTrainingCourse[], any>;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  // const isSmallScreen = useMedia('max-width: 1440px', false);
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const benefactorStore = useBenefactorStore();
  const instructorStore = useInstructorStore();
  const priceListStore = usePriceListStore();
  const courseStore = useTrainingCourseStore();

  // Runs when the api call is successful
  const onSuccessfulApiCall = (data: TData) => {
    branchStore.setBranches(data.branches.data ?? []);
    classStore.setClasses(data.classes.data ?? []);
    benefactorStore.setBenefactors(data.benefactors.data ?? []);
    instructorStore.setInstructor(data.instructors.data ?? []);
    priceListStore.setPriceLists(data.priceLists.data);
    courseStore.setCourses(data.courses.data);
  };

  // Runs when the api call fails
  const onErrorApiCall = () => {
    toast.error('Fehler beim Laden der Daten');
  };

  // Use Query to await al api branches and classes
  const { refetch } = useQuery(
    'filter-data',
    async () => {
      const branches = await branchApi.getAll();
      const classes = await classApi.getAll();
      const benefactors = await benefactorApi.getAll();
      const instructors = await instructorApi.getAll();
      const priceLists = await priceListApi.getAll();
      const courses = await trainingCourseApi.getAll();
      return {
        branches,
        classes,
        benefactors,
        instructors,
        priceLists,
        courses,
      };
    },
    {
      refetchOnWindowFocus: true,
      onError: onErrorApiCall,
      onSuccess: onSuccessfulApiCall,
      retry: 2,
      enabled: false,
    }
  );

  // Get the branches from the branch store and map them to the branch options
  const branchOptions = branchStore.branches.map((branch) => ({
    value: branch.id,
    name: branch.name,
    label: branch.name,
  }));

  // Get the classes from the class store and map them to the class options
  const classOptions: SelectOption[] = classStore.classes.map((item) => ({
    value: item.id,
    name: item.name,
    label: item.name,
  }));

  // Get the benefactors from the store and map to options
  const benefactorOptions = benefactorStore.benefactors.map((benefactor) => ({
    value: benefactor.id,
    name: benefactor.name,
    label: benefactor.name,
  }));

  // Get the benefactors from the store and map to  options
  const instructorOptions = instructorStore.instructors.map((instructor) => ({
    value: instructor.id,
    name: `${instructor.first_name} ${instructor.last_name}`,
    label: `${instructor.first_name} ${instructor.last_name}`,
  }));

  // Get the price lists from the store and map to options
  const priceListOptions = priceListStore.priceLists.map((priceList) => ({
    value: priceList.id.toString(),
    name: priceList.name,
    label: priceList.name,
  }));

  // Get the courses from the store and map to  options
  const courseOptions = courseStore.courses.map((course) => ({
    value: course.id.toString(),
    name: course.name,
    label: course.name,
  }));

  useEffect(() => {
    if (
      !branchStore.branches.length ||
      !classStore.classes.length ||
      !instructorStore.instructors
    ) {
      refetch();
    }
  }, []);

  // Set the date value
  const defaultDate: RangeValue<DateValue> = useMemo(() => {
    return {
      start: filters['registration_date']?.value[0] as DateValue,
      end: filters['registration_date']?.value[1] as DateValue,
    };
  }, [filters]);

  return (
    <>
      {/* PRICE  */}
      <PriceField
        value={filters['balance']}
        onChange={(data) => updateFilter('balance', data, 'range')}
      />
      {/* REGISTRATION DATE */}
      <DateRangePicker
        aria-label="Anmeldedatum"
        onChange={(date) => {
          updateFilter('registration_date', [date?.start, date?.end], 'date');
        }}
        value={defaultDate}
        visibleMonths={2}
        className=" min-w-[250px]"
        {...(isMediumScreen && {
          label: 'Anmeldedatum',
          className: 'w-full',
        })}
      />
      {/* Driving Instructor */}
      <Select
        placeholder="Fahrlehrer auswählen"
        withCheckBox
        withChips
        aria-label="Instructor"
        name="instructor-filter"
        selectionMode="multiple"
        value={filters['instructor']?.value}
        selectedKeys={filters['instructor']?.value}
        disabled={!instructorStore.instructors.length}
        options={instructorOptions}
        onChange={(e) => updateFilter('instructor', e as any[], 'array')}
        {...(isMediumScreen && {
          label: 'Fahrlehrer',
          labelClassName: 'font-medium text-gray-700',
        })}
        className="min-w-[250px]"
      />
      {/* BRANCH */}
      <Select
        placeholder="Filiale auswählen"
        withCheckBox
        withChips
        aria-label="Filiale"
        name="branch-filter"
        selectionMode="multiple"
        value={filters['branch']?.value}
        selectedKeys={filters['branch']?.value}
        disabled={!branchStore.branches.length}
        options={branchOptions}
        onChange={(e) => updateFilter('branch', e as any[], 'array')}
        {...(isMediumScreen && {
          label: 'Filiale',
          labelClassName: 'font-medium text-gray-700',
        })}
        className="min-w-[320px]"
      />
      {/* CLASS FILTER */}
      <Select
        withCheckBox
        withChips
        name="classes"
        placeholder="Klasse auswählen"
        aria-label="class-select-filter"
        options={classOptions}
        disabled={!classOptions.length}
        selectionMode="multiple"
        value={filters['class']?.value}
        selectedKeys={filters['class']?.value}
        onChange={(e) => updateFilter('class', e as any[], 'array')}
        {...(isMediumScreen && {
          label: 'Klasse',
          labelClassName: 'font-medium text-gray-700',
        })}
        className="min-w-[200px]"
      />

      {/* FILTER DATA BY STATUS */}
      <Select
        withCheckBox
        withChips
        name="status"
        aria-label={'Status'}
        options={statusOptions}
        selectedKeys={filters['status']?.value}
        value={filters['status']?.value}
        onChange={(e) => {
          updateFilter('status', e as string[], 'array');
        }}
        selectionMode="multiple"
        {...(isMediumScreen && {
          label: 'Status',
          labelClassName: 'font-medium text-gray-700',
        })}
        placeholder="Status auswählen"
        className="min-w-[200px]"
      />

      {/* PRICE LIST FILTER */}
      <Select
        withCheckBox
        withChips
        name="price-list"
        placeholder="Preisliste auswählen"
        aria-label="price-list-select-filter"
        options={priceListOptions}
        disabled={!priceListOptions.length}
        selectionMode="multiple"
        returnType="array"
        value={filters['priceList']?.value}
        selectedKeys={filters['priceList']?.value}
        onChange={(e) => updateFilter('priceList', e as any[], 'array')}
        {...(isMediumScreen && {
          label: 'Preisliste',
          labelClassName: 'font-medium text-gray-700',
        })}
        className="min-w-[200px]"
      />

      {/* BENEFACTOR FILTER */}
      <BenefactorField
        withCheckBox
        withChips
        returnType="array"
        aria-label="Benefactor-filter"
        name="benefactor-filter"
        selectionMode="multiple"
        value={filters['benefactors']?.value}
        disabled={!benefactorStore.benefactors.length}
        options={benefactorOptions}
        selectedKeys={filters['benefactors']?.value}
        onChange={(e) =>
          updateFilter('benefactor', e as string | any[], 'array')
        }
        {...(isMediumScreen && {
          label: 'Kostenträger',
          labelClassName: 'font-medium text-gray-700',
        })}
        className="min-w-[330px]"
      />

      {/* COURSES FILTER */}
      <Select
        withCheckBox
        withChips
        name="Course filter"
        placeholder="Kurs auswählen"
        aria-label="course-select-filter"
        options={courseOptions}
        disabled={!courseOptions.length}
        selectionMode="multiple"
        returnType="array"
        value={filters['course']?.value}
        selectedKeys={filters['course']?.value}
        onChange={(e) => updateFilter('course', e as any[], 'array')}
        {...(isMediumScreen && {
          label: 'Kurse',
          labelClassName: 'font-medium text-gray-700',
        })}
        className="min-w-[330px]"
      />

      {/* RESET BUTTON */}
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
}
