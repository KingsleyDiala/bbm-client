import React from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInfoSection from './form-personal-info';
import StudentMedia from './form-media';
import TrainingInfoSection from './form-training-info';

const StudentCreateBody = () => {

  return (
    <SimpleBar className="relative h-[calc(100%-160px)] w-full">
      <div className="@container">
        <div className="mb-10 grid gap-7 divide-y divide-dashed divide-gray-200 pt-7 @2xl:gap-9 @2xl:pt-9 @3xl:gap-11 @3xl:pt-11">
          <StudentMedia />
          <PersonalInfoSection className="pt-9" />
          <TrainingInfoSection className="pt-9" />
        </div>
      </div>
    </SimpleBar>
  );
};

export default StudentCreateBody;
