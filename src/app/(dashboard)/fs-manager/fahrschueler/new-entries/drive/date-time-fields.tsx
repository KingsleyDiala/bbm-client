import React from 'react';
import TimeSelector from './time-selector';
import SimpleBar from 'simplebar-react';
import { FieldError } from 'rizzui';
import { useFormContext } from 'react-hook-form';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import DriveBookingCalendar from './calendar';
import instructorApi, {
  IInstructorAvailableDays,
} from '@/data/api/fs-manager/instructor-api';
import { format } from 'date-fns';
import {
  useCommonTranslation,
  useFormsTranslation,
} from '@/hooks/use-translation';

interface DateTimeFieldsProps {
  selectedDate: Date | null;
  setSelectedDate: (value: Date | null) => void;
  setSelectedTime: (value: string) => void;
  selectedTime: string | null;
}

const DateTimeFields: React.FC<DateTimeFieldsProps> = (props) => {
  const { t } = useCommonTranslation();
  const { t: formsT } = useFormsTranslation();
  const [times, setTimes] = React.useState<string[]>([]);
  const [days, setDays] = React.useState<IInstructorAvailableDays[]>([]);

  const {
    formState: { errors },
    watch,
    setValue,
  } = useFormContext();

  const selectedDate = watch('start_date');
  const selectedInstructor = watch('instructor');

  async function fetchAvailableTimes(params?: any) {
    try {
      const times = await instructorApi.getAvailableTimes(
        selectedInstructor,
        params
      );
      return setTimes(times.data);
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data.message ??
            error.response?.data.msg ??
            formsT('validation.fetchAvailableTimes')
        );
      } else {
        toast.error(formsT('validation.fetchAvailableTimes'));
      }
    }
  }

  async function getAvailableDays(instructor_id: string) {
    try {
      const response = await instructorApi.getAvailableDays(instructor_id);
      setDays(response.data);
    } catch (error) {
      toast.error(formsT('validation.fetchAvailableDays'));
    }
  }

  React.useEffect(() => {
    if (selectedInstructor && selectedDate) {
      const fullDate = format(new Date(selectedDate), 'yyyy-MM-dd');
      fetchAvailableTimes({ date: new Date(fullDate).toISOString() });
    }
    if (selectedInstructor) getAvailableDays(selectedInstructor);
  }, [selectedDate, selectedInstructor]);

  // Available dates for booking

  React.useEffect(() => {
    setValue('time', props.selectedTime, { shouldValidate: true });
  }, [props.selectedTime]);

  const availableTimes = React.useMemo(() => {
    return times
      ? times.map((time) => ({
          value: time,
          label: time,
          disabled: false,
        }))
      : [];
  }, [times]);

  return (
    <div className="flex flex-col items-center justify-center md:flex-row">
      <DriveBookingCalendar
        instructor_id={selectedInstructor}
        value={props.selectedDate}
        onChange={props.setSelectedDate}
        availableDays={days}
      />
      <div className="flex w-fit items-center justify-center gap-5">
        {/* Start time */}
        <div className="flex !w-[300px] shrink-0 flex-col gap-3 md:w-72 md:border-s">
          <h4 className="px-5 text-start text-base font-semibold text-gray-700 md:pt-5">
            {t('forms.labels.time')}
          </h4>
          <SimpleBar
            className={`${
              errors.time?.message ? 'h-[255px]' : 'mb-5 h-[280px]'
            } w-full px-3`}
          >
            <TimeSelector
              availableTimes={availableTimes}
              selectedTime={props.selectedTime}
              setSelectedTime={(e) => props.setSelectedTime(e)}
              selectedDate={props.selectedDate}
            />
          </SimpleBar>
          {errors.time && (
            <FieldError
              error={errors.time?.message as string}
              className="mb-3 px-5"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default DateTimeFields;
