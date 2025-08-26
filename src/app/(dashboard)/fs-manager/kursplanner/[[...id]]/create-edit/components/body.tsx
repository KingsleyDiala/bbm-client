'use client';

import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import { Input } from '@/components/ui/input';
import {
  Controller,
  UseFormClearErrors,
  UseFormGetValues,
  UseFormSetError,
  UseFormWatch,
} from 'react-hook-form';
import { DatePicker } from '@/components/ui/datepicker';
import { Checkbox } from '@/components/ui/checkbox';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import FetchingError from '@/components/errors/content-fetching';
import SelectLoader from '@/components/loader/select-loader';
import { useCommonTranslation } from '@/hooks/use-translation';
import dynamic from 'next/dynamic';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

const TextEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader />,
});

// Internationalization
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';
import { registerLocale } from 'react-datepicker';
import { addCourseInput } from '@/utils/validators/kursplanner-schema';
import { useQuery } from 'react-query';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import toast from 'react-hot-toast';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import { getSelectOptions } from '@/utils/format-select-options';
import QuantityInput from '@/components/ui/quantity-input';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import useClassStore from 'store/fs-manager/class-store';
import Select from '@/components/ui/select-dropdown';
import useStudentStore from 'store/fs-manager/students';
import studentApi from '@/data/api/fs-manager/students-api';
import QuillLoader from '@/components/loader/quill-loader';
import { QUERY_KEYS } from '@/config/query-config';

registerLocale('de', de);
registerLocale('en', en);

interface BodyProps {
  register: any;
  control: any;
  errors: any;
  watch: UseFormWatch<{
    classes: string[];
    students?: string[];
    name: string;
    start_date: string | Date;
    end_date: string | Date;
    max_participants?: number;
    description?: string | undefined;
    overbooking?: boolean | undefined;
    bookable_online?: boolean | undefined;
    branch_id: string;
  }>;
  getValues: UseFormGetValues<{
    name: string;
    branch_id: string;
    start_date: string | Date;
    end_date: string | Date;
    classes: string[];
    description?: string | undefined;
    max_participants?: number | undefined;
    overbooking?: boolean | undefined;
    bookable_online?: boolean | undefined;
    students?: string[];
  }>;
  setError: UseFormSetError<addCourseInput>;
  clearErrors: UseFormClearErrors<addCourseInput>;
}

const Body: React.FC<BodyProps> = ({
  register,
  control,
  errors,
  setError,
  clearErrors,
  watch,
  getValues,
}) => {
  const { t } = useCommonTranslation();
  // Implement your component logic here
  const [startDate, setStartDate] = React.useState<Date>();
  const [endDate, setEndDate] = React.useState<Date>();

  // Instantiate store
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const studentsStore = useStudentStore();

  const selectedClasses: string[] = getValues('classes');

  const apiRequest = useQuery(
    [QUERY_KEYS.BRANCHES, QUERY_KEYS.CLASSES, QUERY_KEYS.CLASSES],
    {
      queryFn: async () => {
        return {
          branches: (await branchApi.getAll()).data,
          classes: (await classApi.getAll()).data,
          students: (await studentApi.getAll()).data,
        };
      },
      enabled:
        !studentsStore.students.length ||
        !branchStore.branches.length ||
        !classStore.classes.length,
      onSuccess: (data) => {
        branchStore.setBranches(data.branches);
        classStore.setClasses(data.classes);
        studentsStore.setStudents(data.students);
      },
      onError: () => {
        toast.error(
          'Fehler beim Laden von Ausbildungsklassen & Filialen! Versuche es noch einmal.'
        );
      },
    }
  );

  useEffect(() => {
    if (endDate && startDate && startDate > endDate) {
      setError(
        'end_date',
        {
          message: 'Enddatum muss nach dem Startdatum liegen',
          type: 'validate',
        },
        { shouldFocus: true }
      );
    } else {
      clearErrors('end_date');
    }
  }, [endDate]);

  const studentOptions = React.useMemo(() => {
    if (selectedClasses && selectedClasses.length) {
      const filteredStudents = studentsStore.students.filter((student) =>
        student.classes.some((x) => selectedClasses.includes(x.id))
      );
      return filteredStudents.map((student) => ({
        name: `${student.first_name} ${student.last_name}`,
        id: student.id,
        value: student.id,
        email: student.email,
        url: student.image?.url as string,
        key: student.id,
      }));
    } else {
      return studentsStore.students
        ? studentsStore.students.map((student) => ({
            name: `${student.first_name} ${student.last_name}`,
            id: student.id,
            value: student.id,
            email: student.email,
            url: student.image?.url as string,
            key: student.id,
          }))
        : [];
    }
  }, [studentsStore.students, selectedClasses]);

  const classOptions = React.useMemo(() => {
    return getSelectOptions(
      classStore.classes.filter((x) => x.is_active),
      'name',
      'id',
      'category'
    );
  }, [classStore.classes]);

  const branchOptions = React.useMemo(() => {
    return getSelectOptions(
      branchStore.branches.filter((x) => x.is_active),
      'name',
      'id'
    );
  }, [branchStore.branches]);

  // Render loading spinner if data is still loading
  if (apiRequest.isLoading) {
    return (
      <div className="relative flex h-[500px] w-full items-center justify-center pb-8 pt-7">
        <LoadingSpinner label={t('loadingStates.loadingData')} />
      </div>
    );
  }

  // Render error message if data fetching fails
  if (apiRequest.isError) {
    return (
      <div className=" flex h-[500px] w-full items-center justify-center">
        <FetchingError />
      </div>
    );
  }

  return (
    <SimpleBar className="relative h-[600px] w-full pb-8 pt-7">
      <div className="grid grid-cols-2 gap-6 text-gray-700">
        <Input
          maxLength={50}
          autoComplete="off"
          type="text"
          label="Bezeichnung *"
          labelClassName="text-sm font-medium text-gray-900"
          placeholder="Kursbezeichnung"
          {...register('name')}
          error={errors?.name?.message}
          className="col-span-full"
        />
        {
          <Controller
            control={control}
            name="branch_id"
            render={({ field: { onChange, value, onBlur } }) => (
              <SelectDropdown
                name="branch_id"
                label="Filiale *"
                placeholder="Filiale auswählen"
                returnType="string"
                options={branchOptions}
                selectedKeys={value}
                isLoading={apiRequest.isLoading || apiRequest.isFetching}
                value={value}
                onBlur={onBlur}
                onChange={onChange}
                errorMessage={errors?.branch_id?.message}
                withSection
              />
            )}
          />
        }

        {
          <Controller
            control={control}
            name="classes"
            render={({ field: { onChange, value, onBlur } }) => (
              <SelectDropdown
                name="classes"
                label="Klassen *"
                placeholder="Klassen auswählen"
                options={classOptions}
                selectedKeys={value}
                isLoading={apiRequest.isLoading || apiRequest.isFetching}
                withCheckBox
                withChips
                value={value}
                onBlur={onBlur}
                onChange={onChange}
                errorMessage={errors?.classes?.message}
                selectionMode="multiple"
                withSection
              />
            )}
          />
        }

        <Controller
          name="start_date"
          control={control}
          render={({ field: { onBlur, value, onChange } }) => (
            <DatePicker
              autoComplete="off"
              name="start_date"
              selected={value}
              onChange={(date: Date) => {
                setStartDate(date);
                onChange(date);
              }}
              onBlur={onBlur}
              dateFormat="d MMMM yyyy"
              placeholderText="Datum und Uhrzeit wählen"
              inputProps={{
                label: 'Startdatum *',
                error: errors?.start_date?.message,
              }}
              locale={'de'}
              maxDate={endDate}
              error={errors?.start_date?.message}
              value={value}
            />
          )}
        />
        <Controller
          name="end_date"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <DatePicker
              autoComplete="off"
              locale={'de'}
              onBlur={onBlur}
              name="end_date"
              selected={value}
              onChange={(date: Date) => {
                setEndDate(date);
                onChange(date);
              }}
              disabled={!watch('start_date')}
              dateFormat="d MMMM yyyy"
              placeholderText="Datum und Uhrzeit wählen"
              inputProps={{
                label: 'Enddatum *',
                error: errors?.end_date?.message,
              }}
              minDate={startDate}
              value={value}
            />
          )}
        />
        <Controller
          name="max_participants"
          control={control}
          render={({ field: { value, onBlur, onChange } }) => {
            return (
              <QuantityInput
                defaultValue={value}
                onBlur={onBlur}
                onChange={onChange}
                name="max_participants"
                label="Max Teilnehmer *"
                error={errors?.max_participants?.message}
              />
            );
          }}
        />

        <Controller
          name="students"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => {
            return (
              <Select
                name="students"
                description="Hinweis: Die ausgewählten Teilnehmer werden benachrichtigt."
                placeholder="Teilnehmer auswählen"
                emptyMessage="Kein geeigneter Schüler gefunden."
                onChange={onChange}
                defaultSelectedKeys={value}
                options={studentOptions}
                userSelect
                withCheckBox
                selectionMode="multiple"
                withChips
                value={value}
                isLoading={apiRequest.isLoading || apiRequest.isFetching}
                onBlur={onBlur}
                label="Teilnehmer (optional)"
                errorMessage={errors.students?.message}
              />
            );
          }}
        />

        <Controller
          name="description"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => {
            return (
              <TextEditor
                label="Notiz (optional)"
                onChange={onChange}
                value={value}
                onBlur={onBlur}
                error={errors?.description?.message}
                className="col-span-full [&_.ql-editor]:min-h-[100px]"
                labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
              />
            );
          }}
        />

        <Controller
          name="overbooking"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <Checkbox
              name="overbooking"
              value={value}
              checked={value}
              onChange={onChange}
              label="Überbuchung zulassen"
              onBlur={onBlur}
            />
          )}
        />

        <Controller
          name="bookable_online"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <Checkbox
              name="bookable_online"
              value={value}
              checked={value}
              onChange={onChange}
              label="Buchbar bei der Online-Anmeldung"
              onBlur={onBlur}
            />
          )}
        />
      </div>
    </SimpleBar>
  );
};

export default Body;
