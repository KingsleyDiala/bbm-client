import type { SelectOption } from './select';
import {
  Select as NextUiSelect,
  SelectItem,
  SelectSection,
  Chip,
} from '@nextui-org/react';
import type {
  SelectProps as NextUiSelectProps,
  SelectedItems,
} from '@nextui-org/react';
import cn from 'classnames';
import SelectLoader from '../loader/select-loader';
import { HiOutlineSelector } from 'react-icons/hi';
import { Checkbox } from 'rizzui';
import { useEffect, useState } from 'react';

export interface SelectProps
  extends Omit<NextUiSelectProps, 'onChange' | 'children'> {
  options: SelectOption[];
  label?: string;
  name: string;
  errorMessage?: any;
  value: string | string[];
  onChange: (value: string | string[]) => void;
  placeholder?: string;
  variant?: 'bordered' | 'flat' | 'faded' | 'underlined' | undefined;
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'full' | undefined;
  labelPlacement?: 'outside' | 'outside-left' | 'inside' | undefined;
  className?: string;
  returnType?: 'string' | 'array';
  scrollShadow?: boolean;
  withSection?: boolean;
  defaultSelectedKeys?: string[];
  withChips?: boolean;
  wrap?: boolean;
  withCheckBox?: boolean;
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
  withSection = false,
  defaultSelectedKeys,
  withChips,
  wrap,
  withCheckBox = false,
  ...props
}: SelectProps) {
  // Conditional type for selectedKeys based on ReturnType
  type SelectedKeysType<T extends SelectProps['returnType']> =
    T extends 'string' ? string | number : (string | number)[];

  const [selectedKeys, setSelectedKeys] = useState<
    SelectedKeysType<typeof returnType>
  >(returnType === 'array' ? [] : '');

  const headingClasses =
    'flex w-full top-1 z-20 py-2 px-2 bg-default-100 dark:bg-default-50 rounded-small';

  useEffect(() => {
    if (typeof value === 'string') {
      return;
    } else {
      if (!value?.length) setSelectedKeys([]);
    }
  }, [value]);

  if (
    defaultSelectedKeys?.length ||
    ((props?.selectedKeys as string[])?.length && !options?.length)
  ) {
    return <SelectLoader />;
  }

  if (!options) {
    return <SelectLoader />;
  }

  return (
    <NextUiSelect
      {...props}
      // @ts-ignore
      defaultSelectedKeys={
        defaultSelectedKeys && defaultSelectedKeys[0] ? defaultSelectedKeys : []
      }
      scrollShadowProps={{
        isEnabled: scrollShadow,
      }}
      selectorIcon={<HiOutlineSelector />}
      className={`w-w-fit ${className}`}
      classNames={{
        label: '!text-gray-600  z-auto',
        base: 'h-fit-content text-gray-600',
        selectorIcon: 'dark:text-gray-600 text-black',
        popoverContent: 'rounded-md bg-white dark:bg-gray-100 drop-shadow-xl',
        value: 'text-gray-1000',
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
            'data-[selected=true]:bg-default-300',
            'dark:data-[selected=true]:bg-default-50',
          ],
          title: 'dark:text-gray-650',
        },
      }}
      value={value}
      labelPlacement={labelPlacement}
      label={label}
      onChange={(e) => {
        if (returnType === 'array') {
          setSelectedKeys(e.target.value.split(','));
          onChange(e.target.value.split(','));
        } else {
          setSelectedKeys(e.target.value);
          onChange(e.target.value);
        }
      }}
      placeholder={placeholder}
      errorMessage={errorMessage}
      isInvalid={!!errorMessage}
      variant={variant}
      radius={radius}
      disabledKeys={['not-found']}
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
      {!options.length ? (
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
      ) : withSection ? (
        Object.entries(
          options.reduce(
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
                            if (returnType === 'array') {
                              setSelectedKeys((prev) =>
                                (prev as []).filter((x) => x !== option.value)
                              );
                              onChange(selectedKeys as any);
                            } else {
                              setSelectedKeys('' as string | number);
                              onChange(selectedKeys as any);
                            }
                          } else {
                            // Checked
                            if (returnType === 'array') {
                              setSelectedKeys((prev: any) => [
                                ...prev,
                                option.value,
                              ]);
                              onChange(selectedKeys as string[]);
                            } else {
                              setSelectedKeys(option.value);
                              onChange(selectedKeys as any);
                            }
                          }
                        }}
                      />
                    ),
                  })}
                  key={option.value}
                  value={option.value}
                >
                  {option.name}
                </SelectItem>
              ))}
            </SelectSection>
          ))
      ) : (
        options
          .sort((a, b) => a.name?.localeCompare(b.name))
          .map((option) => (
            <SelectItem
              key={option.value}
              textValue={option.name}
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
                        if (returnType === 'array') {
                          setSelectedKeys((prev) =>
                            (prev as []).filter((x) => x !== option.value)
                          );
                          onChange(selectedKeys as any);
                        } else {
                          setSelectedKeys('' as string | number);
                          onChange(selectedKeys as any);
                        }
                      } else {
                        // Checked
                        if (returnType === 'array') {
                          setSelectedKeys((prev: any) => [
                            ...prev,
                            option.value,
                          ]);
                          onChange(selectedKeys as string[]);
                        } else {
                          setSelectedKeys(option.value);
                          onChange(selectedKeys as any);
                        }
                      }
                    }}
                  />
                ),
              })}
            >
              <div className="flex items-center gap-2">{option.name}</div>
            </SelectItem>
          ))
      )}
    </NextUiSelect>
  );
}
