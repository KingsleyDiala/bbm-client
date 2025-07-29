import { CalendarEvent } from '@/types';
import {
  PiMapPin,
  PiUserDuotone,
  PiXBold,
  PiCheckCircleBold,
} from 'react-icons/pi';
import { ActionIcon, Button, Text, Title } from 'rizzui';
import { MdOutlineCalendarMonth } from 'react-icons/md';
import useEventCalendar from '@/hooks/use-event-calendar';
import { format, isEqual, isFuture, parseISO } from 'date-fns';
import de from 'date-fns/locale/de';
import { IoCarSportOutline } from 'react-icons/io5';
import { AiOutlineUser } from 'react-icons/ai';
import NewAppointmentView from './create-appointment';
import { useMutation } from 'react-query';
import { trainingAppointmentsApi } from '@/data/api/fs-manager/training-appointments';
import toast from 'react-hot-toast';
import {
  TrainingAppointmentStatus,
  TrainingTestAppointmentTypes,
} from 'store/fs-manager/types';
import { getAppointmentStatusChip } from './get-appointment-status-chip';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import ButtonGroupComponent from '@/components/ui/button-group';
import { MdOutlineDelete, MdOutlineCancel } from 'react-icons/md';
import { RiRefund2Fill } from 'react-icons/ri';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import MarkCompletedWorkflow from './MarkCompletedWorkflow';
import { useTheme } from 'next-themes';

function DetailsEvents({
  event,
  ...props
}: {
  event: CalendarEvent;
  closeModal: () => void;
}) {
  const { resolvedTheme } = useTheme();
  const { deleteEvent, updateEvent } = useEventCalendar();
  const { openModal, closeModal, closeAll } = useStackedModal();
  const showConfirmationModal = useConfirmationModal();

  // Delete event mutation
  const deleteMutation = useMutation({
    mutationKey: 'delete-appointment',
    mutationFn: trainingAppointmentsApi.delete,
  });

  // Cancel event mutation
  const cancelMutation = useMutation({
    mutationKey: 'cancel-appointment',
    mutationFn: (variables: { id: string; data: any }) =>
      trainingAppointmentsApi.updateDriveAppointment(
        variables.id,
        variables.data
      ),
    onError: () => {
      toast.error(
        'Fehler beim Stornieren des Termins. Versuch es noch einmal.'
      );
    },
    onSuccess(data) {
      const appointment = data.data;
      updateEvent({
        status: appointment?.status as TrainingAppointmentStatus,
        start: new Date(appointment.start),
        end: new Date(appointment.end),
        title: appointment.type,
        allDay: false,
        id: appointment.id,
        product: appointment.product,
        description: `${appointment.type} mit ${
          appointment.student.first_name
        } ${appointment.student.last_name} um ${format(
          parseISO(appointment.start),
          'HH:mm'
        )} Uhr.`,
        type: appointment.type,
        participants: [
          `${appointment.student.first_name} ${appointment.student.last_name}`,
        ],
        ...(appointment.vehicle && {
          vehicles: [`${appointment.vehicle?.name}`],
        }),
        isDraggable:
          isFuture(parseISO(appointment.start)) &&
          isFuture(parseISO(appointment.end)) &&
          (appointment.status === TrainingAppointmentStatus.PENDING ||
            appointment.status === TrainingAppointmentStatus.PLANNED),
        isResizable:
          isFuture(parseISO(appointment.start)) &&
          isFuture(parseISO(appointment.end)) &&
          (appointment.status === TrainingAppointmentStatus.PENDING ||
            appointment.status === TrainingAppointmentStatus.PLANNED),
        ...(appointment.instructor_id && {
          instructorId: appointment.instructor_id,
          student: appointment.student,
          ...(appointment.instructor && {
            instructor: `${appointment.instructor?.first_name} ${appointment.instructor?.middle_name} ${appointment.instructor?.last_name}`,
          }),
          email_invoice: appointment.email_invoice,
          ...(appointment.vehicle_id && {
            vehicle_id: appointment.vehicle_id,
          }),
          student_id: appointment.student_id,
          created_at: parseISO(appointment.created_at as string),
          ...(appointment.updated_at && {
            updated_at: parseISO(appointment.updated_at),
          }),
        }),
      });

      toast.success('Termin erfolgreich storniert');
      closeModal();
    },
  });

  const isInFuture = isFuture(event.start);

  function handleEditModal() {
    if (isInFuture && event.instructorId) {
      openModal(
        <NewAppointmentView
          startDate={event.start}
          endDate={event.end}
          selectedInstructor={event.instructorId}
          onClose={closeModal}
          appointment={event}
          isUpdate={!!event.id}
        />,
        {
          size: '5xl',
        }
      );
    }
  }

  async function handleDelete(eventID: string) {
    try {
      await deleteMutation.mutateAsync(eventID);
      deleteEvent(eventID);
      toast.success('Erfolgreich gelöscht');
      closeAll();
    } catch (error) {
      toast.error('Fehler beim Löschen des Termins. Versuch es noch einmal.');
    }
  }

  // Button group logic
  const buttonGroupActions: {
    label: string;
    description: string;
    onClick: () => void;
    color?:
      | 'primary'
      | 'danger'
      | 'default'
      | 'secondary'
      | 'success'
      | 'warning';
    startContent?: React.ReactNode;
    variant?:
      | 'shadow'
      | 'flat'
      | 'solid'
      | 'bordered'
      | 'light'
      | 'faded'
      | undefined;
  }[] = [];

  const isCancelled = event.status === TrainingAppointmentStatus.CANCELLED;
  const isCompleted = event.status === TrainingAppointmentStatus.COMPLETED;

  // Only allow edit/cancel/refund if NOT cancelled
  if (!isCancelled) {
    // Edit
    if (
      isInFuture &&
      event.type !== TrainingTestAppointmentTypes.Practical &&
      event.status !== TrainingAppointmentStatus.FAILED &&
      event.status !== TrainingAppointmentStatus.COMPLETED &&
      event.status !== TrainingAppointmentStatus.PASSED
    ) {
      buttonGroupActions.push({
        label: 'Bearbeiten',
        description: 'Termin bearbeiten',
        onClick: handleEditModal,
        color: 'primary',
      });
    }

    // Mark as completed (only for drive appointments, not already completed)
    if (
      !isCompleted &&
      event.type !== TrainingTestAppointmentTypes.Practical &&
      event.status !== TrainingAppointmentStatus.FAILED &&
      event.status !== TrainingAppointmentStatus.PASSED
    ) {
      buttonGroupActions.push({
        label: 'Als abgeschlossen markieren',
        description: 'Termin abschließen (Unterschrift erforderlich)',
        color: 'success',
        onClick: () =>
          openModal(
            <MarkCompletedWorkflow appointment={event} onClose={closeModal} />,
            { size: '2xl' }
          ),
        startContent:
          buttonGroupActions.length === 0 ? undefined : (
            <PiCheckCircleBold size={30} />
          ),
      });
    }

    // Refund
    buttonGroupActions.push({
      label: 'Stornieren mit Erstattung',
      description: 'Termin stornieren und Gebühren erstatten',
      onClick: () =>
        showConfirmationModal({
          title: 'Termin stornieren mit Erstattung',
          description:
            'Bist du sicher, dass du diesen Termin stornieren und die Gebühren erstatten möchtest?',
          onConfirm: async () => {
            await cancelMutation.mutateAsync({
              id: event.id as string,
              data: {
                status: TrainingAppointmentStatus.CANCELLED,
                refund_customer: true,
              },
            });
            closeModal();
            return;
          },
          confirmLabel: 'Stornieren mit Erstattung',
          confirmColor: 'warning',
        }),
      startContent: <RiRefund2Fill size={30} />,
    });

    // Cancel
    if (
      isInFuture &&
      event.status !== TrainingAppointmentStatus.COMPLETED &&
      event.status !== TrainingAppointmentStatus.FAILED &&
      event.status !== TrainingAppointmentStatus.PASSED
    ) {
      buttonGroupActions.push({
        label: 'Termin stornieren',
        description: 'Termin stornieren (ohne Erstattung)',
        onClick: () =>
          showConfirmationModal({
            title: 'Termin stornieren',
            description:
              'Bist du sicher, dass du diesen Termin stornieren möchtest? Alle für diesen Termin anfallenden Gebühren werden dem Schüler nicht zurückerstattet. Willst du fortfahren?',
            onConfirm: async () => {
              await cancelMutation.mutateAsync({
                id: event.id as string,
                data: {
                  status: TrainingAppointmentStatus.CANCELLED,
                  refund_customer: false,
                },
              });
              closeModal();
              return;
            },
            confirmLabel: 'Stornieren',
            confirmColor: 'danger',
          }),
        color: 'danger',
        startContent: <MdOutlineCancel size={30} />,
      });
    }
  }

  // Only allow delete if cancelled
  if (isCancelled) {
    buttonGroupActions.push({
      label: 'Löschen',
      description: 'Termin unwiderruflich löschen',
      onClick: () =>
        showConfirmationModal({
          title: 'Termin löschen',
          description:
            'Bist du sicher, dass du diesen Termin unwiderruflich löschen möchtest?',
          onConfirm: () => handleDelete(event.id as string),
          confirmLabel: 'Löschen',
          confirmColor: 'danger',
        }),

      color: 'danger',
      startContent: <MdOutlineDelete size={30} />,
    });
  }

  // Prepare mainButton and dropdownButtons for ButtonGroupComponent
  let mainButton: {
    label: string;
    onClick: () => void;
    startContent?: React.ReactNode;
  };
  let dropdownButtons: {
    label: string;
    description: string;
    onClick: () => void;
    color?:
      | 'primary'
      | 'danger'
      | 'default'
      | 'secondary'
      | 'success'
      | 'warning';
    startContent?: React.ReactNode;
    variant?: 'flat' | 'solid' | 'bordered' | 'light' | 'faded' | 'shadow';
  }[] = [];
  let disableDropdown = false;
  if (buttonGroupActions.length === 1) {
    // Only one action: no dropdown, no icon
    mainButton = {
      label: buttonGroupActions[0].label,
      onClick: buttonGroupActions[0].onClick,
    };
    dropdownButtons = [];
    disableDropdown = true;
  } else {
    // Multiple actions: show icon and dropdown
    mainButton = {
      label: buttonGroupActions[0].label,
      onClick: buttonGroupActions[0].onClick,
      startContent: buttonGroupActions[0].startContent,
    };
    dropdownButtons = buttonGroupActions
      .slice(1)
      .map(({ label, description, onClick, color, startContent, variant }) => ({
        label,
        description,
        onClick,
        color,
        startContent,
        variant: resolvedTheme === 'dark' ? 'flat' : variant,
      }));
    disableDropdown = false;
  }

  return (
    <div className="m-auto h-full w-full ">
      <div className="mb-6 flex items-center justify-between">
        <Title as="h3" className="text-xl xl:text-2xl">
          Termin Details
        </Title>
        <ActionIcon
          size="sm"
          variant="text"
          onClick={() => closeModal()}
          className="p-0 text-gray-500 hover:!text-gray-900"
        >
          <PiXBold className="h-[18px] w-[18px]" />
        </ActionIcon>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <Title
            as="h4"
            className="text-lg font-medium xl:text-xl xl:leading-7"
          >
            {event.title}
          </Title>
          {event.status && getAppointmentStatusChip(event.status)}
        </div>
        {event.description && (
          <Text className="mt-3 xl:leading-6">{event.description}</Text>
        )}

        <ul className="mt-7 flex flex-col gap-[18px] text-gray-600">
          <li className="flex gap-2">
            <MdOutlineCalendarMonth className="h-5 w-5" />
            <span>Termin Start:</span>
            <span className="font-medium text-gray-1000">
              {format(event.start, "d. MMMM yyyy 'um' HH:mm 'Uhr'", {
                locale: de,
              })}
            </span>
          </li>
          <li className="flex gap-2">
            <MdOutlineCalendarMonth className="h-5 w-5" />
            <span>Termin Ende:</span>
            <span className="font-medium text-gray-1000">
              {format(event.end, "d. MMMM yyyy 'um' HH:mm 'Uhr'", {
                locale: de,
              })}
            </span>
          </li>
          {event.location && (
            <li className="flex gap-2">
              <PiMapPin className="h-5 w-5" />
              <span>Adresse:</span>
              <span className="font-medium text-gray-1000">
                {event.location}
              </span>
            </li>
          )}
          {event.vehicles && (
            <li className="flex gap-2">
              <IoCarSportOutline className="h-5 w-5" />
              <span>Fahrzeug:</span>
              <span className="font-medium text-gray-1000">
                {event.vehicles.join(', ')}
              </span>
            </li>
          )}
          {event.student && (
            <li className="flex gap-2">
              <AiOutlineUser className="h-5 w-5" />
              <span>Fahrschüler:</span>
              <span className="font-medium text-gray-1000">
                {`${event.student.first_name} ${event.student.middle_name} ${event.student.last_name}`}
              </span>
            </li>
          )}
          {event.instructor && (
            <li className="flex gap-2">
              <PiUserDuotone className="h-5 w-5" />
              {event.type === 'Theoriestunde' ? (
                <span>Ausbilder:</span>
              ) : (
                <span>Fahrlehrer:</span>
              )}
              <span className="font-medium text-gray-1000">
                {event.instructor}
              </span>
            </li>
          )}
          {event.created_at && (
            <li className="flex gap-2">
              <MdOutlineCalendarMonth className="h-5 w-5" />
              <span>Erstellt am:</span>
              <span className="font-medium text-gray-1000">
                {format(event.created_at, "d. MMMM yyyy 'um' HH:mm 'Uhr'", {
                  locale: de,
                })}
              </span>
            </li>
          )}
          {event.updated_at &&
            event.created_at &&
            !isEqual(event.created_at, event.updated_at) && (
              <li className="flex gap-2">
                <MdOutlineCalendarMonth className="h-5 w-5" />
                <span>Aktualisiert am:</span>
                <span className="font-medium text-gray-1000">
                  {format(event.updated_at, "d. MMMM yyyy 'um' HH:mm 'Uhr'", {
                    locale: de,
                  })}
                </span>
              </li>
            )}
        </ul>
        <div className="mt-5 flex justify-end gap-4 pt-2">
          <Button variant={'outline'} onClick={() => props.closeModal()}>
            Abbrechen
          </Button>
          <ButtonGroupComponent
            menuClassName="max-w-[400px]"
            mainButton={mainButton}
            dropdownButtons={dropdownButtons}
            disableDropdown={disableDropdown}
          />
        </div>
      </div>
    </div>
  );
}

export default DetailsEvents;
