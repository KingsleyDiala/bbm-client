import cn from '@/utils/class-names';
import { Checkbox } from '@heroui/react';
import React from 'react';

interface CheckboxComponentProps {
  checked?: boolean;
  onChange?: (value: boolean) => void;
  value?: boolean;
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** Accessibility label for screen readers (not displayed visually) */
  label?: string;
  'aria-label'?: string;
  /** Visible label text displayed next to checkbox */
  visibleLabel?: string;
  isDisabled?: boolean;
  className?: string;
  variant?: 'flat' | 'solid';
}
const CheckboxComponent: React.FC<CheckboxComponentProps> = (props) => {
  const ariaLabel = props['aria-label'] || props.label || props.visibleLabel;

  return (
    <Checkbox
      onValueChange={props.onChange}
      aria-label={ariaLabel}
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
      {props.visibleLabel}
    </Checkbox>
  );
};

export default CheckboxComponent;
