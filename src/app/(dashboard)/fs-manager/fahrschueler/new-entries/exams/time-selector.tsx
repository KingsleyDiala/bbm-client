import React from 'react';
import {
  RadioGroup,
  useRadio,
  VisuallyHidden,
  RadioProps,
  cn,
} from '@heroui/react';
import useTimeFormat from '@/hooks/use-time-format';
import addTimeSuffix from '@/utils/add-time-surfix';
import { isEmpty } from 'lodash';
import { Empty, Tooltip } from 'rizzui';
import { TTestPlan } from 'store/fs-manager/test-store';
import { TClassEligibility } from '@/types/student-exam';
import { PiCheckCircleFill, PiWarningCircleFill } from 'react-icons/pi';
import { useLocale } from 'next-intl';

interface CustomRadioProps extends RadioProps {
  eligibility?: TClassEligibility;
  isDisabled?: boolean;
}

const CustomRadio = (props: CustomRadioProps) => {
  const { eligibility, isDisabled, ...radioProps } = props;
  const locale = useLocale() as 'de' | 'en';
  const {
    Component,
    children,
    description,
    getBaseProps,
    getInputProps,
    getLabelProps,
    getLabelWrapperProps,
    isSelected,
  } = useRadio(radioProps);

  const canBook = eligibility?.canBook !== false;
  const showWarning = eligibility && !eligibility.canBook;

  const radioContent = (
    <Component
      {...getBaseProps()}
      className={cn(
        'group inline-flex w-full items-center justify-between hover:bg-content2',
        'cursor-pointer gap-4 rounded-md border-1 border-default bg-gray-100 px-4 py-2',
        'data-[selected=true]:border-primary data-[selected=true]:bg-primary',
        isDisabled && 'cursor-not-allowed opacity-50',
        showWarning && !isSelected && 'border-amber-300 bg-amber-50'
      )}
      data-disabled={isDisabled}
    >
      <VisuallyHidden>
        <input {...getInputProps()} disabled={isDisabled} />
      </VisuallyHidden>
      <div
        className="flex flex-1 items-center justify-center"
        {...getLabelWrapperProps()}
      >
        {children && (
          <span
            {...getLabelProps()}
            className={cn(
              'flex items-center justify-center',
              isSelected && '!text-gray-100'
            )}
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
      {eligibility && (
        <span className="shrink-0">
          {canBook ? (
            <PiCheckCircleFill
              className={cn(
                'h-4 w-4',
                isSelected ? 'text-white' : 'text-green-500'
              )}
            />
          ) : (
            <PiWarningCircleFill
              className={cn(
                'h-4 w-4',
                isSelected ? 'text-white' : 'text-amber-500'
              )}
            />
          )}
        </span>
      )}
    </Component>
  );

  // Show tooltip with reasons if not eligible
  if (showWarning && eligibility.reasons.length > 0) {
    return (
      <Tooltip
        content={() => (
          <div className="max-w-xs p-2">
            <p className="mb-1 font-medium text-amber-600">
              {locale === 'de'
                ? 'Buchung eingeschränkt:'
                : 'Booking restricted:'}
            </p>
            <ul className="list-inside list-disc space-y-1 text-sm text-gray-700">
              {eligibility.reasons.map((reason, index) => (
                <li key={index}>{reason}</li>
              ))}
            </ul>
          </div>
        )}
        placement="left"
      >
        {radioContent}
      </Tooltip>
    );
  }

  return radioContent;
};

interface TimeSelectorProps {
  selectedTime: Date | null;
  onSelect: (value: Date) => void | null;
  availableTimes: Date[];
  selectedDate: Date | null;
  setSelectedItem?: (value: Date) => void;
  testPlans?: TTestPlan[];
  selectedClassId?: string;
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

  // Get eligibility for a specific time
  const getEligibilityForTime = React.useCallback(
    (time: Date): TClassEligibility | undefined => {
      if (!props.testPlans || !props.selectedClassId) return undefined;

      const plan = props.testPlans.find(
        (test) => new Date(test.date).getTime() === time.getTime()
      );

      if (!plan?.eligibility) return undefined;

      return plan.eligibility[props.selectedClassId];
    },
    [props.testPlans, props.selectedClassId]
  );

  return (
    <RadioGroup
      value={formatTime(props.selectedTime) ?? ''}
      onChange={(e) => {
        const getFullDateAndTime = availableTimesFromSelectedDate.filter(
          (d) => formatTime(d) === e.target.value
        );
        if (getFullDateAndTime.length > 0) {
          props.onSelect(getFullDateAndTime[0]);
        }
      }}
    >
      {isEmpty(availableTimesFromSelectedDate) ? (
        <Empty />
      ) : (
        availableTimesFromSelectedDate.map((item, index) => {
          const eligibility = getEligibilityForTime(item);
          return (
            <CustomRadio
              key={index}
              value={formatTime(item)}
              eligibility={eligibility}
            >
              <p className="text-center text-[1rem] font-[400]">
                {addTimeSuffix(formatTime(item), 'Uhr')}
              </p>
            </CustomRadio>
          );
        })
      )}
    </RadioGroup>
  );
};

export default TimeSelector;
