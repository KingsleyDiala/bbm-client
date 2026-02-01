'use client';

import { LiaTimesSolid } from 'react-icons/lia';
import { PiWarningCircle } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useSafeBack } from '@/hooks/use-safe-back';
import React from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { BsCalendar2Date } from 'react-icons/bs';
import { AnimatePresence, motion } from 'framer-motion';
import SelectFields from './select-fields';
import SelectFieldsSchema, { addTestInput } from './validatorSchema';
import DateTimeFields from './date-time-fields';
import { useParams, useRouter } from 'next/navigation';
import useTestPlanStore, { ExamStatus } from 'store/fs-manager/test-store';
import { isAxiosError } from 'axios';
import { routes } from '@/config/routes';
import combineDateAndTime from '@/utils/combine-date-time';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useCreditTransactionsTranslation } from '@/hooks/use-translation';
import { useCanBook } from '@/hooks/api/use-credit-transactions';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { TStudent } from 'store/fs-manager/types';
import useStudentStore from 'store/fs-manager/students';
import AlertComponent from '@/components/alert';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCreateStudentExam } from '@/hooks/api/use-student-exams';
import {
  ExamType,
  CreateStudentExamBody,
  TClassEligibility,
} from '@/types/student-exam';
import { EligibilityMessage } from './eligibility-indicator';
import { useAuth } from '@/hooks/use-auth';
import { PERMISSIONS } from '@/data/api/helper/auth';
import { PiShieldWarning } from 'react-icons/pi';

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
  const createExamMutation = useCreateStudentExam();
  const { t } = useCommonTranslation();
  const { t: tCredit } = useCreditTransactionsTranslation();
  const { showError } = useFeedbackModal();
  const studentId = props.student ? props.student.id : params.id?.[0];

  // RBAC permissions - check SCHEDULE_EXAMS permission
  const { can, isLoading: isLoadingPermissions } = useAuth();
  const canScheduleExams = can.hasPermission(PERMISSIONS.SCHEDULE_EXAMS);

  // Check booking eligibility for the student
  const { data: canBookData } = useCanBook(studentId, {
    enabled: !!studentId,
  });

  const isBookingRestricted = canBookData?.canBook === false;
  const restrictionReason = canBookData?.reason;

  const [stepIndex, setStepIndex] = React.useState(0);
  const [direction, setDirection] = React.useState(0); // -1 for left, 1 for right
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = React.useState<Date | null>(null);
  const [selectedEligibility, setSelectedEligibility] = React.useState<
    TClassEligibility | undefined
  >(undefined);
  const [refetchTrigger, setRefetchTrigger] = React.useState(0); // Triggers API refetch when incremented
  const [isApiLoading, setIsApiLoading] = React.useState(true); // Track API loading state for step 2

  const student = studentStore.getStudent(studentId as string);

  // Form setup
  const methods = useForm<addTestInput>({
    resolver: zodResolver(SelectFieldsSchema),
    defaultValues: {
      start_date: undefined,
      time: undefined,
      type: undefined,
      class_id: '',
      instructor: '',
      vehicle: '',
      examiner_name: '',
      notes: '',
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
  const classId = watch('class_id');

  // Memoized disable state for next/submit button
  const isNextDisabled = React.useMemo(() => {
    if (isBookingRestricted) return true;
    if (!classId) return true;
    if (type === ExamType.THEORY) return false;
    if (type === ExamType.PRACTICAL) return !(instructor && vehicle);
    return true;
  }, [type, instructor, vehicle, classId, isBookingRestricted]);

  // Check if selected time slot is eligible for booking
  const isEligible = React.useMemo(() => {
    return selectedEligibility?.canBook !== false;
  }, [selectedEligibility]);

  const isSubmitDisabled = React.useMemo(
    () =>
      isBookingRestricted ||
      isApiLoading ||
      !selectedDate ||
      !selectedTime ||
      !isEligible,
    [isBookingRestricted, isApiLoading, selectedDate, selectedTime, isEligible]
  );

  // Update form values on date/time change
  React.useEffect(() => {
    if (selectedDate) {
      setValue('start_date', selectedDate, { shouldValidate: true });
      setSelectedTime(null);
      setSelectedEligibility(undefined);
      // @ts-ignore
      setValue('time', undefined, { shouldValidate: true });
    }
  }, [selectedDate, setValue]);

  // Reset vehicle/instructor for Theory type
  React.useEffect(() => {
    if (type === ExamType.THEORY) {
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
    // CRITICAL: Only allow submission from step 1 (date/time selection)
    // This prevents accidental form submissions during navigation
    if (stepIndex !== 1) {
      console.warn('Form submission blocked: not on step 1');
      return;
    }

    // Double-check required fields before submission
    if (!selectedDate || !selectedTime) {
      showError(t('forms.validation.required'), {
        title: t('error'),
      });
      return;
    }

    try {
      // Validate that studentId exists
      if (!studentId) {
        showError(t('forms.validation.required'), {
          title: t('error'),
        });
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

      // data.type is already ExamType enum value (THEORY or PRACTICAL)
      const payload: CreateStudentExamBody = {
        class_id: data.class_id,
        exam_type: data.type as ExamType,
        scheduled_date: dateTime.toISOString(),
        test_planner_id: selectedPlan.id,
        examiner_name: data.examiner_name || undefined,
        notes: data.notes || undefined,
      };

      await createExamMutation.mutateAsync({
        studentId: studentId as string,
        data: payload,
      });

      if (props.closeModal) {
        props.closeModal();
      } else {
        router.push(routes.fsManager.students.details(studentId));
      }
    } catch (error) {
      // Extract error message from API response, prioritizing API message
      let errorTitle = t('studentEntries.bookingError');
      let errorDescription = t('studentEntries.bookingErrorDescription');

      if (isAxiosError(error)) {
        const apiMessage =
          error.response?.data?.message ||
          error.response?.data?.msg ||
          error.response?.data?.error;

        if (error.response?.status === 409) {
          errorTitle = t('studentEntries.appointmentConflictTitle');
          errorDescription =
            apiMessage || t('studentEntries.appointmentConflictMessage');
        } else if (apiMessage) {
          // Use API message if available
          errorDescription = apiMessage;
        }
      } else if (error instanceof Error && error.message) {
        errorDescription = error.message;
      }

      // Display error in alert modal
      openModal(
        <AlertComponent
          cancelButton={{
            onClick: closeModal,
            label: t('dialogs.buttons.close'),
            variant: 'solid',
          }}
          description={errorDescription}
          title={errorTitle}
          className="dark:bg-30 p-0"
        />,
        {
          className: 'dark:bg-gray-30',
        }
      );

      console.error('Booking error:', error);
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
    // Trigger a fresh API fetch for available dates when entering step 2
    setRefetchTrigger((prev) => prev + 1);
  };

  // Render header
  const renderHeader = () => (
    <div className="flex w-full flex-shrink-0 items-center justify-end pb-6">
      <Button
        type="button"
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
    <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 pb-6 text-center">
      <BsCalendar2Date className="text-[3.5rem] text-gray-400" />
      <h3 className="text-lg font-semibold">{t('studentEntries.bookExam')}</h3>
      <p className="text-sm text-gray-600">
        {t('studentEntries.examBookingDescription')}
      </p>

      {/* Booking restriction warning */}
      {isBookingRestricted && (
        <div className="flex w-full items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 p-3 text-left dark:border-orange-800 dark:bg-orange-900/20">
          <PiWarningCircle className="h-5 w-5 flex-shrink-0 text-orange-500" />
          <div className="text-sm">
            <p className="font-medium text-orange-800 dark:text-orange-200">
              {tCredit('booking.restricted')}
            </p>
            {restrictionReason && (
              <p className="mt-1 text-orange-600 dark:text-orange-300">
                {restrictionReason}
              </p>
            )}
          </div>
        </div>
      )}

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
            <div className="mt-6 flex flex-col gap-4">
              <div className="flex h-[350px] w-full flex-col overflow-hidden rounded-lg border border-gray-300 md:flex-row">
                <DateTimeFields
                  student={props.student}
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                  selectedTime={selectedTime}
                  setSelectedTime={setSelectedTime}
                  selectedClassId={classId}
                  onEligibilityChange={setSelectedEligibility}
                  onLoadingChange={setIsApiLoading}
                  refetchTrigger={refetchTrigger}
                />
              </div>
              {/* Eligibility warning message */}
              {selectedTime &&
                selectedEligibility &&
                !selectedEligibility.canBook && (
                  <EligibilityMessage eligibility={selectedEligibility} />
                )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );

  // Render footer
  const renderFooter = () => (
    <div className="flex w-full flex-shrink-0 items-center justify-end gap-4 border-t border-gray-300 pt-6">
      <Button
        type="button"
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

  // Safe form submission handler that prevents accidental submissions
  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    // Prevent default form submission behavior first
    e.preventDefault();

    // Only allow submission on step 1 (date/time selection step)
    if (stepIndex !== 1) {
      console.warn('Form submission blocked at form level: not on step 1');
      return;
    }

    // Proceed with React Hook Form's handleSubmit
    handleSubmit(onSubmit)(e);
  };

  // Loading state for permissions
  if (isLoadingPermissions) {
    return (
      <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 rounded-2xl bg-gray-50 p-6 text-center dark:bg-gray-0">
        <p className="text-gray-600">{t('loading')}</p>
      </div>
    );
  }

  // RBAC guard - show permission denied message if user lacks SCHEDULE_EXAMS permission
  if (!canScheduleExams) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl bg-gray-50 p-8 text-center dark:bg-gray-0">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <PiShieldWarning className="h-8 w-8 text-red-600" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          {t('permissions.accessDenied')}
        </h3>
        <p className="mb-6 max-w-md text-sm text-gray-500">
          {t('permissions.noScheduleExamsPermission')}
        </p>
        {props.closeModal && (
          <Button variant="outline" onClick={props.closeModal}>
            {t('dialogs.buttons.close')}
          </Button>
        )}
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleFormSubmit}
        autoComplete="off"
        autoSave="off"
        className="flex max-h-[85vh] min-h-[400px] w-full flex-col overflow-hidden rounded-2xl bg-gray-50 p-6 dark:bg-gray-0"
      >
        {renderHeader()}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {renderBody()}
        </div>
        {renderFooter()}
      </form>
    </FormProvider>
  );
};

export default ExamView;
