'use client';

import React, { useEffect, useState } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInfoSection from './form-personal-info';
import StudentMedia from './form-media';
import TrainingInfoSection from './form-training-info';
import { useQuery } from 'react-query';
import { externalAPI } from '@/utils/api';
import toast from 'react-hot-toast';
import { InstructorData } from '@/utils/api/fs-manager/instructor-api';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
// Stores
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';


const CreateStudentBody = () => {
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const paymentMethodStore = usePaymentMethodStore();
  const tuvStore = useTuvStore();
  const trainingCourseStore = useTrainingCourseStore();
  // @ts-ignore
  const [benefactor, setBenefactor] = useState('');

  // Fetch data
  const { data, isLoading, error, refetch } = useQuery(
    'form-data-dependencies',
    {
      queryFn: async () => {
        const countries = await externalAPI.getCountries();
        const instructors = await InstructorData.getAll();
        const branches = branchStore.branches;
        const classes = classStore.classes;
        const paymentMethods = paymentMethodStore.paymentMethods;
        const tuvs = tuvStore.tuvs;
        const courses = trainingCourseStore.courses;
        return {
          countries,
          instructors,
          branches,
          classes,
          paymentMethods,
          tuvs,
          courses,
        };
      },
      retry: 3,
      refetchOnWindowFocus: false,
    }
  );

  // Refetch data when dependencies change
  useEffect(() => {
    refetch();
  }, [
    branchStore.branches,
    classStore.classes,
    paymentMethodStore.paymentMethods,
    tuvStore.tuvs,
    trainingCourseStore.courses,
  ]);

  // Error handling
  if (error) {
    toast.error('Error loading form data dependencies');
    console.log('error', error);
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
          <StudentMedia />
          <PersonalInfoSection
            className="pt-9"
            countries={data?.countries?.data}
          />
          <TrainingInfoSection
            setBenefactor={setBenefactor}
            instructors={data?.instructors?.data}
            courses={data?.courses}
            className="pt-9"
          />
        </div>
      </div>
    </SimpleBar>
  );
};

export default CreateStudentBody;
