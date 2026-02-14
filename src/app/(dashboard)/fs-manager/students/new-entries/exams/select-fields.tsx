'use client';

import { Controller, useFormContext } from 'react-hook-form';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { ExamType } from '@/types/student-exam';
import React, { useRef, useEffect } from 'react';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { TStudent, TInstructor } from 'store/fs-manager/types';
import { useQuery } from '@tanstack/react-query';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import useInstructorStore from 'store/fs-manager/instructors';
import { QUERY_KEYS } from '@/config/query-config';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useLocale } from 'next-intl';
import { Language } from '@/lib/i18n-constants';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

export default function SelectFields(props: { student?: TStudent }) {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const locale = useLocale() as Language;
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();
  const params = useParams();
  const store = useStudentStore();
  const instructorStore = useInstructorStore();

  const selectedInstructorId = watch('instructor');

  // Use refs to prevent duplicate toasts and track processed data
  const hasShownErrorRef = useRef(false);
  const hasProcessedDataRef = useRef<string | null>(null);

  const instructorQuery = useQuery({
    queryKey: [QUERY_KEYS.INSTRUCTORS, selectedInstructorId],
    queryFn: () => instructorApi.getAll(),
    enabled: !!selectedInstructorId,
  });

  // Handle success with useEffect (TanStack Query v5 pattern)
  useEffect(() => {
    const data = instructorQuery.data;
    if (data && hasProcessedDataRef.current !== JSON.stringify(data.data)) {
      hasProcessedDataRef.current = JSON.stringify(data.data);
      instructorStore.setInstructor(data.data as TInstructor[]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instructorQuery.data]);

  // Handle error with useEffect (TanStack Query v5 pattern)
  useEffect(() => {
    if (instructorQuery.error && !hasShownErrorRef.current) {
      hasShownErrorRef.current = true;
      showError(t('toast.errors.loadInstructors'), { title: t('error') });
    }
    if (!instructorQuery.error) {
      hasShownErrorRef.current = false;
    }
  }, [instructorQuery.error, t, showError]);

  const availableVehicles = React.useMemo(() => {
    const instructor = instructorStore.getInstructor(selectedInstructorId);
    return instructor
      ? instructor?.vehicles?.map((vehicle) => ({
          name: vehicle.name,
          label: vehicle.name,
          value: vehicle.id,
        }))
      : [];
  }, [instructorStore.instructors, selectedInstructorId]);

  const studentId = React.useMemo(() => {
    return params?.id?.[0];
  }, [params]);

  const instructorOptions = React.useMemo(() => {
    const student = props.student
      ? props.student
      : (store.getStudent(studentId) as TStudent);
    return student?.driving_instructors?.map((instructor) => ({
      name: `${instructor.first_name} ${instructor.last_name}`,
      label: `${instructor.first_name} ${instructor.last_name}`,
      value: instructor.id,
    }));
  }, [studentId, watch('type') === ExamType.PRACTICAL, props.student]);

  // Exam type options with API values and localized display names
  const examTypeOptions = React.useMemo(() => {
    return [
      {
        name: locale === 'de' ? 'Theorie' : 'Theory',
        label: locale === 'de' ? 'Theorie' : 'Theory',
        value: ExamType.THEORY,
      },
      {
        name: locale === 'de' ? 'Praxis' : 'Practical',
        label: locale === 'de' ? 'Praxis' : 'Practical',
        value: ExamType.PRACTICAL,
      },
    ];
  }, [locale]);

  // Get student's enrolled classes for the dropdown
  const classOptions = React.useMemo(() => {
    const currentStudent = props.student
      ? props.student
      : (store.getStudent(studentId) as TStudent);
    return (
      currentStudent?.classes?.map((cls) => ({
        name: cls.name,
        label: cls.name,
        value: cls.id,
      })) ?? []
    );
  }, [studentId, props.student, store]);

  return (
    <div className="flex !w-full flex-col items-start justify-center gap-5">
      <Controller
        name="type"
        control={control}
        render={({ field: { onChange, value } }) => {
          return (
            <SelectDropdown
              returnType="string"
              name="type"
              options={examTypeOptions}
              value={value}
              onChange={onChange}
              label={`${t('forms.labels.examType')} *`}
              selectedKeys={value}
              errorMessage={errors?.type?.message as string}
              className="w-full"
            />
          );
        }}
      />

      {/* License Class */}
      <Controller
        name="class_id"
        control={control}
        render={({ field: { onChange, value } }) => {
          return (
            <SelectDropdown
              returnType="string"
              name="class_id"
              options={classOptions}
              value={value}
              onChange={onChange}
              label={`${t('forms.labels.class')} *`}
              selectedKeys={value}
              errorMessage={errors?.class_id?.message as string}
              className="w-full"
            />
          );
        }}
      />

      {watch('type') === ExamType.PRACTICAL && instructorOptions && (
        <>
          {/* Instructor */}
          <Controller
            name="instructor"
            control={control}
            render={({ field: { onChange, value } }) => {
              return (
                <SelectDropdown
                  returnType="string"
                  name="instructor"
                  options={instructorOptions ?? []}
                  value={value}
                  onChange={onChange}
                  isLoading={instructorQuery.isLoading}
                  label={`${t('forms.labels.instructor')} *`}
                  selectedKeys={value}
                  errorMessage={errors?.instructor?.message as string}
                  className="w-full"
                />
              );
            }}
          />
        </>
      )}

      {watch('instructor') && watch('type') === ExamType.PRACTICAL && (
        <>
          {/* Vehicle */}
          <Controller
            name="vehicle"
            control={control}
            render={({ field: { onChange, value } }) => {
              return (
                <SelectDropdown
                  returnType="string"
                  name="vehicle"
                  options={availableVehicles}
                  value={value}
                  onChange={onChange}
                  label={`${t('forms.labels.vehicle')} *`}
                  selectedKeys={value}
                  errorMessage={errors?.vehicle?.message as string}
                  className="w-full"
                />
              );
            }}
          />
        </>
      )}
    </div>
  );
}
