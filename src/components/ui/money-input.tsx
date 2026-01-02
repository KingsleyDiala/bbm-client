import React from 'react';
import { NumberInput, NumberInputProps } from '@heroui/react';
import cn from '@/utils/class-names';

interface GermanMoneyInputProps extends NumberInputProps {}

const MoneyInput: React.FC<GermanMoneyInputProps> = ({
  label = 'Betrag (€)',
  isRequired = false,
  ...props
}) => {
  const classNames = {
    label: cn('!text-gray-600 font-medium z-0', {
      'mt-[10px]': props.labelPlacement === 'outside-left',
    }),
    base: cn('h-fit text-gray-700 rounded-md'),
    selectorIcon: cn(
      'dark:text-gray-700',
      '[&[data-invalid=true]]:text-red-600'
    ),
    value: cn('!text-gray-700', '[&[data-invalid=true]]:text-red-600'),
    innerWrapper: cn('h-10'),
    input: cn(
      'border-none outline-none ring-0 focus:border-none focus:outline-none focus:ring-0',
      '[&[data-focus=true]]:border-none [&[data-focus=true]]:outline-none [&[data-focus=true]]:ring-0'
    ),
    errorMessage: cn('text-red-600 dark:text-red-600 absolute p-0 m-0'),
    inputWrapper: cn(
      'rounded-md hover:!border-primary pl-1 border outline-none ring-0',
      '[&[data-invalid=true]]:!border-red-600 [&[data-invalid=true]]:dark:!border-red-600 [&[data-invalid=true]]:hover:!border-red-600 [&[data-invalid=true]]:dark:hover:!border-red-600 [&[data-invalid=true]]:focus-within:!border-red-600',
      '[&[data-invalid=false]]:border-gray-300 [&[data-invalid=false]]:dark:border-gray-300 [&[data-invalid=false]]:hover:border-primary [&[data-invalid=false]]:dark:hover:border-primary [&[data-invalid=false]]:focus-within:border-primary',
      'focus-within:ring-0 focus-within:outline-none'
    ),
  };

  return (
    <NumberInput
      label={label}
      placeholder="€ 0,00"
      variant="bordered"
      labelPlacement="outside"
      isRequired={isRequired}
      classNames={classNames}
      isInvalid={!!props.errorMessage}
      formatOptions={{
        style: 'currency',
        currency: 'EUR',
      }}
      {...props}
    />
  );
};

export default MoneyInput;
