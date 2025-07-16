import { CalendarEvent } from '@/types';
import { PiMapPin, PiUserDuotone, PiXBold } from 'react-icons/pi';
import { ActionIcon, Button, Text, Title } from 'rizzui';
import { MdOutlineCalendarMonth } from 'react-icons/md';
import cn from '@/utils/class-names';
import useEventCalendar from '@/hooks/use-event-calendar';
import { format, isEqual, isFuture, isPast, parseISO } from 'date-fns';
import de from 'date-fns/locale/de';
import { IoCarSportOutline } from 'react-icons/io5';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { AiOutlineUser } from 'react-icons/ai';
import { useAlertDialog } from '@/hooks/use-alert-dialog';
import NewAppointmentView from './create-appointment';
import { useMutation } from 'react-query';
import { trainingAppointmentsApi } from '@/data/api/fs-manager/training-appointments';
import toast from 'react-hot-toast';
import {
  TrainingAppointmentStatus,
  TrainingTestAppointmentTypes,
} from 'store/fs-manager/types';
import { useTheme } from 'next-themes';
import AlertComponent from '@/components/alert';
import { useModal } from '@/app/shared/modal-views/use-modal';
import { getAppointmentStatusChip } from './get-appointment-status-chip';

function DetailsEvents({
  event,
  ...props
}: {
  event: CalendarEvent;
  closeModal: () => void;
}) {
  const { deleteEvent, updateEvent } = useEventCalendar();
  const { openModal, closeModal } = useCustomModal();
  const { showDialog } = useAlertDialog();
  const modal = useModal();
  const theme = useTheme();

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

      modal.closeModal();
      closeModal();
      toast.success('Termin erfolgreich storniert');
    },
  });

  const isInFuture = isFuture(event.start);

  function handleEditModal() {
    if (isInFuture && event.instructorId) {
      props.closeModal();
      openModal({
        view: (
          <NewAppointmentView
            startDate={event.start}
            endDate={event.end}
            selectedInstructor={event.instructorId}
            onClose={closeModal}
            appointment={event}
            isUpdate={!!event.id}
          />
        ),
        size: '5xl',
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      });
    }
  }

  function handleDelete(eventID: string) {
    showDialog({
      title: 'Bist du dir sicher?',
      description: `Diese Aktion kann nicht rückgängig gemacht werden. Bist du sicher, dass du diesen Termin löschen möchtest?`,
      action: {
        text: 'Löschen',
        disabled: deleteMutation.isLoading,
        onClick: async () => {
          try {
            await deleteMutation.mutateAsync(eventID);
            deleteEvent(eventID);
            toast.success('Erfolgreich gelöscht');
          } catch (error) {
            toast.error(
              'Fehler beim Löschen des Termins. Versuch es noch einmal.'
            );
          }
        },
        variant: 'destructive',
      },
      cancel: {
        disabled: deleteMutation.isLoading,
        text: 'Abbrechen',
      },
    });
    props.closeModal();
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
        <div
          className={cn(
            'mt-5 flex justify-end gap-4 pt-2',
            isPast(event.start) ||
              (event.status === TrainingAppointmentStatus.CANCELLED &&
                'items-end')
          )}
        >
          <Button variant={'outline'} onClick={() => props.closeModal()}>
            Abbrechen
          </Button>
          {isInFuture &&
            event.status !== TrainingAppointmentStatus.COMPLETED &&
            event.status !== TrainingAppointmentStatus.FAILED &&
            event.status !== TrainingAppointmentStatus.CANCELLED &&
            event.status !== TrainingAppointmentStatus.PASSED && (
              <Button
                variant={'outline'}
                onClick={() => {
                  modal.openModal({
                    view: (
                      <AlertComponent
                        title="Termin stornieren"
                        description="Bist du sicher, dass du diesen Termin stornieren möchtest? Alle für diesen Termin anfallenden Gebühren werden dem Schüler zurückerstattet. Möchtest du fortfahren?"
                        actionButton={{
                          onClick: async () =>
                            await cancelMutation.mutateAsync({
                              id: event.id as string,
                              data: {
                                status: TrainingAppointmentStatus.CANCELLED,
                                refund_customer: false,
                              },
                            }),
                          label: 'Stornieren',
                          color: 'danger',
                          variant: 'solid',
                        }}
                        secondaryButton={{
                          onClick: async () =>
                            await cancelMutation.mutateAsync({
                              id: event.id as string,
                              data: {
                                status: TrainingAppointmentStatus.CANCELLED,
                                refund_customer: true,
                              },
                            }),
                          label: 'Stornieren mit Erstattung',
                          variant: 'solid',
                        }}
                        cancelButton={{
                          onClick: () => modal.closeModal(),
                          label: 'Abbrechen',
                          variant: 'outline',
                        }}
                      />
                    ),
                  });
                }}
                className={cn(
                  ' border-danger text-danger hover:!border-danger hover:!bg-danger hover:!text-white'
                )}
              >
                Termin stornieren
              </Button>
            )}
          {event.status === TrainingAppointmentStatus.CANCELLED && (
            <Button
              variant={'solid'}
              onClick={() => handleDelete(event.id as string)}
              color="danger"
            >
              Löschen
            </Button>
          )}
          {isInFuture &&
            event.type !== TrainingTestAppointmentTypes.Practical &&
            event.status !== TrainingAppointmentStatus.CANCELLED &&
            event.status !== TrainingAppointmentStatus.FAILED &&
            event.status !== TrainingAppointmentStatus.COMPLETED &&
            event.status !== TrainingAppointmentStatus.PASSED && (
              <Button
                disabled={!isInFuture}
                className="bg-primary text-white hover:bg-primary-dark "
                onClick={handleEditModal}
              >
                Bearbeiten
              </Button>
            )}
        </div>
      </div>
    </div>
  );
}

export default DetailsEvents;
