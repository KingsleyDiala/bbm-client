import { Controller, useFormContext } from 'react-hook-form';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { TrainingTestType } from '../../../pruefungsplaner/[[...id]]/form-default-values';
import React from 'react';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { TInstructor, TStudent } from 'store/fs-manager/types';
import { useFetchInstructors } from '@/hooks/api/use-fetch-instructors';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

export default function SelectFields() {
  const { fetchInstructors } = useFetchInstructors();

  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();
  const params = useParams();
  const store = useStudentStore();

  const { data: instructor } = fetchInstructors(watch('instructor'));

  const availableVehicles = React.useMemo(() => {
    return instructor
      ? (instructor as TInstructor)?.vehicles?.map((vehicle) => ({
          name: vehicle.name,
          label: vehicle.name,
          value: vehicle.id,
        }))
      : [];
  }, [instructor]);

  const studentId = React.useMemo(() => {
    return params?.id?.[0];
  }, [params]);

  const instructorOptions = React.useMemo(() => {
    const student = store.getStudent(studentId) as TStudent;
    return student?.driving_instructors?.map((instructor) => ({
      name: `${instructor.first_name} ${instructor.last_name}`,
      label: `${instructor.first_name} ${instructor.last_name}`,
      value: instructor.id,
    }));
  }, [studentId, watch('type') === TrainingTestType.Practical]);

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
              label="Prüfungsart *"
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
                  label="Fahrlehrer *"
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
                  label="Fahrzeug *"
                  selectedKeys={value}
                  errorMessage={errors?.instructor?.message as string}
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
