'use client';

import React from 'react';
import { AddressAutofill } from '@mapbox/search-js-react';
import { Input } from 'rizzui';

interface AddressData {
  address_line1?: string;
  postcode?: string;
  place?: string;
  country?: string;
}

interface AddressAutofillInputProps {
  label: string;
  placeholder: string;
  error?: string;
  autoComplete?: string;
  color?: 'primary' | 'secondary' | 'danger' | 'info' | 'success' | 'warning';
  onAddressRetrieved: (address: AddressData) => void;
  inputProps: Record<string, any>; // react-hook-form register() props
}

const accessToken = process.env.NEXT_PUBLIC_MAP_BOX_ACCESS_TOKEN as string;

export default function AddressAutofillInput({
  label,
  placeholder,
  error,
  autoComplete = 'address-line1',
  color,
  onAddressRetrieved,
  inputProps,
}: AddressAutofillInputProps) {
  if (!accessToken) {
    return (
      <Input
        label={label}
        placeholder={placeholder}
        error={error}
        {...(color && { color })}
        {...inputProps}
      />
    );
  }

  return (
    // @ts-expect-error - AddressAutofill has a type mismatch with React 18
    <AddressAutofill
      accessToken={accessToken}
      options={{ language: 'de', country: 'DE' }}
      onRetrieve={(res: {
        features: Array<{
          properties: {
            address_line1?: string;
            postcode?: string;
            place?: string;
            country?: string;
          };
        }>;
      }) => {
        const feature = res.features[0];
        if (feature?.properties) {
          onAddressRetrieved({
            address_line1: feature.properties.address_line1,
            postcode: feature.properties.postcode,
            place: feature.properties.place,
            country: feature.properties.country,
          });
        }
      }}
    >
      <Input
        label={label}
        placeholder={placeholder}
        error={error}
        autoComplete={autoComplete}
        {...(color && { color })}
        {...inputProps}
      />
    </AddressAutofill>
  );
}
