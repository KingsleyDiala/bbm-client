import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';
import React from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { BsCalendar2Date } from 'react-icons/bs';
import { AnimatePresence, motion } from 'framer-motion';
import SelectFields from './select-fields';
import SelectFieldsSchema, { addTestInput } from './validatorSchema';
import { TrainingTestType } from '../../../pruefungsplaner/[[...id]]/form-default-values';
import DateTimeFields from './date-time-fields';
import {
  TrainingAppointmentApiBody,
  trainingAppointmentsApi,
} from '@/data/api/fs-manager/training-appointments';
import { useParams, useRouter } from 'next/navigation';
import useTestPlanStore from 'store/fs-manager/test-store';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import useInvalidateQuery from '@/hooks/use-invalidate-query';
import { routes } from '@/config/routes';
import { cleanObject } from '@/utils/clean-object';
import combineDateAndTime from '@/utils/combine-date-time';
import { toast as sonner } from 'sonner';

export const appointmentDataSchema = z.object({
  date: z.date().refine((value) => value !== null, 'Please select a date'),
  time: z.string().min(1, 'Time is required'),
});

interface ViewProps {}
const ExamView: React.FC<ViewProps> = () => {
  const safeBack = useSafeBack();
  const [index, setIndex] = React.useState<number>(0);
  const [direction, setDirection] = React.useState(0); // -1 for left, 1 for right
  const params = useParams();
  const testPlanStore = useTestPlanStore();
  const navigate = useRouter();
  const refetchAppointments = useInvalidateQuery(['students']);

  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = React.useState<Date | null>(null);

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0.7,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
    }),
  };

  const methods = useForm<addTestInput>({
    resolver: zodResolver(SelectFieldsSchema),
    defaultValues: {
      start_date: undefined,
      time: undefined,
      type: undefined,
      instructor: '',
      vehicle: '',
    },
  });

  const type = methods.watch('type');
  const vehicle = methods.watch('vehicle');
  const instructor = methods.watch('instructor');
  const studentId = params.id?.[0];

  const disable: boolean = React.useMemo(() => {
    if (
      (type === TrainingTestType.Practical && instructor && vehicle) ||
      type === TrainingTestType.Theory
    ) {
      return false;
    } else return true;
  }, [type, instructor, vehicle]);

  // Set form date value when values changes
  React.useEffect(() => {
    if (selectedDate) {
      methods.setValue('start_date', selectedDate, {
        shouldValidate: true,
      });
      setSelectedTime(null);
      // @ts-ignore
      methods.setValue('time', undefined, {
        shouldValidate: true,
      });
    }
  }, [selectedDate]);

  // Reset form values when appointment type has been changed
  React.useEffect(() => {
    if (type === TrainingTestType.Theory) {
      methods.setValue('vehicle', undefined, { shouldValidate: true });
      methods.setValue('instructor', undefined, { shouldValidate: true });
    }
  }, [type]);

  // Set form time value when values changes
  React.useEffect(() => {
    if (selectedTime) {
      methods.setValue('time', selectedTime, {
        shouldValidate: true,
      });
    }
  }, [selectedTime]);

  const handleSubmit: SubmitHandler<addTestInput> = async (data) => {
    try {
      const dateTime = combineDateAndTime(
        new Date(data.start_date),
        new Date(data.time)
      );

      const selectedPlan = testPlanStore.tests.filter(
        (t) => t.date === data.time.toISOString()
      );

      const payload: TrainingAppointmentApiBody = {
        start: dateTime.toISOString(),
        type: data.type,
        vehicle: data.vehicle,
        instructor: data.instructor,
        student: studentId,
        test_info: selectedPlan[0].id,
        email_invoice: true, // TODO add a checkbox
        units: 1,
      };

      await trainingAppointmentsApi.create(cleanObject(payload));
      // Refetch appointments
      refetchAppointments();
      // Display success message
      toast.success('Erfolgreich gebucht');
      // Push to details view
      navigate.push(routes.fsManager.fahrschueler.details(params.id[0]));
    } catch (error) {
      if (isAxiosError(error) && error.status === 409) {
        sonner.warning('Terminkonflikt', {
          description: error.response?.data.message ?? error.message,
          closeButton: true,
        });
      } else {
        toast.error('Problem bei der Terminbuchung. Erneut versuchen.');
        console.log(error);
      }
    }
  };

  const handleBackOrCancel = () => {
    if (index === 0) {
      safeBack(); // Navigate back to a safe location
    } else {
      setIndex(0);
      setDirection(-1);
    }
  };

  const handleNext = () => {
    setIndex(1);
    setDirection(1);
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
          <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 px-6 pb-6 text-center">
            <BsCalendar2Date className="text-[3.5rem] text-gray-400" />
            <h3>Prüfungstermin buchen.</h3>
            <p>
              Nur verfügbare Termine können gebucht werden. Nicht verfügbare
              Termine werden durchgestrichen.
            </p>
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={index}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.1, ease: 'easeInOut' }}
                className=" w-full overflow-hidden"
              >
                {index === 0 ? (
                  <div className="mt-6 flex h-fit w-full flex-col overflow-hidden rounded-lg p-5 md:flex-row">
                    <SelectFields />
                  </div>
                ) : (
                  <div className="mt-6 flex h-[350px] w-full flex-col overflow-hidden rounded-lg border border-gray-300 md:flex-row">
                    <DateTimeFields
                      selectedDate={selectedDate}
                      setSelectedDate={setSelectedDate}
                      selectedTime={selectedTime}
                      setSelectedTime={setSelectedTime}
                    />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          {/* Footer */}
          <div className="flex w-full items-center justify-end gap-4 border-t-1 border-solid border-gray-300 p-6">
            <Button
              title="Abbrechen"
              variant="flat"
              onClick={handleBackOrCancel}
            >
              {index === 0 ? 'Abbrechen' : 'Zurück'}
            </Button>
            <Button
              className="bg-primary hover:bg-primary-dark active:!bg-primary-dark dark:text-primary-900"
              title={index === 0 ? 'Weiter' : 'Buchen'}
              variant="solid"
              type={index === 0 ? 'button' : 'submit'} // Automatically set the type based on index
              disabled={
                index === 0 ? disable : !Boolean(selectedDate && selectedTime)
              }
              isLoading={index === 1 && methods.formState.isSubmitting}
              onClick={(e) => {
                if (index === 0) {
                  e.preventDefault(); // Ensure the button on step 0 doesn't submit the form
                  setIndex(1);
                  setDirection(1);
                  handleNext();
                }
              }}
            >
              {index === 0 ? 'Weiter' : 'Buchen'}
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default ExamView;
