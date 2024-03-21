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

const StudentDetailsBody = ({ closeModal }: { closeModal: () => void }) => {
  const store = useStudentStore();
  const isLoading = store.isStudentLoading;
  const param = useParams();
  const [id, setId] = React.useState('');

  const student = store?.students?.find((student) => student.id === id);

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
    <SimpleBar className="relative h-[calc(100%-160px)] w-full">
      <div className="mb-5 flex h-fit w-full justify-center gap-5">
        <div className="flex h-fit  w-[350px] flex-col items-center gap-5">
          <ProfileCard buttonAction={closeModal} student={student} />
          <Payments student={student} />
        </div>
        <div className="flex h-fit w-full flex-col items-center gap-5">
          <PersonalInformation student={student} />
          <Training />
          <Appointment />
          <Exams />
        </div>
      </div>
    </SimpleBar>
  );
};

export default StudentDetailsBody;
