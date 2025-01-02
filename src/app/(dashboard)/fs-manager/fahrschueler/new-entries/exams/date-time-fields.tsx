import React from 'react';
import TestBookingCalendar from './calendar';
import TimeSelector from './time-selector';
import SimpleBar from 'simplebar-react';
import { FieldError } from 'rizzui';
import { useFormContext } from 'react-hook-form';
import useTestPlanStore from 'store/fs-manager/test-store';

interface DateTimeFieldsProps {
  selectedDate: Date | null;
  setSelectedDate: (value: Date | null) => void;
  setSelectedTime: (value: Date | null) => void;
  selectedTime: Date | null;
}
const DateTimeFields: React.FC<DateTimeFieldsProps> = (props) => {
  const store = useTestPlanStore();

  const {
    formState: { errors },
    watch,
  } = useFormContext();

  // Available dates for booking
  const availableDates: Date[] = React.useMemo(() => {
    const filterAvailableSeats = store.tests?.filter(
      (test) =>
        test.seats_available > test.seats_booked &&
        new Date(test.date) > new Date()
    );
    return filterAvailableSeats
      ?.filter(
        (test) => test.type?.toLowerCase() === watch('type').toLowerCase()
      )
      .map((test) => new Date(test.date));
  }, [store.tests]);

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
