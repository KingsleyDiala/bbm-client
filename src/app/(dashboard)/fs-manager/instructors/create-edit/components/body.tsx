'use client';

import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInfoSection from './form-personal-info';
import InstructorMedia from './form-media';
import TrainingInfoSection from './form-training-info';
import { useQuery } from '@tanstack/react-query';
import { externalAPI } from '@/utils/api';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';

// Stores
import useClassStore from 'store/fs-manager/master-data/class-store';
import useTrainingCourseStore from 'store/fs-manager/course-planner';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import { TInstructor } from 'store/fs-manager/types';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const CreateInstructorBody = (props: { instructor?: TInstructor }) => {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const classStore = useClassStore();
  const trainingCourseStore = useTrainingCourseStore();
  const vehicleStore = useVehicleStore();
  const branchStore = useBranchStore();

  // Fetch data
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [QUERY_KEYS.INSTRUCTOR_FORM_DEPENDENCY_DATA],
    queryFn: async () => {
      const countries = await externalAPI.getCountries();
      const classes = classStore.classes;
      const vehicles = vehicleStore.vehicles;

      return {
        countries,
        classes,
        vehicles,
        branches: branchStore.branches,
      };
    },
  });

  // Refetch data when dependencies change
  useEffect(() => {
    refetch();
  }, [classStore.classes, trainingCourseStore.courses, vehicleStore.vehicles]);

  // Error handling
  if (error) {
    showError(t('toast.errors.loadFormData'), { title: t('error') });
  }

  // Loading handling
  if (isLoading) {
    return (
      <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <SimpleBar className="relative min-h-0 w-full flex-1">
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
            branches={data?.branches}
            className="pt-9"
            instructorId={props.instructor?.id}
          />
        </div>
      </div>
    </SimpleBar>
  );
};

export default CreateInstructorBody;
