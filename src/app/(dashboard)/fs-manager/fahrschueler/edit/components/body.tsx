'use client'

import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInfoSection from './form-personal-info';
import StudentMedia from './form-media';
import TrainingInfoSection from './form-training-info';
import { useQuery } from 'react-query';
import { externalAPI } from '@/data/api';
import { InstructorData } from '@/data/api/fs-manager/instructor-data';
import { studentsData } from '@/data/api/fs-manager/students-data';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { Empty } from 'rizzui';
import useFsManagerStore from 'store/fs-manager';
import { useParams } from 'next/navigation';
import { StudentType } from 'store/fs-manager/types';

const StudentEditBody = () => {
  // Get id from Url
  const param = useParams();
  const id = param?.id ? param?.id[0] : '';
  // Get students from store using id
  const student: StudentType | undefined = useFsManagerStore((state) =>
    state?.students?.find((student) => student.id === id)
  );

  const {
    data,
    isLoading,
    error,
  }: { data: any; isLoading: boolean; error: any } = useQuery('countries', {
    queryFn: async () => {
      const countries = await externalAPI.getCountries();
      const instructors = await InstructorData.getAll();
      return { countries, instructors };
    },
    retry: 3,
    refetchOnWindowFocus: false,
  });


  if (error) {
    return (
      <div className="relative flex h-[calc(100%-160px)] w-full items-center justify-center gap-5">
        <Empty text={error?.message || 'Something went wrong getting data'} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="relative flex h-[calc(100%-160px)] w-full items-center justify-center gap-5">
        <LoadingSpinner />
        <h5 className="mt-3 text-center text-sm">Loading...</h5>
      </div>
    );
  }

  console.log(student);

  return (
    <SimpleBar className="relative h-[calc(100%-160px)] w-full">
      <div className="@container">
        <div className="mb-10 grid gap-7 divide-y divide-dashed divide-gray-200 pt-7 @2xl:gap-9 @2xl:pt-9 @3xl:gap-11 @3xl:pt-11">
          <StudentMedia />
          <PersonalInfoSection
            student={student}
            className="pt-9"
            countries={data?.countries?.data}
          />
          <TrainingInfoSection
            student={student}
            instructors={data?.instructors?.data}
            className="pt-9"
          />
        </div>
      </div>
    </SimpleBar>
  );
};

export default StudentEditBody;
