import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInformation from '../widgets/personal-information/personal-information';
import ProfileCard from '../widgets/profile-card/profile-card';
import Appointment from '../widgets/appointment/appointment';
import Vehicles from '../widgets/vehicles/vehicles';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useParams } from 'next/navigation';
import useInstructorStore from 'store/fs-manager/instructors';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import Availability from '../widgets/availability/availability';
import Students from '../widgets/students/student';
import { TInstructor } from 'store/fs-manager/types';

const InstructorDetailsBody = (props: {
  instructor?: TInstructor;
  isLoading?: boolean;
  onRefresh?: () => void;
}) => {
  const store = useInstructorStore();
  const param = useParams();
  const [id, setId] = React.useState('');

  const instructor = props.instructor
    ? props.instructor
    : store?.instructors?.find((instructor) => instructor.id === id);

  useEffect(() => {
    // Check that id is not undefined
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  if (props.isLoading) {
    return (
      <div className="relative flex h-[calc(100%-160px)] w-full items-center justify-center gap-5">
        <LoadingSpinner />
        <h5 className="mt-3 text-center text-sm">Laden...</h5>
      </div>
    );
  }

  return (
    <div className="mb-5 flex h-[calc(100%-140px)] w-full flex-col justify-center gap-5 xl:flex-row">
      <SimpleBar>
        <div className="hidden h-fit w-[350px] flex-col items-center gap-5 xl:visible xl:flex">
          <ProfileCard instructor={instructor} />
          <Availability availability={instructor?.availability ?? []} />
        </div>
      </SimpleBar>
      <SimpleBar className="relative h-[calc(100%)] w-[calc(100%)] xl:w-[calc(100%-350px)]">
        <div className="mb-5 mt-5 flex h-fit w-full flex-col items-start gap-5 md:flex-row xl:visible xl:mb-0 xl:hidden">
          <ProfileCard instructor={instructor} />
          <Availability availability={instructor?.availability ?? []} />
        </div>
        <div className="flex h-fit w-full flex-col items-center gap-5 transition-all duration-200 ease-in-out">
          <PersonalInformation instructor={instructor} />
          <Students
            students={instructor?.students ?? []}
            instructorId={instructor?.id}
            onRefresh={props.onRefresh}
          />
          {instructor?.vehicles && instructor?.id && (
            <Vehicles
              vehicles={instructor.vehicles as TVehicle[]}
              instructorId={instructor.id}
              onRefresh={props.onRefresh}
            />
          )}
          <Appointment appointments={instructor?.training_appointments ?? []} />
        </div>
      </SimpleBar>
    </div>
  );
};

export default InstructorDetailsBody;
