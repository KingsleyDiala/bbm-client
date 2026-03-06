'use client';

import { useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { useEffect, useState } from 'react';
import { useFormsTranslation } from '@/hooks/use-translation';
import cn from '@/utils/class-names';
import { AddressAutofill } from '@mapbox/search-js-react';
import type { FullRegistrationSchemaType } from '../types';

interface AddressData {
  address_line1?: string;
  postcode?: string;
  place?: string;
  country?: string;
}

interface StepAddressProps {
  className?: string;
}

export default function StepAddress({ className }: StepAddressProps) {
  const { t } = useFormsTranslation();
  const accessToken = process.env.NEXT_PUBLIC_MAP_BOX_ACCESS_TOKEN as string;
  const [selectedAddress, setSelectedAddress] = useState<AddressData | null>(
    null
  );

  const {
    register,
    setValue,
    formState: { errors },
  } = useFormContext<FullRegistrationSchemaType>();

  // Auto-fill address fields when address is selected from autocomplete
  useEffect(() => {
    if (selectedAddress) {
      if (selectedAddress.postcode) {
        setValue('address.postcode', selectedAddress.postcode);
      }
      if (selectedAddress.place) {
        setValue('address.city', selectedAddress.place);
      }
      if (selectedAddress.country) {
        setValue('address.country', selectedAddress.country);
      }
    }
  }, [selectedAddress, setValue]);

  return (
    <div className={cn('flex flex-1 flex-col space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('studentRegistration.sections.addressInfo')}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {t('studentRegistration.steps.address')}
        </p>
      </div>

      {/* Address Fields Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Address with Autocomplete */}
        <div className="sm:col-span-2">
          {accessToken ? (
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
                  setSelectedAddress({
                    address_line1: feature.properties.address_line1,
                    postcode: feature.properties.postcode,
                    place: feature.properties.place,
                    country: feature.properties.country,
                  });
                }
              }}
            >
              <Input
                color="primary"
                label={`${t('studentRegistration.labels.street')} *`}
                placeholder={t('studentRegistration.placeholders.enterStreet')}
                {...register('address.address')}
                error={errors.address?.address?.message}
                autoComplete="address-line1"
              />
            </AddressAutofill>
          ) : (
            <Input
              label={`${t('studentRegistration.labels.street')} *`}
              placeholder={t('studentRegistration.placeholders.enterStreet')}
              {...register('address.address')}
              error={errors.address?.address?.message}
            />
          )}
        </div>

        {/* Postcode - REQUIRED */}
        <Input
          color="primary"
          label={`${t('studentRegistration.labels.postalCode')} *`}
          placeholder={t('studentRegistration.placeholders.enterPostalCode')}
          {...register('address.postcode')}
          error={errors.address?.postcode?.message}
          autoComplete="postal-code"
          readOnly
        />

        {/* City - REQUIRED */}
        <Input
          color="primary"
          label={`${t('studentRegistration.labels.city')} *`}
          placeholder={t('studentRegistration.placeholders.enterCity')}
          {...register('address.city')}
          error={errors.address?.city?.message}
          autoComplete="address-level2"
          readOnly
        />

        {/* Country - REQUIRED */}
        <div className="sm:col-span-2">
          <Input
            color="primary"
            label={`${t('studentRegistration.labels.country')} *`}
            placeholder={t('studentRegistration.placeholders.selectCountry')}
            {...register('address.country')}
            error={errors.address?.country?.message}
            autoComplete="country-name"
            readOnly
          />
        </div>
      </div>
    </div>
  );
}
