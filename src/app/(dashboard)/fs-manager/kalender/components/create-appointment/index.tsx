import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import React, { useRef } from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BsCalendar2Date } from 'react-icons/bs';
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
import { useQuery } from 'react-query';
import { useCommonTranslation } from '@/hooks/use-translation';
import studentApi from '@/data/api/fs-manager/students-api';
import {
  TrainingAppointmentStatus,
  TTrainingAppointment,
} from 'store/fs-manager/types';
import { de } from 'date-fns/locale';
import { CalendarEvent } from '@/types';
import compareObjects from '@/utils/compare-objects';
import { cleanObject } from '@/utils/clean-object';
import { toast as sonner } from 'sonner';
import useEventCalendar from '@/hooks/use-event-calendar';
import { useModal } from '@/app/shared/modal-views/use-modal';
import AlertComponent from '@/components/alert';
import { QUERY_KEYS } from '@/config/query-config';
import { TClass } from '@/data/api/helper/fahrschule/class';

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
  const { openModal, closeModal } = useModal();
  const { t } = useCommonTranslation();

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

  const prevStudentIdRef = useRef<string | undefined>(undefined);

  // Fetch student
  const student = useQuery(
    [QUERY_KEYS.STUDENT, studentId],
    () => (studentId ? studentApi.getOne(studentId) : null),
    {
      onSuccess: (data) => {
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
        }
        prevStudentIdRef.current = studentId;
      },
      onError: () => {
        toast.error(
          'Beim Abrufen der Fahrschülerdaten ist ein Fehler aufgetreten. Versuch es noch einmal.'
        );
      },
      enabled: !!studentId,
      cacheTime: 0,
    }
  );

  const handleSubmit: SubmitHandler<addTestInput> = async (data) => {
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
        let comparedObj = compareObjects(defaultValues, payload);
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
        };

        updateEvent(updatedEvent);

        // Force refetch
        refetchAppointments();

        toast.success('Erfolgreich aktualisiert');

        sonner.success('Benachrichtigung gesendet', {
          description: 'Der Schüler wurde über die Terminänderung informiert.',
          closeButton: true,
        });

        // Close modal
        props.onClose();
      } catch (error) {
        if (isAxiosError(error) && error.status === 409) {
          const appointment: TTrainingAppointment = error.response?.data;
          openModal({
            view: (
              <AlertComponent
                description={`Der Termin überschneidet sich mit einem anderen Termin: ${
                  appointment.type
                } der für den ${format(
                  parseISO(appointment.start),
                  'd.MM.yyyy',
                  {
                    locale: de,
                  }
                )} von ${format(parseISO(appointment.start), 'HH:mm', {
                  locale: de,
                })} bis ${format(parseISO(appointment.end), 'HH:mm', {
                  locale: de,
                })} Uhr angesetzt ist. Wähle einen anderen Termin.`}
                title="Terminüberschneidung"
                cancelButton={{
                  variant: 'solid',
                  color: 'primary',
                  onClick: () => closeModal(),
                  label: t('dialogs.buttons.close'),
                }}
              />
            ),
          });
        }
        // Error with request
        else if (isAxiosError(error) && error.status === 400) {
          const message = error.response?.data.message;
          openModal({
            view: (
              <AlertComponent
                description={message}
                title="Unzulässige Anfrage"
                cancelButton={{
                  variant: 'solid',
                  color: 'primary',
                  onClick: () => closeModal(),
                  label: t('dialogs.buttons.close'),
                }}
              />
            ),
          });
        }
        // Fallback
        else {
          toast.error('Problem bei der Terminbuchung. Erneut versuchen.');
        }
      }
    } else {
      try {
        // Trigger a refetch for students
        await student.refetch();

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
        const appointment = response.data;

        // Create event
        const newEvent: CalendarEvent = {
          status: appointment.status as TrainingAppointmentStatus,
          start: new Date(appointment.start),
          end: new Date(appointment.end),
          title: appointment.type,
          product: appointment.product,
          allDay: false,
          id: appointment.id,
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
        };

        createEvent(newEvent);

        // Display success message
        toast.success('Der Fahrtermin wurde gebucht');

        sonner.success('Email gesendet', {
          description: 'Der Schüler wurde über den Termin informiert.',
          closeButton: true,
        });
        // Close modal
        props.onClose();
      } catch (error) {
        if (isAxiosError(error) && error.status === 409) {
          const appointment: TTrainingAppointment = error.response?.data;
          openModal({
            view: (
              <AlertComponent
                description={`Der Termin überschneidet sich mit einem anderen Termin: ${
                  appointment.type
                } der für den ${format(
                  parseISO(appointment.start),
                  'd.MM.yyyy',
                  {
                    locale: de,
                  }
                )} von ${format(parseISO(appointment.start), 'HH:mm', {
                  locale: de,
                })} bis ${format(parseISO(appointment.end), 'HH:mm', {
                  locale: de,
                })} Uhr angesetzt ist. Wähle einen anderen Termin.`}
                title="Terminüberschneidung"
                cancelButton={{
                  variant: 'solid',
                  color: 'primary',
                  onClick: () => closeModal(),
                  label: t('dialogs.buttons.close'),
                }}
              />
            ),
          });
        }
        // Error with request
        else if (isAxiosError(error) && error.status === 400) {
          const message = error.response?.data.message;
          openModal({
            view: (
              <AlertComponent
                description={message}
                title="Unzulässige Anfrage"
                cancelButton={{
                  variant: 'solid',
                  color: 'primary',
                  onClick: () => closeModal(),
                  label: t('dialogs.buttons.close'),
                }}
              />
            ),
          });
        }
        // Fallback
        else {
          toast.error('Problem bei der Terminbuchung. Erneut versuchen.');
        }
      }
    }
  };

  const isDisabled = Boolean(
    methods.formState.isDirty && methods.formState.isValid
  );

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(handleSubmit)}
        autoComplete="none"
        autoSave="off"
      >
        <div className="flex h-fit min-h-[400px] w-full flex-col items-center justify-start gap-2 ">
          {/* Header */}
          <div className="flex w-full items-center justify-end pb-0">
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
          <SimpleBar className="max-h-[700px] w-full">
            <div className="flex min-h-[400px] w-full max-w-[1000px] flex-col items-center justify-center gap-4 pb-3 text-center">
              <BsCalendar2Date className="text-[3.5rem] text-primary" />
              <h3>
                {props.appointment
                  ? 'Fahrtermin bearbeiten.'
                  : 'Fahrtermin buchen.'}
              </h3>
              <p className="text-default-600 md:max-w-[90%]">
                Nur verfügbare Termine können gebucht werden. Jede weitere
                gebuchte Minute wird als komplette Einheit berechnet.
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
          {/* Footer */}
          <div className="flex w-full items-center justify-end gap-4 border-t-1 border-solid border-gray-300 p-6 pb-3">
            <Button title={t('cancel')} variant="flat" onClick={props.onClose}>
              {t('cancel')}
            </Button>
            <Button
              className={cn(
                `w-auto ${
                  !isDisabled
                    ? 'bg-primary-lighter dark:bg-primary-light'
                    : 'bg-primary'
                } ${isDisabled && 'hover:bg-primary-dark'} dark:text-gray-1000`
              )}
              title={'Buchen'}
              variant="solid"
              type={'submit'} // Automatically set the type based on index
              disabled={!methods.formState.isValid}
              isLoading={
                methods.formState.isSubmitting || methods.formState.isValidating
              }
            >
              Buchen
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default NewAppointmentView;
