'use client';

import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInfoSection from './form-personal-info';
import InstructorMedia from './form-media';
import TrainingInfoSection from './form-training-info';
import { useQuery } from 'react-query';
import { externalAPI } from '@/utils/api';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';

// Stores
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import { TInstructor } from 'store/fs-manager/types';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';

const CreateInstructorBody = (props: { instructor?: TInstructor }) => {
  const { t } = useCommonTranslation();
  const classStore = useClassStore();
  const trainingCourseStore = useTrainingCourseStore();
  const vehicleStore = useVehicleStore();

  // Fetch data
  const { data, isLoading, error, refetch } = useQuery(
    QUERY_KEYS.INSTRUCTOR_FORM_DEPENDENCY_DATA,
    {
      queryFn: async () => {
        const countries = await externalAPI.getCountries();
        const classes = classStore.classes;
        const vehicles = vehicleStore.vehicles;

        return {
          countries,
          classes,
          vehicles,
        };
      },
    }
  );

  // Refetch data when dependencies change
  useEffect(() => {
    refetch();
  }, [classStore.classes, trainingCourseStore.courses, vehicleStore.vehicles]);

  // Error handling
  if (error) {
    toast.error(t('toast.errors.loadFormData'));
  }

  // Loading handling
  if (isLoading) {
    return (
      <div className="relative flex h-[calc(100%-160px)] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <SimpleBar className="relative h-[calc(100%-160px)] w-full">
      <div className="@container">
        <div className="mb-10 grid gap-7 divide-y divide-dashed divide-gray-200 pt-7 @2xl:gap-9 @2xl:pt-9 @3xl:gap-11 @3xl:pt-11">
          <InstructorMedia image={props.instructor?.image} />
          <PersonalInfoSection
            className="pt-9"
            countries={data?.countries?.data}
          />
          <TrainingInfoSection
            vehicles={data?.vehicles}
            classes={data?.classes}
            className="pt-9"
          />
        </div>
      </div>
    </SimpleBar>
  );
};

export default CreateInstructorBody;
