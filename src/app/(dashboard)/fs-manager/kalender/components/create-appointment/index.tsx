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
import { formatTime } from '@/utils/format-time';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import useInvalidateQuery from '@/hooks/use-invalidate-query';
import { routes } from '@/config/routes';
import SimpleBar from 'simplebar-react';
import useStudentStore from 'store/fs-manager/students';
import combineDateAndTime from '@/utils/combine-date-time';
import { addMinutes, differenceInMinutes, format } from 'date-fns';
import toISODateFormat from '@/utils/to-iso-date-format';
import cn from '@/utils/class-names';

interface NewAppointmentViewProps {
  startDate: Date;
  endDate: Date;
  selectedInstructor: string;
  onClose: () => void;
}
const NewAppointmentView: React.FC<NewAppointmentViewProps> = (props) => {
  const params = useParams();
  const navigate = useRouter();
  const refetchAppointments = useInvalidateQuery(['instructor_events']);
  const studentStore = useStudentStore();

  const [selectedTime] = React.useState<string>('');
  const student = useStudentStore().getStudent(params?.id?.[0]);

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
    mode: 'all',
    resolver: zodResolver(SelectFieldsSchema),
    defaultValues: {
      end: end,
      start: props.startDate,
      type: undefined,
      instructor: props.selectedInstructor,
      vehicle: '',
      email_invoice: true,
      units: units,
    },
  });

  const handleSubmit: SubmitHandler<addTestInput> = async (data) => {
    try {
      const date = format(data.start, 'yyyy-MM-dd');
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
      const updatedStudent =
        await trainingAppointmentsApi.createNewDriveAppointment(payload);
      // Push updated student to store
      studentStore.updateStudent(updatedStudent?.data);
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
              <p>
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
