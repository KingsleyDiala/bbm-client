import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';
import React from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BsCalendar2Date } from 'react-icons/bs';
import SelectFields from './select-fields';
import SelectFieldsSchema, {
  AddTestInput as addTestInput,
} from './validatorSchema';
import {
  CreateDriveAppointment,
  trainingAppointmentsApi,
} from '@/data/api/fs-manager/training-appointments';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import useInvalidateQuery from '@/hooks/use-invalidate-query';
import { routes } from '@/config/routes';
import SimpleBar from 'simplebar-react';
import useStudentStore from 'store/fs-manager/students';
import studentApi from '@/data/api/fs-manager/students-api';
import cn from '@/utils/class-names';
import { TStudent, TTrainingAppointment } from 'store/fs-manager/types';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast as sonner } from 'sonner';

interface ViewProps {
  closeModal?: VoidFunction;
  student?: TStudent;
}
const DriveView: React.FC<ViewProps> = (props) => {
  const safeBack = useSafeBack();
  const params = useParams();
  const navigate = useRouter();
  const refetchAppointments = useInvalidateQuery(['students']);
  const studentStore = useStudentStore();
  const id = props.student?.id ?? params?.id?.[0];

  const student = useStudentStore().getStudent(id);

  const methods = useForm<addTestInput>({
    mode: 'all',
    reValidateMode: 'onSubmit',
    resolver: zodResolver(SelectFieldsSchema),
    defaultValues: {
      start: undefined,
      end: undefined,
      type: undefined,
      instructor: undefined,
      vehicle: undefined,
      email_invoice: true,
      date: new Date(),
    },
  });

  const handleSubmit: SubmitHandler<addTestInput> = async (data) => {
    try {
      const start = new Date(
        data.date.getFullYear(),
        data.date.getMonth(),
        data.date.getDate(),
        data.start.getHours(),
        data.start.getMinutes(),
        data.start.getSeconds()
      );
      const end = new Date(
        data.date.getFullYear(),
        data.date.getMonth(),
        data.date.getDate(),
        data.end.getHours(),
        data.end.getMinutes(),
        data.end.getSeconds()
      );
      const payload: CreateDriveAppointment = {
        start: start.toISOString(),
        end: end.toISOString(),
        type: data.type,
        units: data.units,
        vehicle: data.vehicle,
        instructor: data.instructor,
        student: id,
        email_invoice: data.email_invoice,
        class: student?.classes?.[0].id as string, // TODO: Fix this in the instance where student has multiple class
      };

      await trainingAppointmentsApi.createNewDriveAppointment(payload);

      const students = await studentApi.getAll();

      studentStore.setStudents(students.data);
      // Force refetch
      refetchAppointments();
      // Display success message
      toast.success('Erfolgreich gebucht');
      // Push to details view
      navigate.push(routes.fsManager.fahrschueler.details(id));
    } catch (error) {
      if (isAxiosError(error) && error.status === 409) {
        const appointment: TTrainingAppointment = error.response?.data;
        sonner.warning('Terminüberschneidung', {
          description: `Der Termin überschneidet sich mit einem anderen Termin: ${
            appointment.type
          } der für den ${format(parseISO(appointment.start), 'd.MM.yyyy', {
            locale: de,
          })} von ${format(parseISO(appointment.start), 'HH:mm', {
            locale: de,
          })} bis ${format(parseISO(appointment.end), 'HH:mm', {
            locale: de,
          })} Uhr angesetzt ist. Wähle einen anderen Termin.`,
          closeButton: true,
        });
      } else {
        sonner.error('Terminbuchung-Fehler', {
          description: 'Problem bei der Terminbuchung. Erneut versuchen.',
          closeButton: true,
        });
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
        <div className="flex h-fit min-h-[400px] w-full flex-col items-center justify-start gap-2 rounded-2xl bg-gray-50 dark:bg-gray-50">
          {/* Header */}
          <div className="flex w-full items-center justify-end p-6 pb-0">
            <Button
              className="dark:text-primary-900"
              title="Abbrechen"
              variant="text"
              onClick={() =>
                props.closeModal ? props.closeModal() : safeBack()
              }
            >
              <LiaTimesSolid className="cursor-pointer text-[1.6rem] text-gray-900" />
            </Button>
          </div>
          {/* Body */}
          <SimpleBar className="max-h-[700px] w-full">
            <div className="flex min-h-[400px] w-full  flex-col items-center justify-center gap-4 px-6 pb-6 text-center">
              <BsCalendar2Date className="text-[3.5rem] text-gray-400" />
              <h3>Fahrtermin buchen.</h3>
              <p>
                Nur verfügbare Termine können gebucht werden. Nicht verfügbare
                Tage werden durchgestrichen.
              </p>
              <div className="mt-6 h-fit w-full rounded-lg px-0 py-5">
                <SelectFields student={props.student} />
              </div>
            </div>
          </SimpleBar>
          {/* Footer */}
          <div className="flex w-full items-center justify-end gap-4 border-t-1 border-solid border-gray-300 p-6">
            <Button
              title="Abbrechen"
              variant="flat"
              onClick={() =>
                props.closeModal ? props.closeModal() : safeBack()
              }
            >
              Abbrechen
            </Button>
            <Button
              title={'Buchen'}
              variant="solid"
              type={'submit'} // Automatically set the type based on index
              disabled={!methods.formState.isValid}
              isLoading={
                methods.formState.isSubmitting || methods.formState.isValidating
              }
              className={cn(
                `w-auto ${
                  !isDisabled
                    ? 'bg-primary-lighter dark:bg-primary-light'
                    : 'bg-primary'
                } ${isDisabled && 'hover:bg-primary-dark'} dark:text-gray-1000`
              )}
            >
              Buchen
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default DriveView;
