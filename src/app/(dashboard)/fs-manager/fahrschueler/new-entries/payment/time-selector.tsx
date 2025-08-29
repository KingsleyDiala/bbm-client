import React from 'react';
import {
  RadioGroup,
  useRadio,
  VisuallyHidden,
  RadioProps,
  cn,
} from '@heroui/react';
import addTimeSuffix from '@/utils/add-time-surfix';
import { isEmpty } from 'lodash';
import { Empty } from 'rizzui';
import { useLocale } from 'next-intl';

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
  selectedTime: string | null;
  setSelectedTime: (value: string) => void | null;
  availableTimes: {
    value: string;
    label: string;
    disabled: boolean;
  }[];
  selectedDate: Date | null;
  setSelectedItem?: (value: Date) => void;
}

const TimeSelector: React.FC<TimeSelectorProps> = (props) => {
  const locale = useLocale();

  return (
    <RadioGroup
      value={props.selectedTime ?? ''}
      onChange={(e) => {
        props.setSelectedTime(e.target.value);
      }}
    >
      {isEmpty(props.availableTimes) ? (
        <Empty />
      ) : (
        props.availableTimes.map((item, index) => (
          <CustomRadio
            isDisabled={item.disabled}
            key={index}
            value={item.value}
          >
            <p className="text-center text-[1rem] font-[400]">
              {addTimeSuffix(item.value, locale === 'de' ? 'Uhr' : '')}
            </p>
          </CustomRadio>
        ))
      )}
    </RadioGroup>
  );
};

export default TimeSelector;
