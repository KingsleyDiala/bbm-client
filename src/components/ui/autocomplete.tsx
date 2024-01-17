import React from 'react';
import { Autocomplete, AutocompleteItem, Avatar } from '@nextui-org/react';

interface AutocompleteInputProps {
  countries: { value: string; name: string; flag?: string }[];
  label?: string;
  name: string;
  errorMessage?: any;
  onchange?: () => void;
  extraProps?: any;
};

export default function AutocompleteInput({
  countries,
  label = 'Country',
  name,
  errorMessage,
  onchange = () => null,
  extraProps,
}: AutocompleteInputProps) {
  return (
    <Autocomplete
      {...extraProps}
      onChange={onchange}
      autoComplete='off'
      labelPlacement='outside'
      errorMessage={errorMessage}
      name={name}
      className="m-0 border-none bg-opacity-0 p-0 outline-none dark:bg-opacity-0 "
      label={label}
      variant='bordered'
      classNames={{
        base: "",
        listboxWrapper: "max-h-[320px]",
        selectorButton: "text-default-500"
      }}
      inputProps={{
        classNames: {
          input: "ml-0 pl-0 border-none outline-none focus:ring-0 focus:border-none focus:outline-none h-full",
          inputWrapper: "h-[40px] rounded-md",
        },
      }}
      listboxProps={{
        hideSelectedIcon: true,
        itemClasses: {
          base: [
            "rounded-medium",
            "text-default-500",
            "transition-opacity",
            "data-[hover=true]:text-foreground",
            "dark:data-[hover=true]:bg-default-100",
            "data-[pressed=true]:opacity-70",
            "data-[hover=true]:bg-default-200",
            "data-[selectable=true]:focus:bg-default-100",
            "data-[focus-visible=true]:ring-default-500",
          ],
        },
      }}
    >
      {countries.map((country: any) => (
        <AutocompleteItem
          key={country.value}
          startContent={
            <Avatar
              alt={country.name}
              className="h-6 w-6"
              src={country?.flag}
            />
          }
        >
          {country.name}
        </AutocompleteItem>
      ))}
    </Autocomplete>
  );
}
