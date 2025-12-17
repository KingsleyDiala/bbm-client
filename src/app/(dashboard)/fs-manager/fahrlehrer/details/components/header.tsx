import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import useInstructorStore from 'store/fs-manager/instructors';
import { Skeleton } from '@/components/ui/skeleton';
import { TInstructor } from 'store/fs-manager/types';
import { Button } from 'rizzui';
import { GrUpdate } from 'react-icons/gr';
import ButtonGroupComponent from '@/components/ui/button-group';
import { PiUsersBold } from 'react-icons/pi';
import { MdOutlineEventAvailable } from 'react-icons/md';
import { IoCarSport, IoCalendarNumberOutline } from 'react-icons/io5';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import AssignStudentModal from '../widgets/students/assign-student-modal';
import AssignVehicleModal from '../widgets/vehicles/assign-vehicle-modal';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosure } from '@heroui/react';
import dynamic from 'next/dynamic';

const UpdateAvailability = dynamic(
  () => import('@/app/shared/instructors/availability'),
  { ssr: false }
);

const InstructorDetailHeader = (props: {
  instructor?: TInstructor;
  isLoading?: boolean;
  refresh?: () => void;
}) => {
  const { t } = useCommonTranslation();
  const param = useParams();
  const store = useInstructorStore();
  const [id, setId] = useState('');
  const { openModal, closeModal } = useStackedModal();
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();

  // Ref to prevent double modal opening
  const isModalOpeningRef = useRef({ appointment: false });

  useEffect(() => {
    // Check that id is not undefined
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  const instructor = props.instructor
    ? props.instructor
    : store?.instructors?.find((instructor) => instructor.id === id);

  const handleBookAppointment = useCallback(() => {
    if (!instructor) return;

    // Prevent double execution
    if (isModalOpeningRef.current.appointment) return;
    isModalOpeningRef.current.appointment = true;

    import('../../../fahrschueler/new-entries/drive')
      .then((module) => {
        const DriveView = module.default;
        openModal(
          <DriveView instructor={instructor} closeModal={closeModal} />,
          {
            className: 'max-w-[1000px]',
            noPadding: true,
          }
        );

        // Reset the flag after a short delay
        setTimeout(() => {
          isModalOpeningRef.current.appointment = false;
        }, 300);
      })
      .catch(() => {
        // Reset flag on error
        isModalOpeningRef.current.appointment = false;
      });
  }, [instructor, openModal, closeModal]);

  const handleAssignStudent = () => {
    openModal(
      <AssignStudentModal
        instructorId={instructor?.id ?? id}
        onClose={closeModal}
        onSuccess={props.refresh}
      />,
      {
        size: 'lg',
      }
    );
  };

  const handleAssignVehicle = () => {
    openModal(
      <AssignVehicleModal
        instructorId={instructor?.id ?? id}
        onClose={closeModal}
        onSuccess={props.refresh}
      />,
      {
        size: 'lg',
      }
    );
  };

  const handleAvailability = () => {
    onOpen();
  };

  if (!instructor) {
    return (
      <div className="flex h-[70px] items-center justify-between">
        <div className="flex flex-col justify-center gap-2">
          <Skeleton className="h-9 w-80" />
          <Skeleton className="h-4 w-28" />
        </div>
        <div className="flex gap-3">
          <Button
            onClick={props.refresh}
            isLoading={props.isLoading}
            title={t('actions.refresh')}
            variant="flat"
          >
            <GrUpdate size={15} />
          </Button>
          <Skeleton className="h-10 w-44" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[70px] items-center justify-between">
      {instructor && (
        <UpdateAvailability
          onClose={onClose}
          onOpenChange={onOpenChange}
          isOpen={isOpen}
          instructor={instructor}
        />
      )}
      <div className="hidden flex-col justify-center gap-1 sm:visible sm:flex">
        <h1>
          {instructor.first_name +
            ' ' +
            instructor.middle_name +
            ' ' +
            instructor.last_name}
        </h1>
        <p>ID: {instructor.id}</p>
      </div>
      <div className="flex items-center gap-3">
        <Button
          onClick={props.refresh}
          isLoading={props.isLoading}
          title={t('actions.refresh')}
          variant="flat"
        >
          <GrUpdate size={15} />
        </Button>
        <ButtonGroupComponent
          menuClassName="max-w-[400px]"
          mainButton={{
            onClick: handleBookAppointment,
            label: t('studentEntries.bookDriveAppointment'),
          }}
          dropdownButtons={[
            {
              onClick: handleBookAppointment,
              label: t('entities.drivingAppointment'),
              color: 'primary',
              description: t('forms.messages.bookOrRecordDriving'),
              startContent: <IoCalendarNumberOutline size={30} />,
            },
            {
              onClick: handleAssignStudent,
              label: t('forms.buttons.assignStudents'),
              color: 'primary',
              description: t('forms.descriptions.assignStudentsToInstructor'),
              startContent: <PiUsersBold size={30} />,
            },
            {
              onClick: handleAssignVehicle,
              label: t('forms.buttons.assignVehicles'),
              color: 'primary',
              description: t('forms.descriptions.assignVehiclesToInstructor'),
              startContent: <IoCarSport size={30} />,
            },
            {
              onClick: handleAvailability,
              label: t('forms.buttons.availability'),
              color: 'primary',
              description: t('forms.descriptions.viewEditAvailability'),
              startContent: <MdOutlineEventAvailable size={30} />,
            },
          ]}
        />
      </div>
    </div>
  );
};

export default InstructorDetailHeader;
