'use client';

import { Controller, useFormContext } from 'react-hook-form';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { TrainingTestType } from '../../../pruefungsplaner/[[...id]]/form-default-values';
import React from 'react';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { TStudent } from 'store/fs-manager/types';
import { useQuery } from 'react-query';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import useInstructorStore from 'store/fs-manager/instructors';
import toast from 'react-hot-toast';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

export default function SelectFields(props: { student?: TStudent }) {
  const { t } = useCommonTranslation();
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();
  const params = useParams();
  const store = useStudentStore();
  const instructorStore = useInstructorStore();

  const selectedInstructorId = watch('instructor');

  const instructorQuery = useQuery(
    [QUERY_KEYS.INSTRUCTORS, selectedInstructorId],
    {
      queryFn: () => instructorApi.getAll(),
      onSuccess: (data) => instructorStore.setInstructor(data.data),
      onError: () => toast.error(t('toast.errors.loadInstructors')),
      enabled: !!selectedInstructorId,
    }
  );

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
  }, [studentId, watch('type') === TrainingTestType.Practical, props.student]);

  const trainingTypeOptions = React.useMemo(() => {
    return Object.values(TrainingTestType).map((type) => ({
      name: type,
      value: type,
    }));
  }, []);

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
              options={trainingTypeOptions}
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

      {watch('type') === TrainingTestType.Practical && instructorOptions && (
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

      {watch('instructor') && watch('type') === TrainingTestType.Practical && (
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
