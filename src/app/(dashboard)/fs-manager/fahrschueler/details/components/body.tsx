import React from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInformation from '../widgets/personal-information';
import Training from '../widgets/training';
import ProfileCard from '../widgets/profile-card';


const StudentDetailsBody = ({ closeModal }: {closeModal: () => void}) => {
  return (
    <SimpleBar className="h-[calc(100%-160px)]">
      <div className="flex h-fit w-full justify-center gap-5 mb-5">
        <ProfileCard buttonAction={closeModal} />
        <div className="h-fit w-full flex flex-col items-center gap-5">
          <PersonalInformation />
          <Training />
        </div>
      </div>
    </SimpleBar>
  );
}

export default StudentDetailsBody