import React from 'react';
import TestBookingCalendar from './calendar';
import TimeSelector from './time-selector';
import SimpleBar from 'simplebar-react';
import { FieldError } from 'rizzui';
import { useFormContext } from 'react-hook-form';
import { TTestPlan } from 'store/fs-manager/test-store';
import testsPlanApi from '@/data/api/fs-manager/test-planner-api';
import { useParams } from 'next/navigation';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';

interface DateTimeFieldsProps {
  selectedDate: Date | null;
  setSelectedDate: (value: Date | null) => void;
  setSelectedTime: (value: Date | null) => void;
  selectedTime: Date | null;
}
const DateTimeFields: React.FC<DateTimeFieldsProps> = (props) => {
  const params = useParams();
  const [testPlans, setTestPlans] = React.useState<TTestPlan[]>([]);

  const {
    formState: { errors },
    watch,
  } = useFormContext();

  async function fetchAvailableTests(params?: any) {
    try {
      const plans = await testsPlanApi.getAvailablePlans(params);
      return setTestPlans(plans.data);
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data.message ??
            error.response?.data.msg ??
            'Fehler beim Abrufen verfügbarer Termine.'
        );
      } else {
        toast.error('Fehler beim Abrufen verfügbarer Termine.');
      }
    }
  }

  React.useEffect(() => {
    if (params.id?.[0]) fetchAvailableTests({ student_id: params.id?.[0] });
  }, []);

  // Available dates for booking
  const availableDates: Date[] = React.useMemo(() => {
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
  }, [testPlans]);

  return (
    <>
      <TestBookingCalendar
        value={props.selectedDate}
        onChange={props.setSelectedDate}
        availableDates={availableDates}
      />
      <div className="flex !w-[300px] shrink-0 flex-col gap-3 md:w-72 md:border-s">
        <h4 className="px-5 text-start text-base font-semibold text-gray-700 md:pt-5">
          Uhrzeit
        </h4>
        <SimpleBar className="mb-5 h-[280px] w-full px-3">
          <TimeSelector
            availableTimes={availableDates}
            selectedTime={props.selectedTime}
            onSelect={props.setSelectedTime}
            selectedDate={props.selectedDate}
          />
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
