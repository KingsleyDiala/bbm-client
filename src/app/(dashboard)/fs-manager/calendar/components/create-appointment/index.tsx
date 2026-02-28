'use client';

import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import React, { useEffect, useRef } from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BsCalendar2Date } from 'react-icons/bs';
import { PiCheckBold } from 'react-icons/pi';
import SelectFields from './form-fields';
import SelectFieldsSchema, { addTestInput } from './validatorSchema';
import {
  CreateDriveAppointment,
  trainingAppointmentsApi,
} from '@/data/api/fs-manager/training-appointments';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import useInvalidateQuery from '@/hooks/use-invalidate-query';
import SimpleBar from 'simplebar-react';
import {
  addMinutes,
  differenceInMinutes,
  format,
  isFuture,
  parseISO,
} from 'date-fns';
import cn from '@/utils/class-names';
import { useQuery } from '@tanstack/react-query';
import { useCommonTranslation } from '@/hooks/use-translation';
import studentApi from '@/data/api/fs-manager/students-api';
import { TrainingAppointmentStatus } from 'store/fs-manager/types';
import { CalendarEvent } from '@/types';
import compareObjects from '@/utils/compare-objects';
import { cleanObject } from '@/utils/clean-object';
import { toast as sonner } from 'sonner';
import useEventCalendar from '@/hooks/use-event-calendar';
import AlertComponent from '@/components/alert';
import { QUERY_KEYS } from '@/config/query-config';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import Spinner from '@/components/ui/spinner';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import useInstructorStore from 'store/fs-manager/instructors';
import { getBranchMismatchWarnings } from '@/utils/branch-warnings';

interface NewAppointmentViewProps {
  startDate: Date;
  endDate: Date;
  selectedInstructor: string;
  onClose: () => void;
  appointment?: CalendarEvent;
  isUpdate?: boolean;
}
const NewAppointmentView: React.FC<NewAppointmentViewProps> = (props) => {
  const refetchAppointments = useInvalidateQuery([
    QUERY_KEYS.INSTRUCTOR_EVENTS,
    props.appointment?.instructorId ?? props.selectedInstructor,
  ]);
  const { updateEvent, createEvent } = useEventCalendar();
  const { openModal, closeModal } = useStackedModal();
  const { t } = useCommonTranslation();
  const { showError, showWarning } = useFeedbackModal();
  const instructorStore = useInstructorStore();

  // Difference in minutes between initial start and end times
  const duration = differenceInMinutes(props.endDate, props.startDate);
  // Round up units. i.e. Any additional minute is automatically counted as a new unit
  const units = Math.ceil(duration / 45);
  // Update end date and time if total minutes is not divisible by 45
  const end =
    duration % 45 !== 0
      ? addMinutes(props.startDate, 45 * units)
      : props.endDate;

  const defaultValues = {
    end: end,
    start: props.startDate,
    product_id: props.appointment?.product?.id ?? undefined,
    instructor: props.appointment?.instructorId ?? props.selectedInstructor,
    vehicle: props.appointment?.vehicle_id
      ? props.appointment.vehicle_id
      : undefined,
    email_invoice:
      props.appointment?.email_invoice === false
        ? props.appointment?.email_invoice
        : true,
    units: props.appointment?.units ?? units,
    student: props.appointment?.student_id ?? undefined,
    class: props.appointment?.class?.id ?? '',
  };

  const methods = useForm<addTestInput>({
    mode: 'onChange',
    resolver: zodResolver(SelectFieldsSchema),
    defaultValues: defaultValues,
    shouldUnregister: false,
  });

  const studentId =
    props.appointment?.student_id ||
    props.appointment?.student?.id ||
    methods.watch('student');

  // Initialize with the appointment's student ID if editing
  const prevStudentIdRef = useRef<string | undefined>(
    props.isUpdate ? studentId : undefined
  );

  // Use refs to track processed data and errors
  const hasShownErrorRef = useRef(false);
  const hasProcessedStudentRef = useRef<string | null>(null);

  // Fetch student
  const student = useQuery({
    queryKey: [QUERY_KEYS.STUDENT, studentId],
    queryFn: () => (studentId ? studentApi.getOne(studentId) : null),
    enabled: !!studentId,
    gcTime: 5 * 60 * 1000, // Cache for 5 minutes
    staleTime: 2 * 60 * 1000, // Consider data fresh for 2 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  // Handle success with useEffect (TanStack Query v5 pattern)
  useEffect(() => {
    const data = student.data;
    if (data && hasProcessedStudentRef.current !== studentId) {
      hasProcessedStudentRef.current = studentId;
      // Only run class logic if not update, or if update and studentId changed
      const studentIdChanged = prevStudentIdRef.current !== studentId;
      if (!props.isUpdate || (props.isUpdate && studentIdChanged)) {
        if (data?.data) {
          if (data.data.classes.length === 1) {
            methods.setValue('class', data.data.classes[0].id, {
              shouldValidate: true,
              shouldDirty: true,
              shouldTouch: true,
            });
          } else {
            methods.setValue('class', '', {
              shouldValidate: true,
              shouldDirty: true,
              shouldTouch: true,
            });
          }
        } else {
          methods.setValue('class', '', {
            shouldValidate: true,
            shouldDirty: true,
            shouldTouch: true,
          });
        }
      } else if (props.isUpdate && !studentIdChanged) {
        // For updates with same student, preserve the existing class value
        const existingClass = props.appointment?.class?.id;
        if (existingClass && !methods.getValues('class')) {
          methods.setValue('class', existingClass, {
            shouldValidate: true,
          });
        }
      }
      prevStudentIdRef.current = studentId;
    }
  }, [
    student.data,
    studentId,
    props.isUpdate,
    props.appointment?.class?.id,
    methods,
  ]);

  // Handle error with useEffect (TanStack Query v5 pattern)
  useEffect(() => {
    if (student.error && !hasShownErrorRef.current) {
      hasShownErrorRef.current = true;
      showError(t('toast.errors.studentDataFetch' as any), {
        title: t('error'),
      });
    }
    if (!student.error) {
      hasShownErrorRef.current = false;
    }
  }, [student.error, showError, t]);

  // Set class value when editing and data is already available (from cache)
  useEffect(() => {
    if (props.isUpdate && props.appointment?.class?.id && student.data?.data) {
      const currentClassValue = methods.getValues('class');
      // Only set if the class field is empty
      if (!currentClassValue) {
        methods.setValue('class', props.appointment.class.id, {
          shouldValidate: true,
        });
      }
    }
  }, [props.isUpdate, props.appointment?.class?.id, student.data, methods]);

  const handleSubmit: SubmitHandler<addTestInput> = async (data) => {
    // Branch mismatch warning check
    const instructorData = instructorStore.getInstructor(
      data.instructor || props.selectedInstructor
    );
    const studentData = student.data?.data;

    const warnings = getBranchMismatchWarnings(
      {
        instructor: instructorData,
        student: studentData,
      },
      t as (key: string, params?: Record<string, unknown>) => string
    );

    if (warnings.length > 0) {
      const confirmed = await new Promise<boolean>((resolve) => {
        showWarning(
          warnings.join('\n\n') + '\n\n' + t('branchWarnings.confirmProceed'),
          {
            title: t('branchWarnings.title'),
            primaryButtonText: t('branchWarnings.proceedAnyway'),
            secondaryButtonText: t('cancel'),
            onPrimaryClick: () => resolve(true),
            onSecondaryClick: () => resolve(false),
          }
        );
      });
      if (!confirmed) return;
    }

    if (!!props.appointment) {
      try {
        // Update appointment

        const payload = {
          start: data.start,
          end: data.end,
          product_id: data.product_id,
          vehicle: data.vehicle,
          instructor: data.instructor,
          units: data.units,
          student: data.student,
          email_invoice: data.email_invoice,
          class: data.class,
        };

        // @ts-ignore
        const comparedObj = compareObjects(defaultValues, payload);
        // Make sure start and end dates are present in the updated object

        // @ts-ignore
        const updatedObj: CreateDriveAppointment = {
          ...comparedObj,
          ...((comparedObj.start || comparedObj.end) && {
            start: payload.start.toISOString(),
            end: payload.end.toISOString(),
          }),
        };

        const cleanedObject = cleanObject(updatedObj);

        const response = await trainingAppointmentsApi.updateDriveAppointment(
          props.appointment.id as string,
          cleanedObject
        );

        const appointment = response.data;

        // Create event
        const updatedEvent: CalendarEvent = {
          status: appointment.status as TrainingAppointmentStatus,
          start: new Date(appointment.start),
          end: new Date(appointment.end),
          title: appointment.type,
          allDay: false,
          id: appointment.id,
          class: appointment.class as TClass,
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
              instructor: [appointment.instructor?.first_name, appointment.instructor?.middle_name, appointment.instructor?.last_name].filter(Boolean).join(' '),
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
        };

        updateEvent(updatedEvent);

        // Force refetch
        refetchAppointments();

        toast.success(t('toast.success.updated'));

        sonner.success(t('appointments.notificationSent'), {
          description: t('appointments.studentNotifiedOfChange'),
          closeButton: true,
        });

        // Close modal
        props.onClose();
      } catch (error) {
        if (isAxiosError(error) && error.status === 409) {
          const message =
            error.response?.data?.message ||
            t('appointments.appointmentConflict');
          openModal(
            <AlertComponent
              description={message}
              title={t('appointments.appointmentConflict')}
              cancelButton={{
                variant: 'solid',
                color: 'primary',
                onClick: () => closeModal(),
                label: t('dialogs.buttons.close'),
              }}
            />,
            {}
          );
        }
        // Error with request
        else if (isAxiosError(error) && error.status === 400) {
          const message = error.response?.data.message;
          openModal(
            <AlertComponent
              description={message}
              title={t('appointments.invalidRequest')}
              cancelButton={{
                variant: 'solid',
                color: 'primary',
                onClick: () => closeModal(),
                label: t('dialogs.buttons.close'),
              }}
            />,
            {}
          );
        }
        // Fallback
        else {
          showError(t('toast.errors.bookingProblem'), { title: t('error') });
        }
      }
    } else {
      try {
        // Create appointment
        const payload: CreateDriveAppointment = {
          start: data.start.toISOString(),
          end: data.end.toISOString(),
          product_id: data.product_id,
          vehicle: data.vehicle,
          instructor: data.instructor,
          units: data.units,
          student: studentId,
          email_invoice: data.email_invoice,
          class: data.class,
        };

        const response =
          await trainingAppointmentsApi.createNewDriveAppointment(payload);

        // API returns data directly, not nested in response.data
        const appointment = response.data || response;

        // Validate response data
        if (
          !appointment ||
          !appointment.id ||
          !appointment.start ||
          !appointment.end
        ) {
          throw new Error('Invalid appointment data received from server');
        }

        // Create event
        const newEvent: CalendarEvent = {
          status: appointment.status as TrainingAppointmentStatus,
          start: new Date(appointment.start),
          end: new Date(appointment.end),
          title: appointment.type || 'Driving Appointment',
          product: appointment.product,
          allDay: false,
          id: appointment.id,
          description: appointment.student
            ? `${appointment.type} mit ${appointment.student.first_name} ${
                appointment.student.last_name
              } um ${format(parseISO(appointment.start), 'HH:mm')} Uhr.`
            : appointment.type,
          type: appointment.type,
          participants: appointment.student
            ? [
                `${appointment.student.first_name} ${appointment.student.last_name}`,
              ]
            : [],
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
              instructor: [appointment.instructor?.first_name, appointment.instructor?.middle_name, appointment.instructor?.last_name].filter(Boolean).join(' '),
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
        };

        createEvent(newEvent);

        // Force refetch
        refetchAppointments();

        // Display success message
        toast.success(t('toast.success.appointmentBooked'));

        sonner.success(t('appointments.emailSent'), {
          description: t('appointments.studentNotifiedOfAppointment'),
          closeButton: true,
        });

        // Close modal
        props.onClose();
      } catch (error) {
        if (isAxiosError(error) && error.status === 409) {
          const message =
            error.response?.data?.message ||
            t('appointments.appointmentConflict');
          openModal(
            <AlertComponent
              description={message}
              title={t('appointments.appointmentConflict')}
              cancelButton={{
                variant: 'solid',
                color: 'primary',
                onClick: () => closeModal(),
                label: t('dialogs.buttons.close'),
              }}
            />,
            {}
          );
        }
        // Error with request
        else if (isAxiosError(error) && error.status === 400) {
          const message = error.response?.data.message;
          openModal(
            <AlertComponent
              description={message}
              title={t('appointments.invalidRequest')}
              cancelButton={{
                variant: 'solid',
                color: 'primary',
                onClick: () => closeModal(),
                label: t('dialogs.buttons.close'),
              }}
            />,
            {}
          );
        }
        // Fallback
        else {
          showError(t('toast.errors.bookingProblem'), { title: t('error') });
        }
      }
    }
  };

  const isDisabled = Boolean(
    methods.formState.isDirty && methods.formState.isValid
  );

  // Check if student data is loading
  const isLoadingStudentData = student.isLoading && !!studentId;

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(handleSubmit)}
        autoComplete="none"
        autoSave="off"
      >
        <div className="relative flex max-h-[85vh] min-h-[400px] w-full flex-col overflow-hidden">
          {/* Loading Overlay */}
          {isLoadingStudentData && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm dark:bg-gray-30/80">
              <div className="flex flex-col items-center gap-3">
                <Spinner size="xl" color="primary" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {t('loading')}
                </p>
              </div>
            </div>
          )}
          {/* Header */}
          <div className="flex w-full flex-shrink-0 items-center justify-end pb-0">
            <Button
              className="dark:text-primary-900"
              title={t('cancel')}
              variant="text"
              onClick={props.onClose}
            >
              <LiaTimesSolid className="cursor-pointer text-[1.6rem] text-gray-900" />
            </Button>
          </div>
          {/* Body */}
          <div className="min-h-0 flex-1 overflow-hidden">
            <SimpleBar className="h-full w-full">
              <div className="flex min-h-[400px] w-full max-w-[1000px] flex-col items-center justify-center gap-4 pb-3 text-center">
                <BsCalendar2Date className="text-[3.5rem] text-primary" />
                <h3>
                  {props.appointment
                    ? t('appointments.editDrivingAppointment')
                    : t('appointments.bookDrivingAppointment')}
                </h3>
                <p className="text-default-600 md:max-w-[90%]">
                  {t('appointments.bookingInfo')}
                </p>

                <div className="w-full">
                  <div className="mt-6 h-fit w-full rounded-lg px-0 py-5">
                    <SelectFields
                      student={student.data?.data}
                      isUpdate={props.isUpdate}
                      start={props.startDate}
                      end={props.endDate}
                      instructorId={props.selectedInstructor}
                    />
                  </div>
                </div>
              </div>
            </SimpleBar>
          </div>
          {/* Footer */}
          <div className="flex w-full flex-shrink-0 items-center justify-between gap-4 border-t-1 border-solid border-gray-300 p-6 pb-3">
            <Button title={t('cancel')} variant="flat" onClick={props.onClose}>
              {t('cancel')}
            </Button>

            <Button
              className={cn(
                'flex items-center gap-2',
                `w-auto ${
                  !isDisabled
                    ? 'bg-primary-lighter dark:bg-primary-light'
                    : 'bg-primary'
                } ${isDisabled && 'hover:bg-primary-dark'} dark:text-gray-1000`
              )}
              title={t('appointments.book')}
              variant="solid"
              type="submit"
              disabled={!methods.formState.isValid}
              isLoading={
                methods.formState.isSubmitting || methods.formState.isValidating
              }
            >
              <PiCheckBold className="h-4 w-4" />
              {props.isUpdate ? t('save') : t('appointments.book')}
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default NewAppointmentView;
