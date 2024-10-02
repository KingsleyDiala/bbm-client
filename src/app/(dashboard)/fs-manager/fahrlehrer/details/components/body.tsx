import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInformation from '../widgets/personal-information/personal-information';
import Training from '../widgets/training/training';
import ProfileCard from '../widgets/profile-card/profile-card';
import Appointment from '../widgets/appointment/appointment';
import Payments from '../widgets/payments/payments';
import Exams from '../widgets/exams/exams';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';

const InstructorDetailsBody = () => {
  const store = useStudentStore();
  const isLoading = store.isStudentLoading;
  const param = useParams();
  const [id, setId] = React.useState('');

  const instructor = store?.students?.find(
    (instructor) => instructor.id === id
  );

  useEffect(() => {
    // Check that id is not undefined
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  if (isLoading) {
    return (
      <div className="relative flex h-[calc(100%-160px)] w-full items-center justify-center gap-5">
        <LoadingSpinner />
        <h5 className="mt-3 text-center text-sm">Loading...</h5>
      </div>
    );
  }

  return (
    <div className="mb-5 flex h-[calc(100%-140px)] w-full flex-col justify-center gap-5 xl:flex-row">
      <div className="hidden h-fit w-[350px] flex-col items-center gap-5 xl:visible xl:flex">
        <ProfileCard student={instructor} />
        <Payments student={instructor} />
      </div>
      <SimpleBar className="relative h-[calc(100%)] w-[calc(100%)] xl:w-[calc(100%-350px)]">
        <div className="mb-5 mt-5 flex h-fit w-full flex-col items-start gap-5 md:flex-row xl:visible xl:mb-0 xl:hidden">
          <ProfileCard student={instructor} />
          <Payments className="w-full min-w-5" student={instructor} />
        </div>
        <div className="flex h-fit w-full flex-col items-center gap-5 transition-all duration-200 ease-in-out">
          <PersonalInformation student={instructor} />
          <Training />
          <Appointment />
          <Exams />
        </div>
      </SimpleBar>
    </div>
  );
};

export default InstructorDetailsBody;
