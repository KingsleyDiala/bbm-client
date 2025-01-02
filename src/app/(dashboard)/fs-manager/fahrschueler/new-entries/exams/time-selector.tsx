import React from 'react';
import {
  RadioGroup,
  useRadio,
  VisuallyHidden,
  RadioProps,
  cn,
} from '@nextui-org/react';
import useTimeFormat from '@/hooks/use-time-format';
import addTimeSuffix from '@/utils/add-time-surfix';
import { isEmpty } from 'lodash';
import { Empty } from 'rizzui';

const CustomRadio = (props: RadioProps) => {
  const {
    Component,
    children,
    description,
    getBaseProps,
    getInputProps,
    getLabelProps,
    getLabelWrapperProps,
    isSelected,
  } = useRadio(props);

  return (
    <Component
      {...getBaseProps()}
      className={cn(
        'group inline-flex w-full items-center justify-center hover:bg-content2',
        'cursor-pointer gap-4 rounded-md border-1 border-default bg-gray-100 px-4 py-2 text-center dark:hover:border-primary dark:hover:bg-gray-50',
        ' data-[selected=true]:border-primary data-[selected=true]:bg-primary'
      )}
    >
      <VisuallyHidden>
        <input {...getInputProps()} />
      </VisuallyHidden>
      <div className="text-center" {...getLabelWrapperProps()}>
        {children && (
          <span
            {...getLabelProps()}
            className={`flex items-center justify-center ${
              isSelected && '!text-gray-100 dark:!text-gray-900'
            }`}
          >
            {children}
          </span>
        )}
        {description && (
          <span className={`text-[0.9rem] text-gray-600 opacity-70`}>
            {description}
          </span>
        )}
      </div>
    </Component>
  );
};

interface TimeSelectorProps {
  selectedTime: Date | null;
  onSelect: (value: Date) => void | null;
  availableTimes: Date[];
  selectedDate: Date | null;
  setSelectedItem?: (value: Date) => void;
}

const TimeSelector: React.FC<TimeSelectorProps> = (props) => {
  const formatTime = useTimeFormat();

  // Get all available time from selected date
  const availableTimesFromSelectedDate: Date[] = React.useMemo(() => {
    const date = props.selectedDate && new Date(props.selectedDate);
    if (!date) return [];
    const availableTimes = props.availableTimes.filter(
      (date) =>
        date.toLocaleDateString() === props.selectedDate?.toLocaleDateString()
    );
    return availableTimes;
  }, [props.selectedDate, props.availableTimes]);

  return (
    <RadioGroup
      value={formatTime(props.selectedTime) ?? ''}
      onChange={(e) => {
        const getFullDateAndTime = availableTimesFromSelectedDate.filter(
          (d) => formatTime(d) === e.target.value
        );
        props.onSelect(getFullDateAndTime[0]);
      }}
    >
      {isEmpty(availableTimesFromSelectedDate) ? (
        <Empty />
      ) : (
        availableTimesFromSelectedDate.map((item, index) => (
          <CustomRadio key={index} value={formatTime(item)}>
            <p className="text-center text-[1rem] font-[400]">
              {addTimeSuffix(formatTime(item), 'Uhr')}
            </p>
          </CustomRadio>
        ))
      )}
    </RadioGroup>
  );
};

export default TimeSelector;
