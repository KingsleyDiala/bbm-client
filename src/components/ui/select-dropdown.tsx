import type { SelectOption } from './select';
import { Select as NextUiSelect, SelectItem } from '@nextui-org/react';
import cn from 'classnames';

interface SelectProps {
  options: SelectOption[];
  label: string;
  name: string;
  errorMessage: any;
  value: string;
  onChange: (value: string[]) => void;
  placeholder?: string;
  variant?: 'bordered' | 'flat' | 'faded' | 'underlined' | undefined;
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'full' | undefined;
  labelPlacement?: 'outside' | 'outside-left' | 'inside' | undefined;
  className?: string;
  returnType?: 'string' | 'array';
  scrollShadow?: boolean;
}

const optionClasses = {
  base: 'text-gray-900 relative cursor-pointer select-none text-sm dark:hover:bg-gray-50',
  notFound:
    'relative cursor-default select-none text-center text-gray-500 whitespace-nowrap',
  color: {
    DEFAULT: 'text-gray-900 bg-gray-100',
    primary: 'text-primary-dark bg-primary-lighter',
    secondary: 'text-secondary-dark bg-secondary-lighter',
    danger: 'text-red-dark bg-red-lighter',
    info: 'text-blue-dark bg-blue-lighter',
    success: 'text-green-dark bg-green-lighter',
    warning: 'text-orange-dark bg-orange-lighter',
  },
  size: {
    sm: 'px-2 py-1 text-xs h-8 leading-[32px]',
    DEFAULT: 'px-3 py-2 text-sm h-10 leading-[40px]',
    lg: 'px-4 py-2 text-base h-12 leading-[48px]',
    xl: 'px-5 py-2.5 text-base h-14 leading-[56px]',
  },
};

export default function Select({
  options,
  label,
  name,
  errorMessage,
  value,
  onChange,
  placeholder = 'Auswählen',
  variant = 'bordered',
  labelPlacement = 'outside',
  className,
  radius = 'sm',
  returnType = 'array',
  scrollShadow = false,
}: SelectProps) {
  return (
    <NextUiSelect
      scrollShadowProps={{
        isEnabled: scrollShadow,
      }}
      name={name}
      className={`w-full ${className} h-11`}
      classNames={{
        label: 'opacity-80 dark:opacity-60 z-0',
        base: 'h-fit-content',
        popoverContent: 'rounded-md bg-white dark:bg-gray-100',
        trigger: ` ${
          errorMessage
            ? 'dark:border-red-600 border-red-600 border-1 dark:hover:border-red-600 hover:border-red-600'
            : 'hover:border-[1.5px] hover:border-gray-900 border-1 dark:border-1 dark:border-gray-300'
        }`,
        errorMessage: 'text-red-600 dark:text-red-600',
      }}
      listboxProps={{
        itemClasses: {
          base: [
            'rounded-md h-10',
            'dark:data-[hover=true]:bg-default-50',
            'data-[selected=true]:bg-default-100',
            'dark:data-[selected=true]:bg-default-50',
          ],
          title: 'dark:text-gray-650',
        },
      }}
      value={value}
      labelPlacement={labelPlacement}
      label={label}
      onChange={(e) =>
        returnType === 'array'
          ? onChange(e.target.value.split(','))
          : // @ts-ignore
            onChange(e.target.value)
      }
      aria-label={label}
      placeholder={placeholder}
      errorMessage={errorMessage}
      variant={variant}
      radius={radius}
      disabledKeys={['not-found']}
    >
      {options.length === 0 ? (
        <SelectItem
          key={'not-found'}
          className={cn(
            optionClasses.notFound,
            optionClasses.size.DEFAULT,
            'h-16'
          )}
        >
          Nichts gefunden.
        </SelectItem>
      ) : (
        options
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.name}
            </SelectItem>
          ))
      )}
    </NextUiSelect>
  );
}
