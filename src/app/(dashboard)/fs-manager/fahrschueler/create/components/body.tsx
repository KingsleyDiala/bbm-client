'use client'

import React from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInfoSection from './form-personal-info';
import StudentMedia from './form-media';
import TrainingInfoSection from './form-training-info';
import { useQuery } from 'react-query';
import { externalAPI } from '@/data/api';
import toast from 'react-hot-toast';
import { InstructorData } from '@/data/api/fs-manager/instructor-data';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';

const StudentCreateBody = () => {

  const { data, isLoading, error }: {data: any, isLoading: boolean, error: any} = useQuery('countries', {
    queryFn: async () => {
      const countries = await externalAPI.getCountries();
      const instructors = await InstructorData.getAll();
      return { countries, instructors };
    },
    retry: 3,
    refetchOnWindowFocus: false,
  });

  if (error) {
    toast.error('Error fetching countries');
    console.log('error', error);
  }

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
            isLoading={isLoading}
          />
          <TrainingInfoSection
            instructors={data?.instructors?.data}
            className="pt-9"
            isLoading={isLoading}
          />
        </div>
      </div>
    </SimpleBar>
  );
};

export default StudentCreateBody;
