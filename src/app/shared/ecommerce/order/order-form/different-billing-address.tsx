import { Controller, useFormContext, useWatch } from 'react-hook-form';
import CheckboxComponent from '@/components/ui/checkbox-component';

interface DifferentBillingAddressProps {
  className?: string;
}

export default function DifferentBillingAddress({}: DifferentBillingAddressProps) {
  const { control } = useFormContext();

  // @ts-ignore
  const sameShippingAddress = useWatch({
    control,
    name: 'sameShippingAddress',
  });

  return (
    <Controller
      name="sameShippingAddress"
      control={control}
      render={({ field: { value, onChange } }) => (
        <CheckboxComponent
          checked={value}
          value={value}
          onChange={(checked: boolean) => onChange(checked)}
          label="Shipping Address is the same as Billing Address"
        />
        // <RadioGroup
        //   value={value}
        //   setValue={onChange}
        //   className={cn('col-span-2 flex flex-col space-y-5 pt-1', className)}
        // >
        //   <Radio
        //     label="Shipping Address is the same as Billing Address"
        //     value="yes"
        //     inputClassName="dark:checked:!bg-gray-200 dark:checked:!border-gray-200 dark:focus:ring-gray-200 dark:focus:ring-offset-gray-0"
        //   />
        //   <Radio
        //     label="Different Shipping Address"
        //     value="no"
        //     inputClassName="dark:checked:!bg-gray-200 dark:checked:!border-gray-200 dark:focus:ring-gray-200 dark:focus:ring-offset-gray-0"
        //   />
        // </RadioGroup>
      )}
    />
  );
}
