'use client';

import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';
import React from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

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
import useTestPlanStore, { ExamStatus } from 'store/fs-manager/test-store';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import useInvalidateQuery from '@/hooks/use-invalidate-query';
import { routes } from '@/config/routes';
import { cleanObject } from '@/utils/clean-object';
import combineDateAndTime from '@/utils/combine-date-time';
import { useCommonTranslation } from '@/hooks/use-translation';
import { toast as sonner } from 'sonner';
import { TStudent } from 'store/fs-manager/types';
import useStudentStore from 'store/fs-manager/students';
import AlertComponent from '@/components/alert';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { QUERY_KEYS } from '@/config/query-config';

// Form schema (assumed from validatorSchema.ts)
export const appointmentDataSchema = SelectFieldsSchema;

interface ExamViewProps {
  student?: TStudent;
  closeModal?: () => void;
}

// Animation variants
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

const ExamView: React.FC<ExamViewProps> = (props) => {
  const safeBack = useSafeBack();
  const router = useRouter();
  const params = useParams();
  const testPlanStore = useTestPlanStore();
  const studentStore = useStudentStore();
  const { openModal, closeModal } = useStackedModal();
  const refetchAppointments = useInvalidateQuery([QUERY_KEYS.STUDENTS]);
  const { t } = useCommonTranslation();
  const studentId = props.student ? props.student.id : params.id?.[0];

  const [stepIndex, setStepIndex] = React.useState(0);
  const [direction, setDirection] = React.useState(0); // -1 for left, 1 for right
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = React.useState<Date | null>(null);

  const student = studentStore.getStudent(studentId as string);

  // Form setup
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

  const {
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;
  const type = watch('type');
  const vehicle = watch('vehicle');
  const instructor = watch('instructor');

  // Memoized disable state for next/submit button
  const isNextDisabled = React.useMemo(() => {
    if (type === TrainingTestType.Theory) return false;
    if (type === TrainingTestType.Practical) return !(instructor && vehicle);
    return true;
  }, [type, instructor, vehicle]);

  const isSubmitDisabled = React.useMemo(
    () => !selectedDate || !selectedTime,
    [selectedDate, selectedTime]
  );

  // Update form values on date/time change
  React.useEffect(() => {
    if (selectedDate) {
      setValue('start_date', selectedDate, { shouldValidate: true });
      setSelectedTime(null);
      // @ts-ignore
      setValue('time', undefined, { shouldValidate: true });
    }
  }, [selectedDate, setValue]);

  // Reset vehicle/instructor for Theory type
  React.useEffect(() => {
    if (type === TrainingTestType.Theory) {
      setValue('vehicle', undefined, { shouldValidate: true });
      setValue('instructor', undefined, { shouldValidate: true });
    }
  }, [type, setValue]);

  // Update form time value
  React.useEffect(() => {
    if (selectedTime) {
      setValue('time', selectedTime, { shouldValidate: true });
    }
  }, [selectedTime, setValue]);

  // Form submission
  const onSubmit: SubmitHandler<addTestInput> = async (data) => {
    try {
      // Validate that studentId exists
      if (!studentId) {
        toast.error(t('forms.validation.required'));
        return;
      }

      const dateTime = combineDateAndTime(
        new Date(data.start_date),
        new Date(data.time)
      );
      const selectedPlan = testPlanStore.tests.find(
        (t) => t.date === data.time.toISOString()
      );

      if (!selectedPlan) {
        throw new Error('No matching test plan found');
      }

      const payload: TrainingAppointmentApiBody = {
        start: dateTime.toISOString(),
        type: data.type,
        vehicle: data.vehicle,
        instructor: data.instructor,
        student: studentId,
        test_info: selectedPlan.id,
        email_invoice: true, // TODO: Add checkbox for user control
        units: 1,
      };

      await trainingAppointmentsApi.create(cleanObject(payload));
      await refetchAppointments();
      toast.success(t('studentEntries.successfullyBooked'));

      if (props.closeModal) {
        props.closeModal();
      } else {
        router.push(routes.fsManager.fahrschueler.details(studentId));
      }
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        sonner.warning(t('studentEntries.appointmentConflictTitle'), {
          description:
            error.response?.data.message ??
            t('studentEntries.appointmentConflictMessage'),
          closeButton: true,
        });
      } else {
        toast.error(t('studentEntries.bookingError'));
        console.error('Booking error:', error);
      }
    }
  };

  React.useEffect(() => {
    if (
      studentId &&
      student &&
      student.tests.some((test) => test.status === ExamStatus.SCHEDULED)
    ) {
      openModal(
        <AlertComponent
          cancelButton={{
            onClick: () => closeModal(),
            label: t('dialogs.buttons.close'),
            variant: 'solid',
          }}
          description={t('studentEntries.pendingExamDescription')}
          title={t('studentEntries.pendingExamTitle')}
          className="dark:bg-30 p-0"
        />,
        {
          className: 'dark:bg-gray-30',
        }
      );
    }
  }, [studentId, student, student?.tests]);
  // Navigation handlers
  const handleBackOrCancel = () => {
    if (stepIndex === 0) {
      props.closeModal ? props.closeModal() : safeBack();
    } else {
      setStepIndex(0);
      setDirection(-1);
    }
  };

  const handleNext = () => {
    setStepIndex(1);
    setDirection(1);
  };

  // Render header
  const renderHeader = () => (
    <div className="flex w-full items-center justify-end p-6 pb-0">
      <Button
        className="text-gray-900"
        title={t('cancel')}
        variant="text"
        onClick={() => (props.closeModal ? props.closeModal() : safeBack())}
        aria-label="Close modal"
      >
        <LiaTimesSolid className="h-6 w-6 cursor-pointer" />
      </Button>
    </div>
  );

  // Render body
  const renderBody = () => (
    <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 px-6 pb-6 text-center">
      <BsCalendar2Date className="text-[3.5rem] text-gray-400" />
      <h3 className="text-lg font-semibold">{t('studentEntries.bookExam')}</h3>
      <p className="text-sm text-gray-600">
        {t('studentEntries.examBookingDescription')}
      </p>
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={stepIndex}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.1, ease: 'easeInOut' }}
          className="w-full overflow-hidden"
        >
          {stepIndex === 0 ? (
            <div className="mt-6 flex h-fit w-full flex-col overflow-hidden rounded-lg p-5 md:flex-row">
              <SelectFields student={props.student} />
            </div>
          ) : (
            <div className="mt-6 flex h-[350px] w-full flex-col overflow-hidden rounded-lg border border-gray-300 md:flex-row">
              <DateTimeFields
                student={props.student}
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
  );

  // Render footer
  const renderFooter = () => (
    <div className="flex w-full items-center justify-end gap-4 border-t border-gray-300 p-6">
      <Button
        title={
          stepIndex === 0
            ? t('dialogs.buttons.cancel')
            : t('dialogs.buttons.back')
        }
        variant="outline"
        onClick={handleBackOrCancel}
        aria-label={stepIndex === 0 ? 'Cancel' : 'Go back'}
      >
        {stepIndex === 0
          ? t('dialogs.buttons.cancel')
          : t('dialogs.buttons.back')}
      </Button>
      <Button
        className=" text-white"
        title={
          stepIndex === 0
            ? t('dialogs.buttons.next')
            : t('dialogs.buttons.book')
        }
        variant="solid"
        color="primary"
        type={stepIndex === 0 ? 'button' : 'submit'}
        disabled={stepIndex === 0 ? isNextDisabled : isSubmitDisabled}
        isLoading={stepIndex === 1 && isSubmitting}
        onClick={stepIndex === 0 ? handleNext : undefined}
        aria-label={stepIndex === 0 ? 'Next step' : 'Book appointment'}
      >
        {stepIndex === 0
          ? t('dialogs.buttons.next')
          : t('dialogs.buttons.book')}
      </Button>
    </div>
  );

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        autoComplete="off"
        autoSave="off"
        className="flex h-fit min-h-[400px] w-full flex-col items-center justify-start gap-2 rounded-2xl bg-gray-50 dark:bg-gray-0"
      >
        {renderHeader()}
        {renderBody()}
        {renderFooter()}
      </form>
    </FormProvider>
  );
};

export default ExamView;
