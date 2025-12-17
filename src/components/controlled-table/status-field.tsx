import { forwardRef } from 'react';
import Select, { SelectBoxProps, SelectOption } from '@/components/ui/select';

const StatusField = forwardRef<HTMLDivElement, SelectBoxProps<SelectOption>>(
  function StatusField(props, ref) {
    return (
      <Select
        ref={ref}
        selectClassName="h-10 min-w-[150px]"
        dropdownClassName="p-1.5 !z-[9999]"
        optionClassName="h-9"
        {...props}
      />
    );
  }
);

export default StatusField;
