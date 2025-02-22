import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';
import React from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BsCalendar2Date } from 'react-icons/bs';
import SelectFields from './select-fields';
import SelectFieldsSchema, { addTestInput } from './validatorSchema';
import DateTimeFields from './date-time-fields';
import {
  CreateDriveAppointment,
  trainingAppointmentsApi,
} from '@/data/api/fs-manager/training-appointments';
import { formatTime } from '@/utils/format-time';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import useInvalidateQuery from '@/hooks/use-invalidate-query';
import { routes } from '@/config/routes';
import SimpleBar from 'simplebar-react';
import useStudentStore from 'store/fs-manager/students';
import combineDateAndTime from '@/utils/combine-date-time';
import { format } from 'date-fns';
import toISODateFormat from '@/utils/to-iso-date-format';
import studentApi from '@/data/api/fs-manager/students-api';

export const appointmentDataSchema = z.object({
  date: z.date().refine((value) => value !== null, 'Please select a date'),
  time: z.string().min(1, 'Time is required'),
});

interface ViewProps {}
const DriveView: React.FC<ViewProps> = () => {
  const safeBack = useSafeBack();
  const params = useParams();
  const navigate = useRouter();
  const refetchAppointments = useInvalidateQuery(['students']);
  const studentStore = useStudentStore();

  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = React.useState<string>('');
  const student = useStudentStore().getStudent(params?.id?.[0]);

  const methods = useForm<addTestInput>({
    mode: 'onSubmit',
    reValidateMode: 'onSubmit',
    resolver: zodResolver(SelectFieldsSchema),
    defaultValues: {
      start_date: undefined,
      time: undefined,
      type: undefined,
      instructor:
        student?.driving_instructors?.length === 1
          ? student.driving_instructors[0].id
          : '',
      vehicle: '',
      email_invoice: true,
    },
  });

  // Set form date value when values changes
  React.useEffect(() => {
    if (selectedDate) {
      methods.setValue('start_date', selectedDate, {
        shouldValidate: true,
      });
      // Set time to empty string
      setSelectedTime('');
      methods.setValue('time', '');
    }
  }, [selectedDate]);

  const handleSubmit: SubmitHandler<addTestInput> = async (data) => {
    try {
      const date = format(data.start_date, 'yyyy-MM-dd');
      // Combine date and time to create a single date object
      const start = combineDateAndTime(
        new Date(date),
        formatTime(selectedTime).timeDate
      );

      const payload: CreateDriveAppointment = {
        start: toISODateFormat(start),
        type: data.type,
        vehicle: data.vehicle,
        instructor: data.instructor,
        units: data.units,
        student: params.id[0],
        email_invoice: data.email_invoice,
        class: student?.classes?.[0].id as string, // TODO: Fix this in the instance where student has multiple class
      };

      await trainingAppointmentsApi.createNewDriveAppointment(payload);

      const students = await studentApi.getAll();

      studentStore.setStudents(students.data);
      // Force refetch
      refetchAppointments();
      // Display success message
      toast.success('Erfolgreich');
      // Push to details view
      navigate.push(routes.fsManager.fahrschueler.details(params.id[0]));
    } catch (error) {
      if (isAxiosError(error) && error.status === 409) {
        toast.error(
          error.response?.data.msg ??
            error.response?.data.message ??
            error.message
        );
      } else {
        toast.error('Problem bei der Terminbuchung. Erneut versuchen.');
      }
    }
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(handleSubmit)}
        autoComplete="none"
        autoSave="off"
      >
        <div className="flex h-fit min-h-[400px] w-full flex-col items-center justify-start gap-2 bg-gray-50 dark:bg-gray-100">
          {/* Header */}
          <div className="flex w-full items-center justify-end p-6 pb-0">
            <Button
              className="dark:text-primary-900"
              title="Abbrechen"
              variant="text"
              onClick={safeBack}
            >
              <LiaTimesSolid className="cursor-pointer text-[1.6rem] text-gray-900" />
            </Button>
          </div>
          {/* Body */}
          <SimpleBar className="max-h-[700px] w-full">
            <div className="flex min-h-[400px] w-full max-w-[1000px] flex-col items-center justify-center gap-4 px-6 pb-6 text-center">
              <BsCalendar2Date className="text-[3.5rem] text-gray-400" />
              <h3>Fahrtermin buchen.</h3>
              <p>
                Nur verfügbare Termine können gebucht werden. Nicht verfügbare
                Tage werden durchgestrichen.
              </p>
              <div className="w-full">
                <div className="mt-6 h-fit w-full rounded-lg px-0 py-5">
                  <SelectFields />
                </div>
                <div className="mt-6 flex h-[350px] w-full flex-col overflow-hidden rounded-lg border border-gray-300 md:flex-row">
                  <DateTimeFields
                    selectedDate={selectedDate}
                    setSelectedDate={(value) => setSelectedDate(value)}
                    selectedTime={selectedTime}
                    setSelectedTime={(value) => setSelectedTime(value)}
                  />
                </div>
              </div>
            </div>
          </SimpleBar>
          {/* Footer */}
          <div className="flex w-full items-center justify-end gap-4 border-t-1 border-solid border-gray-300 p-6">
            <Button title="Abbrechen" variant="flat" onClick={safeBack}>
              Abbrechen
            </Button>
            <Button
              className="bg-primary hover:bg-primary-dark active:!bg-primary-dark dark:text-primary-900"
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

export default DriveView;
