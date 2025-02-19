import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import React from 'react';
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
import { addMinutes, differenceInMinutes, format, parseISO } from 'date-fns';
import cn from '@/utils/class-names';
import { useQuery } from 'react-query';
import studentApi from '@/data/api/fs-manager/students-api';
import { useAlertDialog } from '@/hooks/use-alert-dialog';
import { TTrainingAppointment } from 'store/fs-manager/types';
import { de } from 'date-fns/locale';

interface NewAppointmentViewProps {
  startDate: Date;
  endDate: Date;
  selectedInstructor: string;
  onClose: () => void;
}
const NewAppointmentView: React.FC<NewAppointmentViewProps> = (props) => {
  const refetchAppointments = useInvalidateQuery([
    'instructor_events',
    props.selectedInstructor,
  ]);
  const { showDialog } = useAlertDialog();

  // Difference in minutes between initial start and end times
  const duration = differenceInMinutes(props.endDate, props.startDate);
  // Round up units. i.e. Any additional minute is automatically counted as a new unit
  const units = Math.ceil(duration / 45);
  // Update end date and time if total minutes is not divisible by 45
  const end =
    duration % 45 !== 0
      ? addMinutes(props.startDate, 45 * units)
      : props.endDate;

  const methods = useForm<addTestInput>({
    mode: 'onChange',
    resolver: zodResolver(SelectFieldsSchema),
    defaultValues: {
      end: end,
      start: props.startDate,
      type: undefined,
      instructor: props.selectedInstructor,
      vehicle: '',
      email_invoice: true,
      units: units,
      student: undefined,
    },
  });

  const studentId = methods.watch('student');

  // Fetch student
  const student = useQuery(
    ['student', studentId],
    () => (studentId ? studentApi.getOne(studentId) : null),
    {
      onError: () => {
        toast.error(
          'Beim Abrufen der Fahrschülerdaten ist ein Fehler aufgetreten. Versuch es noch einmal.'
        );
      },
      enabled: !!studentId, // 👈 Prevents fetching if studentId is null/undefined
    }
  );

  const handleSubmit: SubmitHandler<addTestInput> = async (data) => {
    try {
      // Trigger a refetch for students
      await student.refetch();

      const payload: CreateDriveAppointment = {
        start: data.start.toISOString(),
        end: data.end.toISOString(),
        type: data.type,
        vehicle: data.vehicle,
        instructor: data.instructor,
        units: data.units,
        student: studentId,
        email_invoice: data.email_invoice,
        class: student.data?.data.classes?.[0].id as string, // TODO: Fix this in the instance where student has multiple class
      };

      await trainingAppointmentsApi.createNewDriveAppointment(payload);
      // Force refetch
      refetchAppointments();
      // Display success message
      toast.success('Erfolgreich gebucht');
      // Close modal
      props.onClose();
    } catch (error) {
      if (isAxiosError(error) && error.status === 409) {
        const appointment: TTrainingAppointment = error.response?.data;
        showDialog({
          title: 'Terminüberschneidung',
          action: {
            text: 'Schließen',
            onClick: () => null,
          },
          description: `Der Termin überschneidet sich mit einem anderen Termin: ${
            appointment.type
          } der für den ${format(parseISO(appointment.start), 'd.MM.yyyy', {
            locale: de,
          })} von ${format(parseISO(appointment.start), 'HH:mm', {
            locale: de,
          })} bis ${format(parseISO(appointment.end), 'HH:mm', {
            locale: de,
          })} Uhr angesetzt ist. Wähle einen anderen Termin.`,
        });
      } else {
        toast.error('Problem bei der Terminbuchung. Erneut versuchen.');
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
              title="Abbrechen"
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
              <h3>Fahrtermin buchen.</h3>
              <p className="text-default-600 md:max-w-[90%]">
                Nur verfügbare Termine können gebucht werden. Jede weitere
                gebuchte Minute wird als komplette Einheit berechnet.
              </p>
              <div className="w-full">
                <div className="mt-6 h-fit w-full rounded-lg px-0 py-5">
                  <SelectFields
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
            <Button title="Abbrechen" variant="flat" onClick={props.onClose}>
              Abbrechen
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
