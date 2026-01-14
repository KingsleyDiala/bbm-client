import cn from '@/utils/class-names';
import { Checkbox } from '@heroui/react';
import React, { forwardRef } from 'react';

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

const CheckboxComponent = forwardRef<HTMLInputElement, CheckboxComponentProps>(
  (props, ref) => {
    const ariaLabel = props['aria-label'] || props.label || props.visibleLabel;

    return (
      <Checkbox
        ref={ref}
        onValueChange={props.onChange}
        aria-label={ariaLabel}
        size={props.size ?? 'md'}
        isSelected={props.checked}
        radius="none"
        color="primary"
        isDisabled={props.isDisabled}
        classNames={{
          base: cn('p-0', props.className),
          wrapper: cn(
            'rounded-[4px] overflow-hidden',
            '!ring-0 !ring-offset-0 !outline-none',
            'after:!ring-0 after:!border-0 after:!shadow-none',
            'before:!ring-0 before:!shadow-none',
            'group-data-[hover=true]:before:!bg-transparent',
            'group-data-[hover=true]:!ring-0',
            'group-data-[focus-visible=true]:!ring-0 group-data-[focus-visible=true]:!ring-offset-0',
            'focus-visible:!ring-0 focus-visible:!ring-offset-0',
            'hover:!ring-0'
          ),
        }}
      >
        {props.visibleLabel}
      </Checkbox>
    );
  }
);

CheckboxComponent.displayName = 'CheckboxComponent';

export default CheckboxComponent;
