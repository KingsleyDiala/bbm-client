import React, { useRef } from 'react';
import TestBookingCalendar from './calendar';
import TimeSelector from './time-selector';
import SimpleBar from 'simplebar-react';
import { FieldError } from 'rizzui';
import { useFormContext } from 'react-hook-form';
import useTestPlanStore, { TTestPlan } from 'store/fs-manager/test-store';
import testsPlanApi from '@/data/api/fs-manager/test-planner-api';
import { useParams } from 'next/navigation';
import { isAxiosError } from 'axios';
import { useQuery } from '@tanstack/react-query';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import { QUERY_KEYS } from '@/config/query-config';
import {
  useCommonTranslation,
  useFormsTranslation,
} from '@/hooks/use-translation';
import { TClassEligibility } from '@/types/student-exam';

interface DateTimeFieldsProps {
  selectedDate: Date | null;
  setSelectedDate: (value: Date | null) => void;
  setSelectedTime: (value: Date | null) => void;
  selectedTime: Date | null;
  student?: TStudent;
  selectedClassId?: string;
  onEligibilityChange?: (eligibility: TClassEligibility | undefined) => void;
  onLoadingChange?: (isLoading: boolean) => void; // Notify parent of API loading state
  refetchTrigger?: number; // Incremented to trigger refetch when navigating back to this step
}
const DateTimeFields: React.FC<DateTimeFieldsProps> = (props) => {
  const { t } = useCommonTranslation();
  const { t: formsT } = useFormsTranslation();
  const { showError } = useFeedbackModal();
  const params = useParams();
  const [testPlans, setTestPlans] = React.useState<TTestPlan[]>([]);
  const store = useTestPlanStore();
  const studentId = props.student ? props.student.id : params.id?.[0];

  const {
    formState: { errors },
    watch,
  } = useFormContext();

  const selectedClassId = props.selectedClassId || watch('class_id');

  async function fetchAvailableTests() {
    return await testsPlanApi.getAvailablePlans({
      student_id: studentId,
      include_eligibility: true,
    });
  }

  // Use ref to track if error toast has been shown
  const hasShownErrorRef = useRef(false);
  const hasProcessedDataRef = useRef<string | null>(null);

  const queryExams = useQuery({
    queryKey: [
      QUERY_KEYS.AVAILABLE_EXAMS,
      studentId,
      'with-eligibility',
      props.refetchTrigger,
    ],
    queryFn: fetchAvailableTests,
    enabled: !!studentId,
    refetchInterval: 60 * 1000,
  });

  // Handle success with useEffect (TanStack Query v5 pattern)
  React.useEffect(() => {
    const data = queryExams.data;
    if (data && hasProcessedDataRef.current !== JSON.stringify(data.data)) {
      hasProcessedDataRef.current = JSON.stringify(data.data);
      // Update test at the store if tests exist
      // Else add new test to store
      data.data.forEach((test: TTestPlan) => {
        const storedTest = store.getTest(test.id);
        if (!storedTest) {
          store.addTest(test);
        } else {
          store.updateTest(test);
        }
      });
      // Set test to be displayed
      setTestPlans(data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryExams.data]);

  // Handle error with useEffect (TanStack Query v5 pattern)
  React.useEffect(() => {
    if (queryExams.error && !hasShownErrorRef.current) {
      hasShownErrorRef.current = true;
      const error = queryExams.error;
      if (isAxiosError(error)) {
        showError(
          error.response?.data.message ??
            error.response?.data.msg ??
            formsT('validation.fetchAvailableAppointments'),
          { title: t('error') }
        );
      } else {
        showError(formsT('validation.fetchAvailableAppointments'), {
          title: t('error'),
        });
      }
    }
    if (!queryExams.error) {
      hasShownErrorRef.current = false;
    }
  }, [queryExams.error, formsT, showError, t]);

  // Get eligibility for selected time slot
  const getSelectedTimeEligibility = React.useCallback(():
    | TClassEligibility
    | undefined => {
    if (!props.selectedTime || !selectedClassId) return undefined;

    const selectedPlan = testPlans.find(
      (test) => new Date(test.date).getTime() === props.selectedTime?.getTime()
    );

    if (!selectedPlan?.eligibility) return undefined;

    return selectedPlan.eligibility[selectedClassId];
  }, [props.selectedTime, selectedClassId, testPlans]);

  // Notify parent of eligibility changes
  React.useEffect(() => {
    if (props.onEligibilityChange) {
      props.onEligibilityChange(getSelectedTimeEligibility());
    }
  }, [props.selectedTime, selectedClassId, testPlans]);

  // Notify parent of loading state changes
  React.useEffect(() => {
    if (props.onLoadingChange) {
      props.onLoadingChange(queryExams.isLoading || queryExams.isFetching);
    }
  }, [queryExams.isLoading, queryExams.isFetching, props.onLoadingChange]);

  // Available dates for booking (show all with seats, eligibility shown in time selector)
  const availableDates: Date[] = React.useMemo(() => {
    // Filter tests that still have open seats available
    const filterAvailableSeats = testPlans?.filter(
      (test) =>
        test.seats_available > test.seats_booked &&
        new Date(test.date) > new Date()
    );
    return filterAvailableSeats
      ?.filter(
        (test) => test.type?.toLowerCase() === watch('type').toLowerCase()
      )
      .map((test) => new Date(test.date));
  }, [testPlans, watch('type')]);

  return (
    <>
      <TestBookingCalendar
        isLoading={queryExams.isLoading}
        value={props.selectedDate}
        onChange={props.setSelectedDate}
        availableDates={availableDates}
      />
      <div className="flex !w-[300px] shrink-0 flex-col gap-3 md:w-72 md:border-s">
        <h4 className="px-5 text-start text-base font-semibold text-gray-700 md:pt-5">
          {t('forms.labels.time')}
        </h4>
        <SimpleBar className={cn('mb-5 h-[280px] w-full px-3')}>
          {queryExams.isLoading ? (
            <div
              className={cn(
                'm-0 flex min-h-[240px] w-full items-center justify-center bg-transparent shadow-none'
              )}
            >
              <LoadingSpinner />
            </div>
          ) : (
            <TimeSelector
              availableTimes={availableDates}
              selectedTime={props.selectedTime}
              onSelect={props.setSelectedTime}
              selectedDate={props.selectedDate}
              testPlans={testPlans}
              selectedClassId={selectedClassId}
            />
          )}
        </SimpleBar>
        {errors.time && (
          <FieldError
            error={errors.time?.message as string}
            className="px-5 pb-5"
          />
        )}
      </div>
    </>
  );
};

export default DateTimeFields;
