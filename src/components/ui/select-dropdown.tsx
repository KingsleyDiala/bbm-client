import type { SelectOption } from './select';
import {
  Select as NextUiSelect,
  SelectItem,
  SelectSection,
  Chip,
  Avatar,
} from '@heroui/react';
import type {
  SelectProps as NextUiSelectProps,
  SelectedItems,
} from '@heroui/react';
import cn from 'classnames';
import SelectLoader from '../loader/select-loader';
import { HiOutlineSelector } from 'react-icons/hi';
import { Checkbox } from 'rizzui';
import { ChangeEvent, useEffect, useState } from 'react';
import { isEmpty } from 'lodash';
import { cleanArray } from '@/utils/clean-array';

export interface SelectProps
  extends Omit<NextUiSelectProps, 'onChange' | 'children'> {
  options: SelectOption[];
  label?: string;
  name: string;
  errorMessage?: any;
  value: string | string[];
  onChange: (value: string | string[] | number | number[] | null) => void;
  placeholder?: string;
  variant?: 'bordered' | 'flat' | 'faded' | 'underlined' | undefined;
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'full' | undefined;
  labelPlacement?: 'outside' | 'outside-left' | 'inside' | undefined;
  className?: string;
  returnType?: 'string' | 'array' | 'number' | 'arrayOfNumbers';
  scrollShadow?: boolean;
  withSection?: boolean;
  defaultSelectedKeys?: string[] | number[];
  withChips?: boolean;
  wrap?: boolean;
  withCheckBox?: boolean;
  emptyMessage?: string;
  isReadOnly?: boolean;
  userSelect?: boolean;
  renderUser?: boolean;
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
  errorMessage,
  onChange,
  placeholder = 'auswählen',
  variant = 'bordered',
  labelPlacement = 'outside',
  className,
  radius = 'sm',
  returnType = 'array',
  scrollShadow = false,
  withSection = false,
  defaultSelectedKeys,
  withChips,
  wrap,
  withCheckBox = false,
  ...props
}: SelectProps) {
  // Conditional type for selectedKeys based on ReturnType
  type SelectedKeysType<T extends SelectProps['returnType']> =
    T extends 'string' ? string : string[];

  const [selectedKeys, setSelectedKeys] = useState<
    SelectedKeysType<typeof returnType>
  >([]);

  const [isOpen, setIsOpen] = useState(false);

  const headingClasses =
    'flex w-full top-1 z-20 py-2 px-2 bg-default-100 dark:bg-default-50 rounded-small';

  useEffect(() => {
    if (typeof props.value === 'string') {
      return; // Do nothing for string values
    }
    if (Array.isArray(props.value) && isEmpty(props.value)) {
      setSelectedKeys([]);
    }
  }, [props.value]);

  // Converts array of number to array of string
  // Or converts number into string to avoid errors
  useEffect(() => {
    if (props.selectedKeys) {
      setSelectedKeys([]);
    }
    if (typeof props.selectedKeys === 'string')
      setSelectedKeys([props.selectedKeys]);

    if (
      Array.isArray(props.selectedKeys) &&
      props.selectedKeys.every((item) => typeof item === 'string')
    ) {
      setSelectedKeys(props.selectedKeys as string[]);
    }

    if (returnType === 'number' && typeof props.selectedKeys === 'number') {
      setSelectedKeys([(props.selectedKeys as number).toString()]);
    } else if (
      returnType === 'arrayOfNumbers' &&
      Array.isArray(props.selectedKeys)
    ) {
      setSelectedKeys((props.selectedKeys as number[]).map(String));
    } else if (
      returnType === 'number' &&
      props.selectedKeys &&
      typeof props.selectedKeys !== 'number'
    ) {
      console.warn(
        `${
          props.label ?? props.name
        }: Selected key must be of type number because return type is number`
      );
    } else if (
      returnType === 'arrayOfNumbers' &&
      props.selectedKeys &&
      Array.isArray(props.selectedKeys) &&
      !props.selectedKeys.every((item) => typeof item === 'number')
    ) {
      console.warn(
        `${
          props.label ?? props.name
        }: Selected keys must be of type array of numbers because return type is array of numbers`
      );
    }
  }, [props.selectedKeys]);

  if (options && isEmpty(options) && !isEmpty(selectedKeys)) {
    return <SelectLoader label={props.label} />;
  }

  // Warn if defaultSelectedKeys is not an array
  if (defaultSelectedKeys && !Array.isArray(defaultSelectedKeys)) {
    console.warn(
      `${props.label ?? props.name}: defaultSelectedKeys must be of type array`
    );
  }

  // Render loader if defaultSelectedKeys has invalid states
  if (
    defaultSelectedKeys &&
    !isEmpty(defaultSelectedKeys) &&
    (isEmpty(options) || defaultSelectedKeys.length > options.length)
  ) {
    return <SelectLoader label={props.label} />;
  }

  // Render loader if props.selectedKeys has invalid state

  const handleOnChange = (e: ChangeEvent<HTMLSelectElement>) => {
    let parsedValue;
    const rawValue = e.target.value;

    switch (returnType) {
      case 'array':
        parsedValue = rawValue.split(',');
        setSelectedKeys(rawValue.split(','));
        break;
      case 'string':
        parsedValue = rawValue;
        setSelectedKeys([rawValue]);
        break;
      case 'number':
        parsedValue = parseInt(rawValue, 10);
        setSelectedKeys([rawValue]);
        break;
      case 'arrayOfNumbers':
        parsedValue = rawValue
          .split(',')
          .map(Number)
          .filter((num) => !isNaN(num));
        setSelectedKeys(rawValue.split(','));
        break;
      default:
        parsedValue = rawValue;
    }
    onChange(parsedValue);
  };

  return (
    <NextUiSelect
      {...props}
      scrollShadowProps={{
        isEnabled: scrollShadow,
      }}
      selectorIcon={<HiOutlineSelector />}
      onOpenChange={setIsOpen}
      className={cn(className)}
      classNames={{
        label: cn('!text-gray-500  z-auto', {
          'mt-[10px]': labelPlacement === 'outside-left',
        }),
        base: 'h-fit-content text-gray-600',
        selectorIcon: `dark:text-gray-600 text-black ${
          errorMessage && '!text-red-600'
        }`,
        popoverContent: 'rounded-md bg-white dark:bg-gray-200 drop-shadow-sm',
        value: `!text-gray-700 ${errorMessage && '!text-red-600'}`,
        innerWrapper: `h-10`,
        trigger: `focus:!border-primary ${
          errorMessage
            ? 'dark:!border-red-600  dark:border-1 !border-red-600 border-1 dark:hover:border-red-600 hover:border-red-600'
            : `hover:border-[1.5px] hover:!border-primary border-1 dark:border-1 dark:border-gray-300 ${
                isOpen && '!border-primary !border-2'
              }`
        }`,
        errorMessage: 'text-red-600 dark:text-red-600',
      }}
      listboxProps={{
        itemClasses: {
          base: [
            `${props.userSelect ? 'min-h-10' : 'h-10'}`,
            'rounded-md',
            'dark:data-[hover=true]:bg-default-200',
            'data-[selected=true]:bg-default-300',
            'dark:data-[selected=true]:bg-default-100',
            'dark:data-[selected=true]:text-default-800',
          ],
          title: 'dark:text-gray-650',
        },
      }}
      labelPlacement={labelPlacement}
      onChange={handleOnChange}
      defaultSelectedKeys={defaultSelectedKeys}
      placeholder={placeholder}
      errorMessage={errorMessage}
      isInvalid={!!errorMessage}
      variant={variant}
      radius={radius}
      selectedKeys={selectedKeys}
      {...(withChips && {
        renderValue: (items: SelectedItems<any>) => {
          return (
            <div className={`flex items-center gap-2 ${wrap && 'flex-wrap'}`}>
              {items.map((item) => (
                <Chip key={item.key}>{item?.textValue}</Chip>
              ))}
            </div>
          );
        },
        isMultiline: wrap,
      })}
    >
      {!options?.length ? (
        <SelectItem
          isReadOnly
          key={'not-found'}
          className={cn(
            optionClasses.notFound,
            optionClasses.size.DEFAULT,
            'h-16'
          )}
        >
          {props.emptyMessage ?? 'Nichts gefunden.'}
        </SelectItem>
      ) : withSection ? (
        Object.entries(
          options?.reduce(
            (groups, option) => {
              const category: any = option?.category || '';
              if (!groups[category]) {
                groups[category] = [];
              }
              groups[category].push(option);
              return groups;
            },
            {} as Record<string, typeof options>
          )
        )
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([category, options]) => (
            <SelectSection
              classNames={{
                heading: headingClasses,
              }}
              key={category}
              title={category}
            >
              {options.map((option) => (
                <SelectItem
                  textValue={option.name ?? option.label}
                  isReadOnly={props.isReadOnly}
                  {...(withCheckBox && {
                    startContent: (
                      <Checkbox
                        name={option.name}
                        checked={
                          returnType === 'array'
                            ? (selectedKeys as any[]).includes(option.value)
                            : !option.value
                        }
                        readOnly
                        onChange={(e) => {
                          if (e.target.checked) {
                            // Unchecked
                            switch (returnType) {
                              case 'array':
                                const arrString: string[] = [
                                  ...(selectedKeys as string[]).filter(
                                    (x) => x !== option.value
                                  ),
                                ];
                                onChange(cleanArray(arrString));
                                setSelectedKeys(arrString);
                                break;
                              case 'string':
                                setSelectedKeys([]);
                                onChange('');
                                break;
                              case 'number':
                                setSelectedKeys([]);
                                onChange(null);
                                break;
                              case 'arrayOfNumbers':
                                const val: number[] = [
                                  ...(selectedKeys as string[])
                                    .filter((x) => x !== option.value)
                                    .map(Number),
                                ];
                                onChange(val);
                                setSelectedKeys((prev: any) => [
                                  ...prev,
                                  option.value.toString(),
                                ]);
                                break;
                              default:
                            }
                          } else {
                            // Checked
                            switch (returnType) {
                              case 'array':
                                onChange(
                                  cleanArray([
                                    ...(selectedKeys as string[]),
                                    option.value as string,
                                  ])
                                );
                                setSelectedKeys((prev: any) => [
                                  ...prev,
                                  option.value,
                                ]);
                                break;
                              case 'string':
                                setSelectedKeys([option.value as string]);
                                onChange(option.value as string);
                                break;
                              case 'number':
                                setSelectedKeys([option.value.toString()]);
                                onChange(
                                  Number.parseInt(option.value as string)
                                );
                                break;
                              case 'arrayOfNumbers':
                                const val: number[] = [
                                  ...(selectedKeys as string[]).map(Number),
                                  Number.parseInt(option.value as string),
                                ];
                                onChange(val);
                                setSelectedKeys((prev: any) => [
                                  ...prev,
                                  option.value.toString(),
                                ]);
                                break;
                              default:
                            }
                          }
                        }}
                      />
                    ),
                  })}
                  key={option.value}
                  value={option.value}
                >
                  {props.userSelect ? (
                    <div className="flex items-center gap-2">
                      <Avatar
                        alt={option.name}
                        className="flex-shrink-0"
                        size="sm"
                        src={option?.url}
                      />
                      <div className="flex flex-col">
                        <span className="text-small">{option.name}</span>
                        <span className="text-tiny text-default-400">
                          {option?.email}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      {option.name ?? option.label}
                    </div>
                  )}
                </SelectItem>
              ))}
            </SelectSection>
          ))
      ) : (
        options
          .sort((a, b) => a.name?.localeCompare(b.name))
          .map((option) => (
            <SelectItem
              isReadOnly={props.isReadOnly}
              key={option.value}
              textValue={option.name ?? option.label}
              value={option.value}
              {...(withCheckBox && {
                startContent: (
                  <Checkbox
                    name={option.name}
                    checked={
                      returnType === 'array'
                        ? (selectedKeys as any[]).includes(option.value)
                        : !option.value
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        // Unchecked
                        switch (returnType) {
                          case 'array':
                            const arrString: string[] = [
                              ...(selectedKeys as string[]).filter(
                                (x) => x !== option.value
                              ),
                            ];
                            onChange(cleanArray(arrString));
                            setSelectedKeys(arrString);
                            break;
                          case 'string':
                            setSelectedKeys([]);
                            onChange('');
                            break;
                          case 'number':
                            setSelectedKeys([]);
                            onChange(null);
                            break;
                          case 'arrayOfNumbers':
                            const val: number[] = [
                              ...(selectedKeys as string[])
                                .filter((x) => x == option.value)
                                .map(Number),
                            ];
                            onChange(val);
                            setSelectedKeys((prev: any) => [
                              ...prev,
                              option.value.toString(),
                            ]);
                            break;
                          default:
                        }
                      } else {
                        // Checked
                        switch (returnType) {
                          case 'array':
                            setSelectedKeys((prev: any) => [
                              ...prev,
                              option.value,
                            ]);
                            onChange(
                              cleanArray([
                                ...(selectedKeys as string[]),
                                option.value as string,
                              ])
                            );
                            break;
                          case 'string':
                            setSelectedKeys([option.value as string]);
                            onChange(option.value as string);
                            break;
                          case 'number':
                            setSelectedKeys([option.value.toString()]);
                            onChange(Number.parseInt(option.value as string));
                            break;
                          case 'arrayOfNumbers':
                            const val: number[] = [
                              ...(selectedKeys as string[]).map(Number),
                              Number.parseInt(option.value as string),
                            ];
                            onChange(val);
                            setSelectedKeys((prev: any) => [
                              ...prev,
                              option.value.toString(),
                            ]);
                            break;
                          default:
                        }
                      }
                    }}
                  />
                ),
              })}
            >
              {props.userSelect ? (
                <div className="flex items-center gap-2">
                  <Avatar
                    alt={option.name}
                    className="flex-shrink-0"
                    size="sm"
                    src={option?.url}
                  />
                  <div className="flex flex-col">
                    <span className="text-small">{option.name}</span>
                    <span className="text-tiny text-default-400">
                      {option?.email}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {option.name ?? option.label}
                </div>
              )}
            </SelectItem>
          ))
      )}
    </NextUiSelect>
  );
}
