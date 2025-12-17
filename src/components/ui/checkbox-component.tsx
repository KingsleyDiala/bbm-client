import cn from '@/utils/class-names';
import { Checkbox } from '@heroui/react';
import React from 'react';

interface CheckboxComponentProps {
  checked: boolean;
  onChange?: (value: boolean) => void;
  value: boolean;
  size?: 'sm' | 'md' | 'lg' | undefined;
  label?: string;
  isDisabled?: boolean;
  className?: string;
}
const CheckboxComponent: React.FC<CheckboxComponentProps> = (props) => {
  return (
    <Checkbox
      onValueChange={props.onChange}
      aria-label={props.label}
      size={props.size ?? 'md'}
      isSelected={props.checked}
      radius="none"
      color="primary"
      isDisabled={props.isDisabled}
      classNames={{
        base: cn('p-0', props.className),
        wrapper: cn('rounded-[4px] overflow-hidden'),
      }}
    >
      {props.label}
    </Checkbox>
  );
};

export default CheckboxComponent;
