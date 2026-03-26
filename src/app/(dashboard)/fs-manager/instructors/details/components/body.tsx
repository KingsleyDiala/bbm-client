import React, { useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import PersonalInformation from '../widgets/personal-information/personal-information';
import TrainingInformation from '../widgets/training-information/training-information';
import ProfileCard from '../widgets/profile-card/profile-card';
import Appointment from '../widgets/appointment/appointment';
import Vehicles from '../widgets/vehicles/vehicles';
import MobileAccess from '../widgets/mobile-access/mobile-access';
import LeaveRequests from '../widgets/leave-requests/leave-requests';
import { useParams } from 'next/navigation';
import useInstructorStore from 'store/fs-manager/instructors';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import Availability from '../widgets/availability/availability';
import Students from '../widgets/students/student';
import { TInstructor } from 'store/fs-manager/types';
import { DetailViewBodySkeleton } from '@/components/ui/detail-view-skeletons';
import { useAuth } from '@/hooks/use-auth';
import { PERMISSIONS } from '@/data/api/helper/auth';

const InstructorDetailsBody = (props: {
  instructor?: TInstructor;
  isLoading?: boolean;
  onRefresh?: () => void;
}) => {
  const store = useInstructorStore();
  const param = useParams();
  const [id, setId] = React.useState('');
  const { can } = useAuth();
  const canManageMobileAccess = can.hasPermission(PERMISSIONS.MANAGE_INSTRUCTOR_MOBILE_ACCESS);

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
      <DetailViewBodySkeleton sidebarType="instructor" contentPanels={4} />
    );
  }

  return (
    <div className="flex h-full w-full gap-5">
      {/* Left sidebar - scrollable when needed */}
      <div className="relative hidden h-full w-[350px] flex-shrink-0 xl:block">
        <div className="absolute inset-0 overflow-hidden">
          <SimpleBar className="h-full">
            <div className="flex flex-col items-center gap-5">
              <ProfileCard instructor={instructor} />
              <Availability availability={instructor?.availability ?? []} />
              <TrainingInformation instructor={instructor} />
            </div>
          </SimpleBar>
        </div>
      </div>
      {/* Right content - scrollable */}
      <div className="relative h-full min-h-0 w-full flex-1 xl:w-auto">
        <div className="absolute inset-0 overflow-hidden">
          <SimpleBar className="h-full">
            {/* Mobile view - profile and availability inline */}
            <div className="mb-5 mt-5 flex h-fit w-full flex-col items-start gap-5 md:flex-row xl:mb-0 xl:hidden">
              <ProfileCard instructor={instructor} />
              <Availability availability={instructor?.availability ?? []} />
              <TrainingInformation instructor={instructor} />
            </div>
            {/* Disclosure panels */}
            <div className="flex h-fit w-full flex-col items-center gap-5 pb-3 transition-all duration-200 ease-in-out">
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
              <Appointment
                appointments={instructor?.training_appointments ?? []}
              />
              {instructor?.id && (
                <LeaveRequests instructorId={instructor.id} />
              )}
              {canManageMobileAccess && instructor?.id && (
                <MobileAccess instructorId={instructor.id} />
              )}
            </div>
          </SimpleBar>
        </div>
      </div>
    </div>
  );
};

export default InstructorDetailsBody;
