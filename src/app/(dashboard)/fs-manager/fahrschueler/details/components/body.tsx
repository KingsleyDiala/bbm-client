import React from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInformation from '../widgets/personal-information/personal-information';
import Training from '../widgets/training/training';
import ProfileCard from '../widgets/profile-card/profile-card';
import Appointment from '../widgets/appointment/appointment';
import Payments from '../widgets/payments/payments';
import Exams from '../widgets/exams/exams';

const StudentDetailsBody = ({ closeModal }: { closeModal: () => void }) => {
  return (
    <SimpleBar className="h-[calc(100%-160px)] w-full relative">
      <div className="mb-5 flex h-fit w-full justify-center gap-5">
        <div className="flex h-fit  w-[350px] flex-col items-center gap-5">
          <ProfileCard buttonAction={closeModal} />
          <Payments />
        </div>
        <div className="flex w-full h-fit flex-col items-center gap-5">
          <PersonalInformation />
          <Training />
          <Appointment />
          <Exams />
        </div>
      </div>
    </SimpleBar>
  );
};

export default StudentDetailsBody;
