import React from 'react';
import { Autocomplete, AutocompleteItem, Avatar } from '@nextui-org/react';
import type { AutocompleteProps } from '@nextui-org/react';

interface AutocompleteInputProps extends Omit<AutocompleteProps, 'children'> {
  options: { value: string; name: string; flag?: string }[];
  returnType?: 'string' | 'array';
};

export default function AutocompleteInput({
  returnType = 'array',
  errorMessage,
  options,
  labelPlacement = 'outside',
  radius = 'sm',
  placeholder = 'Suchen...',
  ...Props
}: AutocompleteInputProps) {
  return (
    <Autocomplete
      {...Props}
      errorMessage={errorMessage}
      autoComplete="off"
      labelPlacement={labelPlacement}
      placeholder={placeholder}
      radius={radius}
      className="m-0 border-none bg-opacity-0 p-0 outline-none dark:bg-opacity-0 "
      variant="bordered"
      classNames={{
        base: '',
        listboxWrapper: 'max-h-[320px]',
        selectorButton: 'text-default-500',
      }}
      inputProps={{
        classNames: {
          label: 'opacity-80 dark:opacity-60 z-0',
          input: `ml-0 pl-0 border-none outline-none focus:ring-0 focus:border-none focus:outline-none h-full`,
          inputWrapper: `h-9 rounded-md ${
            errorMessage
              ? 'dark:border-red-600 border-red-600 border-1 dark:hover:border-red-600 hover:border-red-600'
              : 'hover:border-[1.5px] hover:border-gray-900 border-1 dark:border-1 dark:border-gray-300'
          }`,
          errorMessage: 'text-red-600 dark:text-red-600',
        },
      }}
      listboxProps={{
        hideSelectedIcon: true,
        itemClasses: {
          base: [
            'rounded-medium',
            'text-default-500',
            'transition-opacity',
            'data-[hover=true]:text-foreground',
            'dark:data-[hover=true]:bg-default-100',
            'data-[pressed=true]:opacity-70',
            'data-[hover=true]:bg-default-200',
            'data-[selectable=true]:focus:bg-default-100',
            'data-[focus-visible=true]:ring-default-500',
          ],
        },
      }}
      disabledKeys={['not-found']}
    >
      {options.length === 0 ? (
        <AutocompleteItem className="h-16" key="not-found">
          Nicht gefunden
        </AutocompleteItem>
      ) : (
        options.map((option: any) => (
          <AutocompleteItem
            key={option.value}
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
