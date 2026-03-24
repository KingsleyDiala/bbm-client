import { CalendarEvent } from '@/types';
import {
  PiMapPin,
  PiUserDuotone,
  PiWarning,
  PiCurrencyEurBold,
  PiClockBold,
  PiNotePencilBold,
  PiGaugeBold,
  PiCreditCardBold,
} from 'react-icons/pi';
import { Button, Text, Title, Badge } from 'rizzui';
import {
  MdOutlineCalendarMonth,
  MdOutlineClass,
  MdOutlineDelete,
  MdOutlineCancel,
} from 'react-icons/md';
import useEventCalendar from '@/hooks/use-event-calendar';
import { format, isEqual, isFuture } from 'date-fns';
import { de } from 'date-fns/locale';
import { IoCarSportOutline } from 'react-icons/io5';
import { AiOutlineUser } from 'react-icons/ai';
import NewAppointmentView from './create-appointment';
import { useMutation } from '@tanstack/react-query';
import { trainingAppointmentsApi } from '@/data/api/fs-manager/training-appointments';
import toast from 'react-hot-toast';
import {
  TrainingAppointmentStatus,
  TrainingTestAppointmentTypes,
} from 'store/fs-manager/types';
import { AppointmentStatusChip } from './get-appointment-status-chip';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import ButtonGroupComponent from '@/components/ui/button-group';
import { RiRefund2Fill } from 'react-icons/ri';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { useTheme } from 'next-themes';
import { createCalendarEvent } from '@/utils/calendar/createCalendarEvent';
import React from 'react';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useAuth } from '@/hooks/use-auth';
import { PERMISSIONS } from '@/data/api/helper/auth';
import { translateAppointmentType } from '../utils/translate-appointment-type';
import { CancellationReasonModal } from './CancellationReasonModal';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// ============================================================================
// Pending Request Details Component
// ============================================================================

function PendingRequestDetails({
  event,
  closeModal,
}: {
  event: CalendarEvent;
  closeModal: () => void;
}) {
  const { t } = useCommonTranslation();

  // Get the initiator label
  const getInitiatorLabel = () => {
    switch (event.initiatedBy) {
      case 'STUDENT':
        return t('calendar.pendingRequest.studentRequest');
      case 'ADMIN':
        return t('calendar.pendingRequest.adminRequest');
      case 'INSTRUCTOR':
        return t('calendar.pendingRequest.instructorOffer');
      default:
        return t('calendar.pendingRequest.request');
    }
  };

  // Get the initiator badge color
  const getInitiatorColor = (): 'warning' | 'info' | 'success' => {
    switch (event.initiatedBy) {
      case 'STUDENT':
        return 'warning';
      case 'ADMIN':
        return 'info';
      case 'INSTRUCTOR':
        return 'success';
      default:
        return 'warning';
    }
  };

  return (
    <div className="m-auto h-full w-full">
      <div className="mb-6 flex items-center justify-between">
        <Title as="h3" className="text-xl xl:text-2xl">
          {t('calendar.pendingRequest.title')}
        </Title>
      </div>

      {/* Warning banner */}
      <div className="mb-6 flex items-start gap-3 rounded-lg bg-amber-50 p-4 dark:bg-amber-900/20">
        <PiWarning className="h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
        <div>
          <Text className="font-medium text-amber-800 dark:text-amber-200">
            {t('calendar.pendingRequest.warningTitle')}
          </Text>
          <Text className="text-sm text-amber-700 dark:text-amber-300">
            {t('calendar.pendingRequest.warningDescription')}
          </Text>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <Title
            as="h4"
            className="text-lg font-medium xl:text-xl xl:leading-7"
          >
            {event.title
              ? translateAppointmentType(event.title.replace('⏳ ', ''), t)
              : t('calendar.pendingRequest.lesson')}
          </Title>
          <Badge color={getInitiatorColor()} variant="flat">
            {getInitiatorLabel()}
          </Badge>
        </div>
        {event.student && (
          <Text className="mt-3 xl:leading-6">
            {(t as any)('appointments.descriptionFormat', {
              lessonType: translateAppointmentType(
                event.title?.replace('⏳ ', '') || '',
                t
              ),
              studentName: `${event.student.first_name} ${event.student.last_name}`,
              time: format(event.start, 'HH:mm'),
            })}
          </Text>
        )}

        <ul className="mt-7 flex flex-col gap-[18px] text-gray-600">
          <li className="flex gap-2">
            <MdOutlineCalendarMonth className="h-5 w-5" />
            <span>{t('calendar.pendingRequest.requestedStart')}</span>
            <span className="font-medium text-gray-1000">
              {format(event.start, "d. MMMM yyyy 'um' HH:mm 'Uhr'", {
                locale: de,
              })}
            </span>
          </li>
          <li className="flex gap-2">
            <MdOutlineCalendarMonth className="h-5 w-5" />
            <span>{t('calendar.pendingRequest.requestedEnd')}</span>
            <span className="font-medium text-gray-1000">
              {format(event.end, "d. MMMM yyyy 'um' HH:mm 'Uhr'", {
                locale: de,
              })}
            </span>
          </li>
          {event.student && (
            <li className="flex gap-2">
              <AiOutlineUser className="h-5 w-5" />
              <span>{t('appointments.student')}</span>
              <span className="font-medium text-gray-1000">
                {`${event.student.first_name} ${
                  event.student.middle_name || ''
                } ${event.student.last_name}`.trim()}
              </span>
            </li>
          )}
          {event.product && (
            <li className="flex gap-2">
              <MdOutlineClass className="h-5 w-5" />
              <span>{t('calendar.pendingRequest.lessonType')}</span>
              <span className="font-medium text-gray-1000">
                {translateAppointmentType(event.product.name, t)}
              </span>
            </li>
          )}
        </ul>

        <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
          <Text className="text-sm text-gray-600 dark:text-gray-400">
            {t('calendar.pendingRequest.manageHint')}
          </Text>
        </div>

        <div className="mt-5 flex justify-end gap-4 pt-2">
          <Button variant="solid" onClick={closeModal}>
            {t('appointments.close')}
          </Button>
        </div>
      </div>
    </div>
  );
}

function DetailsEvents({
  event: initialEvent,
  ...props
}: {
  event: CalendarEvent;
  closeModal: () => void;
}) {
  const { t: tCommon } = useCommonTranslation();
  // Cast to allow dynamic keys that may not be in generated types yet
  const t = tCommon as (key: string) => string;
  const { resolvedTheme } = useTheme();
  const { events, deleteEvent, updateEvent } = useEventCalendar();
  const { openModal, closeModal, closeAll } = useStackedModal();
  const { showError } = useFeedbackModal();

  // RBAC: Check if user can manage bookings (edit/delete/cancel/complete)
  const { can } = useAuth();
  const canManageBookings = can.hasPermission(PERMISSIONS.MANAGE_BOOKINGS);

  // Always use the latest event data from global state
  const event = React.useMemo(() => {
    return events.find((e) => e.id === initialEvent.id) || initialEvent;
  }, [events, initialEvent]);

  // Delete event mutation
  const deleteMutation = useMutation({
    mutationKey: ['delete-appointment'],
    mutationFn: trainingAppointmentsApi.delete,
  });

  // Cancel event mutation
  const cancelMutation = useMutation({
    mutationKey: ['cancel-appointment'],
    mutationFn: (variables: { id: string; data: any }) =>
      trainingAppointmentsApi.updateDriveAppointment(
        variables.id,
        variables.data
      ),
    onError: () => {
      showError(t('appointments.cancelError'), { title: t('error') });
    },
    onSuccess(data) {
      // API returns data directly, not nested in response.data
      const appointment = data.data || data;
      updateEvent(createCalendarEvent(appointment));

      toast.success(t('appointments.cancelSuccess'));
      closeModal();
    },
  });

  // If this is a pending request, show the pending request details view
  if (event.isPendingRequest) {
    return (
      <PendingRequestDetails event={event} closeModal={props.closeModal} />
    );
  }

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
      toast.success(t('appointments.deleteSuccess'));
      closeAll();
    } catch {
      showError(t('appointments.deleteError'), { title: t('error') });
    }
  }

  // Button group logic as a function to always use latest event
  function getButtonGroupActions() {
    // RBAC: Return empty array if user doesn't have MANAGE_BOOKINGS permission
    if (!canManageBookings) {
      return [];
    }

    const actions: {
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

    if (!isCancelled) {
      // Edit
      if (
        isInFuture &&
        event.type !== TrainingTestAppointmentTypes.Practical &&
        event.status !== TrainingAppointmentStatus.FAILED &&
        event.status !== TrainingAppointmentStatus.COMPLETED &&
        event.status !== TrainingAppointmentStatus.PASSED
      ) {
        actions.push({
          label: t('appointments.edit'),
          description: t('appointments.editDescription'),
          onClick: handleEditModal,
          color: 'primary',
        });
      }


      // Cancel
      if (
        isInFuture &&
        event.status !== TrainingAppointmentStatus.COMPLETED &&
        event.status !== TrainingAppointmentStatus.FAILED &&
        event.status !== TrainingAppointmentStatus.PASSED
      ) {
        // Cancel with Refund - only show if appointment has been charged
        if (event.isCharged) {
          actions.push({
            label: t('appointments.cancelWithRefund'),
            description: t('appointments.cancelWithRefundDescription'),
            onClick: () =>
              openModal(
                <CancellationReasonModal
                  title={t('appointments.cancelWithRefundTitle')}
                  description={t('appointments.cancelWithRefundConfirmation')}
                  onConfirm={async (reason) => {
                    await cancelMutation.mutateAsync({
                      id: event.id as string,
                      data: {
                        status: TrainingAppointmentStatus.CANCELLED,
                        refund_customer: true,
                        cancellation_reason: reason,
                      },
                    });
                    closeModal();
                  }}
                  onCancel={closeModal}
                  confirmLabel={t('appointments.cancelWithRefundButton')}
                  confirmColor="warning"
                  isLoading={cancelMutation.isPending}
                />,
                { size: 'md' }
              ),
            startContent: <RiRefund2Fill size={30} />,
          });
        }

        // Cancel without refund - always available for future appointments
        actions.push({
          label: t('appointments.cancel'),
          description: t('appointments.cancelDescription'),
          onClick: () =>
            openModal(
              <CancellationReasonModal
                title={t('appointments.cancelTitle')}
                description={t('appointments.cancelConfirmation')}
                onConfirm={async (reason) => {
                  await cancelMutation.mutateAsync({
                    id: event.id as string,
                    data: {
                      status: TrainingAppointmentStatus.CANCELLED,
                      refund_customer: false,
                      cancellation_reason: reason,
                    },
                  });
                  closeModal();
                }}
                onCancel={closeModal}
                confirmLabel={t('appointments.cancelButton')}
                confirmColor="danger"
                isLoading={cancelMutation.isPending}
              />,
              { size: 'md' }
            ),
          color: 'danger',
          startContent: <MdOutlineCancel size={30} />,
        });
      }
    }

    // Only allow delete if cancelled
    if (isCancelled) {
      actions.push({
        label: t('appointments.delete'),
        description: t('appointments.deleteDescription'),
        onClick: () =>
          openModal(
            <DeleteConfirmationModal
              title={t('appointments.deleteTitle')}
              description={t('appointments.deleteConfirmation')}
              itemName={translateAppointmentType(event.title, t)}
              onConfirm={async () => {
                await handleDelete(event.id as string);
                closeModal();
              }}
              onClose={closeModal}
            />,
            {
              size: 'md',
              isOpen: true,
            }
          ),
        color: 'danger',
        startContent: <MdOutlineDelete size={30} />,
      });
    }
    return actions;
  }

  // Prepare mainButton and dropdownButtons for ButtonGroupComponent
  const buttonGroupActions = getButtonGroupActions();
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
    mainButton = {
      label: buttonGroupActions[0]?.label,
      onClick: buttonGroupActions[0]?.onClick,
    };
    dropdownButtons = [];
    disableDropdown = true;
  } else {
    mainButton = {
      label: buttonGroupActions[0]?.label,
      onClick: buttonGroupActions[0]?.onClick,
      startContent: buttonGroupActions[0]?.startContent,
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
          {t('appointments.details')}
        </Title>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <Title
            as="h4"
            className="text-lg font-medium xl:text-xl xl:leading-7"
          >
            {translateAppointmentType(event.title, t)}
          </Title>
          {event.status && <AppointmentStatusChip status={event.status} />}
        </div>
        {event.student && (
          <Text className="mt-3 xl:leading-6">
            {(t as any)('appointments.descriptionFormat', {
              lessonType: translateAppointmentType(event.title, t),
              studentName: `${event.student.first_name} ${event.student.last_name}`,
              time: format(event.start, 'HH:mm'),
            })}
          </Text>
        )}

        <ul className="mt-7 flex flex-col gap-[18px] text-gray-600">
          {event.class && (
            <li className="flex gap-2">
              <MdOutlineClass className="h-5 w-5" />
              <span>{t('appointments.class')}</span>
              <span className="font-medium text-gray-1000">
                {event.class.name}
              </span>
            </li>
          )}
          <li className="flex gap-2">
            <MdOutlineCalendarMonth className="h-5 w-5" />
            <span>{t('appointments.appointmentStart')}</span>
            <span className="font-medium text-gray-1000">
              {format(event.start, "d. MMMM yyyy 'um' HH:mm 'Uhr'", {
                locale: de,
              })}
            </span>
          </li>
          <li className="flex gap-2">
            <MdOutlineCalendarMonth className="h-5 w-5" />
            <span>{t('appointments.appointmentEnd')}</span>
            <span className="font-medium text-gray-1000">
              {format(event.end, "d. MMMM yyyy 'um' HH:mm 'Uhr'", {
                locale: de,
              })}
            </span>
          </li>
          {event.location && (
            <li className="flex gap-2">
              <PiMapPin className="h-5 w-5" />
              <span>{t('appointments.address')}</span>
              <span className="font-medium text-gray-1000">
                {event.location}
              </span>
            </li>
          )}
          {event.vehicles && (
            <li className="flex gap-2">
              <IoCarSportOutline className="h-5 w-5" />
              <span>{t('appointments.vehicle')}</span>
              <span className="font-medium text-gray-1000">
                {event.vehicles.join(', ')}
              </span>
            </li>
          )}
          {event.student && (
            <li className="flex gap-2">
              <AiOutlineUser className="h-5 w-5" />
              <span>{t('appointments.student')}</span>
              <span className="font-medium text-gray-1000">
                {[event.student.first_name, event.student.middle_name, event.student.last_name].filter(Boolean).join(' ')}
              </span>
            </li>
          )}
          {event.instructor && (
            <li className="flex gap-2">
              <PiUserDuotone className="h-5 w-5" />
              {event.type === 'Theoriestunde' ? (
                <span>{t('appointments.theoryInstructor')}</span>
              ) : (
                <span>{t('appointments.drivingInstructor')}</span>
              )}
              <span className="font-medium text-gray-1000">
                {event.instructor}
              </span>
            </li>
          )}
          {/* Price & Units */}
          {event.price !== null && event.price !== undefined && (
            <li className="flex gap-2">
              <PiCurrencyEurBold className="h-5 w-5" />
              <span>{t('appointments.price')}</span>
              <span className="font-medium text-gray-1000">
                {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(event.price)}
                {event.units ? ` (${event.units} ${event.units === 1 ? t('appointments.unit') : t('appointments.units')})` : ''}
              </span>
            </li>
          )}
          {/* Payment Status */}
          {event.status === TrainingAppointmentStatus.COMPLETED && (
            <li className="flex gap-2">
              <PiCreditCardBold className="h-5 w-5" />
              <span>{t('appointments.paymentStatus')}</span>
              <span className="font-medium text-gray-1000">
                {event.isRefunded
                  ? t('appointments.paymentRefunded')
                  : event.isCharged
                    ? t('appointments.paymentCharged')
                    : t('appointments.paymentPending')}
              </span>
            </li>
          )}
          {/* Vehicle Mileage */}
          {event.vehicleMileage && (
            <li className="flex gap-2">
              <PiGaugeBold className="h-5 w-5" />
              <span>{t('appointments.vehicleMileage')}</span>
              <span className="font-medium text-gray-1000">
                {event.vehicleMileage} km
              </span>
            </li>
          )}
          {/* Instructor Notes */}
          {event.instructorNotes && (
            <li className="flex gap-2">
              <PiNotePencilBold className="h-5 w-5" />
              <span>{t('appointments.instructorNotes')}</span>
              <span className="font-medium text-gray-1000">
                {event.instructorNotes}
              </span>
            </li>
          )}
          {/* General Notes */}
          {event.notes && !event.instructorNotes && (
            <li className="flex gap-2">
              <PiNotePencilBold className="h-5 w-5" />
              <span>{t('appointments.notes')}</span>
              <span className="font-medium text-gray-1000">
                {event.notes}
              </span>
            </li>
          )}
          {event.created_at && (
            <li className="flex gap-2">
              <MdOutlineCalendarMonth className="h-5 w-5" />
              <span>{t('appointments.createdAt')}</span>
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
                <span>{t('appointments.updatedAt')}</span>
                <span className="font-medium text-gray-1000">
                  {format(event.updated_at, "d. MMMM yyyy 'um' HH:mm 'Uhr'", {
                    locale: de,
                  })}
                </span>
              </li>
            )}
        </ul>

        {/* Cancellation reason display */}
        {event.status === TrainingAppointmentStatus.CANCELLED &&
          event.cancellationReason && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">
              <div className="flex items-start gap-3">
                <MdOutlineCancel className="h-5 w-5 flex-shrink-0 text-red-600 dark:text-red-400" />
                <div>
                  <Text className="font-medium text-red-800 dark:text-red-100">
                    {t('appointments.cancellationReasonTitle')}
                  </Text>
                  <Text className="mt-1 text-sm text-red-700 dark:text-red-300">
                    {event.cancellationReason}
                  </Text>
                </div>
              </div>
            </div>
          )}

        <div className="mt-5 flex justify-end gap-4 pt-2">
          <Button variant={'outline'} onClick={() => props.closeModal()}>
            {t('appointments.close')}
          </Button>
          {buttonGroupActions.length > 0 && (
            <ButtonGroupComponent
              menuClassName="max-w-[400px]"
              mainButton={mainButton}
              dropdownButtons={dropdownButtons}
              disableDropdown={disableDropdown}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default DetailsEvents;
