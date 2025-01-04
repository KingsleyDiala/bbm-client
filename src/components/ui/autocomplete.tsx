import React from 'react';
import {
  Autocomplete,
  AutocompleteItem,
  Avatar,
  AutocompleteSection,
} from '@nextui-org/react';
import type { AutocompleteProps } from '@nextui-org/react';
import SelectLoader from '../loader/select-loader';

interface AutocompleteInputProps extends Omit<AutocompleteProps, 'children'> {
  options: { value: string; name: string; flag?: string; category?: string }[];
  returnType?: 'string' | 'array';
  withSection?: boolean;
  scrollShadow?: boolean;
  onInputChange: (value: string | string[]) => void; // Specify return type here;
  selectedKey?: string;
}

export default function AutocompleteInput({
  returnType = 'array',
  errorMessage,
  options,
  labelPlacement = 'outside',
  radius = 'sm',
  placeholder = 'Suchen...',
  withSection = false,
  scrollShadow = false,
  onInputChange,
  selectedKey,
  ...Props
}: AutocompleteInputProps) {
  const headingClasses =
    'flex w-full top-1 z-20 py-2 px-2 bg-default-100 dark:bg-default-50 rounded-small';

  if (!options) {
    return <SelectLoader />;
  }

  return (
    <Autocomplete
      scrollShadowProps={{
        isEnabled: scrollShadow,
      }}
      onSelectionChange={(value) => {
        const index = value ? Number.parseInt(value as string) : null;
        if (index) {
          if (returnType === 'array') {
            onInputChange([options[index].value]);
          } else {
            onInputChange(options[index].value);
          }
        } else {
          if (returnType === 'array') {
            onInputChange([]);
          } else {
            onInputChange('');
          }
        }
      }}
      errorMessage={errorMessage}
      isInvalid={!!errorMessage}
      autoComplete="off"
      labelPlacement={labelPlacement}
      placeholder={placeholder}
      radius={radius}
      className="m-0 border-none bg-opacity-0 p-0 outline-none dark:bg-opacity-0 "
      variant="bordered"
      classNames={{
        base: 'text-gray-600',
        listboxWrapper: 'max-h-[320px]',
        selectorButton: 'text-default-500',
        popoverContent: 'rounded-md bg-white dark:bg-gray-100 drop-shadow-xl',
      }}
      inputProps={{
        autoComplete: 'off',
        classNames: {
          label: '!text-gray-600 dark:opacity-60',
          input: `ml-0 pl-0 border-none outline-none focus:ring-0 focus:border-none focus:outline-none h-full text-gray-1000`,
          inputWrapper: `h-9 rounded-md ${
            errorMessage
              ? 'dark:border-red-600 border-red-600 border-1 dark:hover:border-red-600 hover:border-red-600'
              : 'hover:border-[1.5px] hover:border-gray-900 border-1 dark:border-1 dark:border-gray-300'
          }`,
          errorMessage: 'text-red-600 dark:text-red-600',
        },
      }}
      listboxProps={{
        hideSelectedIcon: false,
        itemClasses: {
          base: [
            'rounded-md h-10',
            'px-3',
            'transition-opacity',
            'data-[hover=true]:text-foreground',
            'dark:data-[hover=true]:bg-default-300',
            'data-[pressed=true]:opacity-70',
            'data-[hover=true]:bg-default-300',
            'data-[selectable=true]:focus:bg-default-100',
            'data-[focus-visible=true]:ring-default-500',
            'data-[selected=true]:bg-default-100',
            'dark:data-[selected=true]:bg-default-50',
            'dark:data-[hover=true]:bg-default-50',
            'data-[selected=true]:bg-default-300',
            'dark:data-[selected=true]:bg-default-50',
          ],
          title: 'dark:text-gray-650',
        },
      }}
      disabledKeys={['not-found']}
      {...Props}
    >
      {!options.length ? (
        <AutocompleteItem className="h-16" key="not-found">
          Nicht gefunden
        </AutocompleteItem>
      ) : withSection ? (
        Object.entries(
          options.reduce(
            (groups, option) => {
              const category = option?.category || 'Other';
              if (!groups[category]) {
                groups[category] = [];
              }
              groups[category].push(option);
              return groups;
            },
            {} as Record<string, typeof options>
          )
        )
          .sort(([a], [b]) => a.localeCompare(b)) // Sort categories alphabetically
          .map(([category, options], index) => (
            <AutocompleteSection
              classNames={{
                heading: headingClasses,
              }}
              showDivider
              key={index}
              title={category}
            >
              {options.map((option, index) => (
                <AutocompleteItem key={index} value={option?.value}>
                  {option?.name}
                </AutocompleteItem>
              ))}
            </AutocompleteSection>
          ))
      ) : (
        options
          .sort((a, b) => a.name.localeCompare(b.name)) // Sort options alphabetically
          .map((option: any, index) => (
            <AutocompleteItem
              value={option.value}
              key={index}
              startContent={
                option?.flag && (
                  <Avatar
                    alt={option?.name}
                    className="h-6 w-6"
                    src={option?.flag}
                  />
                )
              }
            >
              {option?.name}
            </AutocompleteItem>
          ))
      )}
    </Autocomplete>
  );
}
