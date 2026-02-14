'use client';

import React, { useEffect, useRef } from 'react';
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
import CheckboxComponent from '@/components/ui/checkbox-component';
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

const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

const TextEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader />,
});

// Internationalization
import { de, enUS } from 'date-fns/locale';
import { registerLocale } from 'react-datepicker';
import { addCourseInput } from '@/utils/validators/kursplanner-schema';
import { useQuery } from '@tanstack/react-query';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { getSelectOptions } from '@/utils/format-select-options';
import QuantityInput from '@/components/ui/quantity-input';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import useClassStore from 'store/fs-manager/class-store';
import useStudentStore from 'store/fs-manager/students';
import studentApi from '@/data/api/fs-manager/students-api';
import QuillLoader from '@/components/loader/quill-loader';
import { QUERY_KEYS } from '@/config/query-config';

registerLocale('de', de);
registerLocale('en', enUS);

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
  const { showError } = useFeedbackModal();
  // Implement your component logic here
  const [startDate, setStartDate] = React.useState<Date>();
  const [endDate, setEndDate] = React.useState<Date>();

  // Instantiate store
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const studentsStore = useStudentStore();

  const selectedClasses: string[] = getValues('classes');

  // Use refs to track processed data and errors
  const hasShownErrorRef = useRef(false);
  const hasProcessedDataRef = useRef(false);

  const apiRequest = useQuery({
    queryKey: [QUERY_KEYS.BRANCHES, QUERY_KEYS.CLASSES, QUERY_KEYS.STUDENTS],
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
  });

  // Handle success with useEffect (TanStack Query v5 pattern)
  useEffect(() => {
    const data = apiRequest.data;
    if (data && !hasProcessedDataRef.current) {
      hasProcessedDataRef.current = true;
      branchStore.setBranches(data.branches);
      classStore.setClasses(data.classes);
      studentsStore.setStudents(data.students);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiRequest.data]);

  // Handle error with useEffect (TanStack Query v5 pattern)
  useEffect(() => {
    if (apiRequest.error && !hasShownErrorRef.current) {
      hasShownErrorRef.current = true;
      showError(t('courses.form.loadingError'), { title: t('error') });
    }
    if (!apiRequest.error) {
      hasShownErrorRef.current = false;
    }
  }, [apiRequest.error, t, showError]);

  useEffect(() => {
    if (endDate && startDate && startDate > endDate) {
      setError(
        'end_date',
        {
          message: t('courses.form.endDateMustBeAfterStart'),
          type: 'validate',
        },
        { shouldFocus: true }
      );
    } else {
      clearErrors('end_date');
    }
  }, [endDate, startDate, t]);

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
        avatar: student.image?.url as string,
        key: student.id,
      }));
    } else {
      return studentsStore.students
        ? studentsStore.students.map((student) => ({
            name: `${student.first_name} ${student.last_name}`,
            id: student.id,
            value: student.id,
            email: student.email,
            avatar: student.image?.url as string,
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
      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="flex h-full w-full items-center justify-center pb-8 pt-7">
          <LoadingSpinner label={t('loadingStates.loadingData')} />
        </div>
      </div>
    );
  }

  // Render error message if data fetching fails
  if (apiRequest.isError) {
    return (
      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="flex h-full w-full items-center justify-center">
          <FetchingError />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-hidden">
      <SimpleBar className="h-full w-full pb-8 pt-7">
        <div className="grid grid-cols-2 gap-6 text-gray-700">
          <Input
            maxLength={50}
            color="primary"
            autoComplete="off"
            type="text"
            label={t('courses.form.nameRequired')}
            labelClassName="text-sm font-medium text-gray-900"
            placeholder={t('courses.form.namePlaceholder')}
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
                  label={t('courses.form.branchRequired')}
                  placeholder={t('courses.form.branchPlaceholder')}
                  returnType="string"
                  options={branchOptions}
                  selectedKeys={value}
                  isLoading={apiRequest.isLoading}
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
                <MultiSelect
                  label={t('courses.form.classesRequired')}
                  placeholder={t('courses.form.classesPlaceholder')}
                  options={classOptions}
                  value={value || []}
                  isLoading={apiRequest.isLoading}
                  multiple
                  withCheckbox
                  withChips
                  searchable
                  onBlur={onBlur}
                  onChange={onChange}
                  error={errors?.classes?.message}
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
                placeholderText={t('courses.form.datePlaceholder')}
                inputProps={{
                  label: t('courses.form.startDateRequired'),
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
                placeholderText={t('courses.form.datePlaceholder')}
                inputProps={{
                  label: t('courses.form.endDateRequired'),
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
                  label={t('courses.form.maxParticipantsRequired')}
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
                <MultiSelect
                  label={t('courses.form.participantsOptional')}
                  placeholder={t('courses.form.participantsPlaceholder')}
                  helperText={t('courses.form.participantsHelperText')}
                  emptyMessage={t('courses.form.noStudentFound')}
                  options={studentOptions}
                  value={value || []}
                  onChange={onChange}
                  onBlur={onBlur}
                  multiple
                  searchable
                  withCheckbox
                  withChips
                  isLoading={apiRequest.isLoading}
                  error={errors.students?.message}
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
                  label={t('courses.form.noteOptional')}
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
            render={({ field: { value, onChange } }) => (
              <CheckboxComponent
                value={value}
                className="ml-2"
                checked={value}
                onChange={onChange}
                label={t('courses.form.allowOverbooking')}
                visibleLabel={t('courses.form.allowOverbooking')}
              />
            )}
          />

          <Controller
            name="bookable_online"
            control={control}
            render={({ field: { value, onChange } }) => (
              <CheckboxComponent
                value={value}
                checked={value}
                onChange={onChange}
                label={t('courses.form.bookableOnlineRegistration')}
                visibleLabel={t('courses.form.bookableOnlineRegistration')}
              />
            )}
          />
        </div>
      </SimpleBar>
    </div>
  );
};

export default Body;
