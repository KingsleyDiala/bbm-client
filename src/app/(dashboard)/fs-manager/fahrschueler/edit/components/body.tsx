'use client';

import React, { useEffect, useState } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInfoSection from './form-personal-info';
import StudentMedia from './form-media';
import TrainingInfoSection from './form-training-info';
import { useQuery, useQueryClient } from 'react-query';
import { externalAPI } from '@/utils/api';
import { InstructorData } from '@/utils/api/fs-manager/instructor-api';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { Empty } from 'rizzui';
import { useParams } from 'next/navigation';
import type { StudentType } from 'store/fs-manager/types';
import useStudentStore from 'store/fs-manager/students';
import useDrivingInstructorStore from 'store/fs-manager/driving-instructors';

const StudentEditBody = () => {
  // Get id from Url
  const param = useParams();
  const [id, setId] = useState<string>('');
  const store = useDrivingInstructorStore();
  const clientQuery = useQueryClient();

  // Get students from store using id
  const student: StudentType | undefined = useStudentStore(
    (state) => state?.students?.find((student) => student.id === id)
  );

  useEffect(() => {
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  const {
    data,
    isLoading,
    error,
  }: { data: any; isLoading: boolean; error: any } = useQuery('formValues', {
    queryFn: async () => {
      const countries = await externalAPI.getCountries();
      const instructors = !store.instructors.length
        ? await InstructorData.getAll()
        : store.instructors;
      return { countries, instructors };
    },
    retry: 3,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: true,
    onSuccess: () => {
      clientQuery.setQueryData('formValues', data);
    },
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
