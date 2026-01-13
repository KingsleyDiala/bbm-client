import type { SelectOption } from './select';
import {
  Select as NextUiSelect,
  SelectItem,
  SelectSection,
  Chip,
  Avatar,
  SelectedItems,
} from '@heroui/react';
import type { SelectProps as NextUiSelectProps } from '@heroui/react';
import cn from 'classnames';
import { useMemo, useCallback, ChangeEvent, useState } from 'react';
import { isEmpty } from 'lodash';
import { cleanArray } from '@/utils/clean-array';
import SelectLoader from '../loader/select-loader';
import { HiOutlineSelector } from 'react-icons/hi';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { useCommonTranslation } from '@/hooks/use-translation';

type ReturnType = 'string' | 'array' | 'number' | 'arrayOfNumbers';

export interface SelectProps
  extends Omit<NextUiSelectProps, 'onChange' | 'children' | 'value'> {
  options: SelectOption[];
  label?: string;
  name: string;
  errorMessage?: string;
  value?: string | string[] | number | number[];
  onChange: (value: string | string[] | number | number[] | null) => void;
  onBlur?: () => void; // Added for RHF compatibility
  placeholder?: string;
  variant?: 'bordered' | 'flat' | 'faded' | 'underlined';
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  labelPlacement?: 'outside' | 'outside-left' | 'inside';
  className?: string;
  returnType?: ReturnType;
  scrollShadow?: boolean;
  withSection?: boolean;
  defaultSelectedKeys?: string[] | number[];
  withChips?: boolean;
  wrap?: boolean;
  withCheckBox?: boolean;
  emptyMessage?: string;
  isReadOnly?: boolean;
  userSelect?: boolean;
}

// Utility to normalize value to string array
const normalizeKeys = (
  value: SelectProps['value'],
  options: SelectOption[],
  returnType: ReturnType
): string[] => {
  if (!value || isEmpty(value)) return [];

  const isOptionValid = (val: string | number) =>
    options.some((opt) => opt.value.toString() === val.toString());

  if (typeof value === 'string') return isOptionValid(value) ? [value] : [];
  if (typeof value === 'number') {
    const strValue = value.toString();
    return returnType === 'number' && isOptionValid(value) ? [strValue] : [];
  }
  if (Array.isArray(value)) {
    const validKeys = value
      // @ts-ignore
      .filter((v) => isOptionValid(v))
      .map((v) => v.toString());
    return returnType === 'arrayOfNumbers' || returnType === 'array'
      ? validKeys
      : [];
  }
  return [];
};

const optionClasses = {
  base: 'text-gray-900 relative cursor-pointer select-none text-sm dark:hover:bg-gray-50',
  notFound:
    'relative cursor-default select-none text-center text-gray-500 whitespace-nowrap',
  size: { DEFAULT: 'px-3 py-2 text-sm h-10 leading-[40px]' },
};

export default function Select({
  options,
  errorMessage,
  onChange,
  onBlur,
  placeholder,
  variant = 'bordered',
  labelPlacement = 'outside',
  className,
  radius = 'sm',
  returnType = 'array',
  scrollShadow = false,
  withSection = false,
  defaultSelectedKeys,
  withChips = false,
  wrap = false,
  withCheckBox = false,
  value,
  label,
  name,
  emptyMessage,
  isReadOnly = false,
  userSelect = false,
  ...props
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useCommonTranslation();

  // Set default values using translations
  const finalPlaceholder = placeholder || t('select');
  const finalEmptyMessage = emptyMessage || t('emptyStates.noItemsFound');

  // Memoize sorted options
  const sortedOptions = useMemo(() => {
    return withSection
      ? options
      : [...options].sort((a, b) =>
          (a.name ?? a.label).localeCompare(b.name ?? b.label)
        );
  }, [options, withSection]);

  // Memoize grouped options for sections
  const groupedOptions = useMemo(() => {
    if (!withSection) return null;
    const groups = sortedOptions.reduce(
      (acc, option) => {
        const category = option.category || '';
        // @ts-ignore
        acc[category] = acc[category] || [];
        // @ts-ignore
        acc[category].push(option);
        return acc;
      },
      {} as Record<string, SelectOption[]>
    );
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [sortedOptions, withSection]);

  // Normalize selected keys
  const selectedKeys = useMemo(() => {
    if (defaultSelectedKeys && defaultSelectedKeys.length > options.length) {
      return [];
    } else {
      return normalizeKeys(
        value ?? defaultSelectedKeys,
        sortedOptions,
        returnType
      );
    }
  }, [value, defaultSelectedKeys, sortedOptions, returnType]);

  // Memoize onChange handler
  const handleOnChange = useCallback(
    (e: ChangeEvent<HTMLSelectElement>) => {
      const rawValue = e.target.value;
      let parsedValue: string | string[] | number | number[] | null;

      switch (returnType) {
        case 'string':
          parsedValue = rawValue;
          break;
        case 'number':
          parsedValue = rawValue ? parseInt(rawValue, 10) : null;
          break;
        case 'array':
          parsedValue = rawValue ? rawValue.split(',') : [];
          break;
        case 'arrayOfNumbers':
          parsedValue = rawValue
            ? rawValue
                .split(',')
                .map(Number)
                .filter((num) => !isNaN(num))
            : [];
          break;
        default:
          parsedValue = rawValue;
      }
      onChange(parsedValue);
    },
    [onChange, returnType]
  );

  // Memoize renderValue for chips
  const renderValue = useMemo(
    () =>
      withChips
        ? (items: SelectedItems<any>) => (
            <div
              className={cn('flex items-center gap-2', { 'flex-wrap': wrap })}
            >
              {items.map((item) => (
                <Chip key={item.key}>{item.textValue}</Chip>
              ))}
            </div>
          )
        : undefined,
    [withChips, wrap]
  );

  // Custom onBlur handler to prevent premature validation
  const handleBlur = useCallback(() => {
    if (!isOpen) {
      onBlur?.(); // Only trigger onBlur when dropdown is closed
    }
  }, [isOpen, onBlur]);

  // Validate inputs early
  if (defaultSelectedKeys && !Array.isArray(defaultSelectedKeys)) {
    console.warn(`${label ?? name}: defaultSelectedKeys must be an array`);
    return <SelectLoader label={label} />;
  }

  // Memoize classNames
  const classNames = {
    label: cn('!text-gray-900 z-auto', {
      'mt-[10px]': labelPlacement === 'outside-left',
    }),
    base: cn('h-fit text-gray-600'),
    selectorIcon: cn(
      'dark:text-gray-600 text-black',
      errorMessage && '!text-red-600'
    ),
    popoverContent: cn(
      'rounded-xl bg-white dark:border-1 dark:border-gray-200 dark:bg-gray-0 drop-shadow-xl'
    ),
    value: cn('!text-gray-700', errorMessage && '!text-red-600'),
    innerWrapper: cn('h-10'),
    trigger: cn(
      'focus:!border-primary',
      errorMessage
        ? 'dark:!border-red-600 dark:border-1 !border-red-600 border-1 dark:hover:border-red-600 hover:border-red-600'
        : `hover:border-[1.5px] hover:!border-primary border-1 dark:border-1 dark:border-gray-300 ${
            isOpen && '!border-primary !border-2'
          }`
    ),
    errorMessage: cn('text-red-600 dark:text-red-600 absolute p-0 m-0'),
    helperWrapper: cn('py-0'),
  };

  return (
    <NextUiSelect
      {...props}
      label={label}
      aria-label={name || label || finalPlaceholder}
      scrollShadowProps={{ isEnabled: scrollShadow }}
      selectorIcon={<HiOutlineSelector />}
      className={cn(className)}
      classNames={classNames}
      listboxProps={{
        itemClasses: {
          base: [
            userSelect ? 'min-h-10' : 'h-10',
            'rounded-md',
            'px-4',
            '!outline-none',
            '!ring-0',
            '!border-0',
            '!shadow-none',
            'focus:!outline-none',
            'focus:!ring-0',
            'focus:!border-0',
            'focus-visible:!outline-none',
            'focus-visible:!ring-0',
            'focus-visible:!border-0',
            'data-[focus=true]:!outline-none',
            'data-[focus=true]:!ring-0',
            'data-[focus=true]:!border-0',
            'data-[focus-visible=true]:!outline-none',
            'data-[focus-visible=true]:!ring-0',
            'data-[focus-visible=true]:!border-0',
            'data-[hover=true]:!outline-none',
            'data-[hover=true]:!ring-0',
            'data-[hover=true]:!border-0',
            'data-[selected=true]:bg-default-300',
            'dark:data-[selected=true]:text-default-800',
            'dark:data-[hover=true]:bg-default-50',
            'dark:data-[selected=true]:bg-default-50',
          ],
          title: 'dark:text-gray-650',
        },
      }}
      labelPlacement={labelPlacement}
      onChange={handleOnChange}
      onBlur={handleBlur} // Custom blur handler
      onOpenChange={setIsOpen} // Track dropdown state
      defaultSelectedKeys={defaultSelectedKeys?.map(String)}
      placeholder={finalPlaceholder}
      errorMessage={errorMessage}
      isInvalid={!!errorMessage}
      variant={variant}
      radius={radius}
      selectedKeys={selectedKeys}
      renderValue={renderValue}
      isMultiline={withChips && wrap}
    >
      {sortedOptions.length === 0 ? (
        <SelectItem
          isReadOnly
          key="not-found"
          className={cn(
            optionClasses.notFound,
            optionClasses.size.DEFAULT,
            'h-16'
          )}
        >
          {finalEmptyMessage}
        </SelectItem>
      ) : withSection && groupedOptions ? (
        groupedOptions.map(([category, opts]) => (
          <SelectSection
            classNames={{
              heading:
                'flex w-full py-2 px-2 bg-default-100 dark:bg-default-50 rounded-small',
            }}
            key={category}
            title={category}
          >
            {renderOptions(
              opts,
              withCheckBox,
              returnType,
              selectedKeys,
              onChange,
              userSelect,
              isReadOnly
            )}
          </SelectSection>
        ))
      ) : (
        renderOptions(
          sortedOptions,
          withCheckBox,
          returnType,
          selectedKeys,
          onChange,
          userSelect,
          isReadOnly
        )
      )}
    </NextUiSelect>
  );
}

// Extracted renderOptions function
const renderOptions = (
  options: SelectOption[],
  withCheckBox: boolean,
  returnType: ReturnType,
  selectedKeys: string[],
  onChange: SelectProps['onChange'],
  userSelect: boolean,
  isReadOnly: boolean
) =>
  options.map((option) => (
    <SelectItem
      {...(option.description && { className: cn('h-12') })}
      isReadOnly={isReadOnly}
      key={option.value}
      textValue={option.name ?? option.label}
      {...(withCheckBox && {
        startContent: (
          <CheckboxComponent
            checked={selectedKeys.includes(option.value.toString())}
            value={selectedKeys.includes(option.value.toString())}
            onChange={(checked) => {
              const isChecked = !checked;
              let newValue: string | string[] | number | number[] | null;
              let newKeys: string[];

              if (isChecked) {
                switch (returnType) {
                  case 'array':
                    newKeys = [...selectedKeys, option.value.toString()];
                    newValue = cleanArray(newKeys);
                    break;
                  case 'string':
                    newKeys = [option.value.toString()];
                    newValue = option.value.toString();
                    break;
                  case 'number':
                    newKeys = [option.value.toString()];
                    newValue = parseInt(option.value.toString(), 10);
                    break;
                  case 'arrayOfNumbers':
                    newKeys = [...selectedKeys, option.value.toString()];
                    newValue = newKeys.map(Number);
                    break;
                  default:
                    newKeys = [option.value.toString()];
                    newValue = option.value.toString();
                }
              } else {
                switch (returnType) {
                  case 'array':
                    newKeys = selectedKeys.filter(
                      (k) => k !== option.value.toString()
                    );
                    newValue = cleanArray(newKeys);
                    break;
                  case 'string':
                    newKeys = [];
                    newValue = '';
                    break;
                  case 'number':
                    newKeys = [];
                    newValue = null;
                    break;
                  case 'arrayOfNumbers':
                    newKeys = selectedKeys.filter(
                      (k) => k !== option.value.toString()
                    );
                    newValue = newKeys.map(Number);
                    break;
                  default:
                    newKeys = [];
                    newValue = null;
                }
              }
              onChange(newValue);
            }}
          />
        ),
      })}
    >
      {userSelect ? (
        <div className="ml-1 flex items-center gap-2">
          <Avatar
            alt={option.name}
            className="flex-shrink-0"
            src={option?.url}
            size="sm"
          />
          <div className="flex flex-col">
            <span className="text-small">{option.name}</span>
            <span className="text-tiny text-default-400">{option?.email}</span>
          </div>
        </div>
      ) : (
        <div
          className={cn('ml-2 flex flex-col items-start justify-center gap-0')}
        >
          <p className={cn(option.description && 'm-0 p-0')}>
            {option.name ?? option.label}
          </p>
          {option.description && (
            <p className="m-0 p-0 text-[12px] opacity-70">
              {option.description}
            </p>
          )}
        </div>
      )}
    </SelectItem>
  ));
