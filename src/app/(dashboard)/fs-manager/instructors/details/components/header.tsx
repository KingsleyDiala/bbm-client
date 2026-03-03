import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from 'react';
import { useParams } from 'next/navigation';
import useInstructorStore from 'store/fs-manager/instructors';
import { TInstructor } from 'store/fs-manager/types';
import { DetailViewHeaderSkeleton } from '@/components/ui/detail-view-skeletons';
import { Button } from 'rizzui';
import { GrUpdate } from 'react-icons/gr';
import ButtonGroupComponent from '@/components/ui/button-group';
import { PiUsersBold } from 'react-icons/pi';
import { ImInfo } from 'react-icons/im';
import AdditionalInfoModal from '../../../shared/additional-info-modal';
import { MdOutlineEventAvailable } from 'react-icons/md';
import { IoCarSport, IoCalendarNumberOutline } from 'react-icons/io5';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import AssignStudentModal from '../widgets/students/assign-student-modal';
import AssignVehicleModal from '../widgets/vehicles/assign-vehicle-modal';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosure } from '@heroui/react';
import dynamic from 'next/dynamic';
import { InstructorBookingWizard } from '@/components/booking';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useAuth } from '@/hooks/use-auth';
import { PERMISSIONS } from '@/data/api/helper/auth';
import CopyIdButton from '@/components/ui/copy-id-button';

const UpdateAvailability = dynamic(
  () => import('@/app/shared/instructors/availability'),
  { ssr: false }
);

const InstructorDetailHeader = (props: {
  instructor?: TInstructor;
  isLoading?: boolean;
  isRefreshing?: boolean;
  refresh?: () => void;
}) => {
  const { t } = useCommonTranslation();
  const param = useParams();
  const store = useInstructorStore();
  const [id, setId] = useState('');
  const { openModal, closeModal } = useStackedModal();
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();

  // RBAC: Check permissions for instructor actions
  const { canUpdate: canUpdateInstructor } =
    useEntityPermissions('instructors');
  const { can } = useAuth();
  const canManageSchedule = can.hasPermission(PERMISSIONS.MANAGE_SCHEDULE);
  const canManageBookings = can.hasPermission(PERMISSIONS.MANAGE_BOOKINGS);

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

    openModal(
      <InstructorBookingWizard
        instructor={instructor}
        onClose={closeModal}
        onSuccess={props.refresh}
      />,
      {
        size: '4xl',
        isDismissible: false,
        isKeyboardDismissDisabled: true,
      }
    );

    // Reset the flag after a short delay
    setTimeout(() => {
      isModalOpeningRef.current.appointment = false;
    }, 300);
  }, [instructor, openModal, closeModal, props.refresh]);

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

  const handleAdditionalInfo = useCallback(() => {
    if (!instructor) return;
    const name = [
      instructor.first_name,
      instructor.middle_name,
      instructor.last_name,
    ]
      .filter(Boolean)
      .join(' ');
    openModal(
      <AdditionalInfoModal
        onClose={closeModal}
        name={name}
        sections={[
          {
            label: t('forms.labels.additionalInfo1'),
            content: instructor.additional_info || '',
          },
        ]}
      />,
      { size: 'lg' }
    );
  }, [instructor, openModal, closeModal, t]);

  // RBAC: Build dropdown buttons array based on permissions
  const dropdownButtons = useMemo(() => {
    const buttons: Array<{
      onClick: () => void;
      label: string;
      color: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
      description: string;
      startContent: React.ReactNode;
    }> = [];

    // Book Appointment - requires MANAGE_BOOKINGS permission
    if (canManageBookings) {
      buttons.push({
        onClick: handleBookAppointment,
        label: t('entities.drivingAppointment'),
        color: 'primary',
        description: t('forms.messages.bookOrRecordDriving'),
        startContent: <IoCalendarNumberOutline size={30} />,
      });
    }

    // Assign Students - requires UPDATE_INSTRUCTORS permission
    if (canUpdateInstructor) {
      buttons.push({
        onClick: handleAssignStudent,
        label: t('forms.buttons.assignStudents'),
        color: 'primary',
        description: t('forms.descriptions.assignStudentsToInstructor'),
        startContent: <PiUsersBold size={30} />,
      });
    }

    // Assign Vehicles - requires UPDATE_INSTRUCTORS permission
    if (canUpdateInstructor) {
      buttons.push({
        onClick: handleAssignVehicle,
        label: t('forms.buttons.assignVehicles'),
        color: 'primary',
        description: t('forms.descriptions.assignVehiclesToInstructor'),
        startContent: <IoCarSport size={30} />,
      });
    }

    // Availability - requires UPDATE_INSTRUCTORS permission
    if (canUpdateInstructor) {
      buttons.push({
        onClick: handleAvailability,
        label: t('forms.buttons.availability'),
        color: 'primary',
        description: t('forms.descriptions.viewEditAvailability'),
        startContent: <MdOutlineEventAvailable size={30} />,
      });
    }

    return buttons;
  }, [
    canManageBookings,
    canUpdateInstructor,
    handleBookAppointment,
    handleAssignStudent,
    handleAssignVehicle,
    handleAvailability,
    t,
  ]);

  // Check if user has any action permissions
  const hasAnyActionPermission =
    canManageBookings || canManageSchedule || canUpdateInstructor;

  if (!instructor || props.isLoading) {
    return <DetailViewHeaderSkeleton />;
  }

  return (
    <div className="flex items-center justify-between pb-3">
      {instructor && canUpdateInstructor && (
        <UpdateAvailability
          onClose={onClose}
          onOpenChange={onOpenChange}
          isOpen={isOpen}
          instructor={instructor}
        />
      )}
      <div className="hidden flex-col justify-center gap-1 sm:visible sm:flex">
        <div className="flex items-end gap-2">
          <h1>
            {[instructor.first_name, instructor.middle_name, instructor.last_name]
              .filter(Boolean)
              .join(' ')}
          </h1>
          <button
            onClick={handleAdditionalInfo}
            aria-label={t('forms.labels.additionalInfoTitle')}
            className="mb-0.5 text-gray-500 transition-colors duration-200 ease-in-out hover:text-primary"
          >
            <ImInfo size={24} />
          </button>
        </div>
        <CopyIdButton id={instructor.id} />
      </div>
      <div className="flex items-center gap-3">
        <Button
          onClick={props.refresh}
          disabled={props.isRefreshing}
          title={t('actions.refresh')}
          variant="flat"
        >
          <GrUpdate
            size={15}
            className={props.isRefreshing ? 'animate-spin' : ''}
          />
        </Button>
        {/* RBAC: Only show ButtonGroupComponent if user has any action permissions and has at least one button */}
        {hasAnyActionPermission && dropdownButtons.length > 0 && (
          <ButtonGroupComponent
            menuClassName="max-w-[400px]"
            mainButton={
              canManageBookings
                ? {
                    onClick: handleBookAppointment,
                    label: t('studentEntries.bookDriveAppointment'),
                  }
                : {
                    onClick: dropdownButtons[0].onClick,
                    label: dropdownButtons[0].label,
                  }
            }
            dropdownButtons={dropdownButtons}
          />
        )}
      </div>
    </div>
  );
};

export default InstructorDetailHeader;
