'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Title } from '@/components/ui/text';
import type { CreateCustomerInput } from '@/utils/validators/create-customer.schema';
import CheckboxComponent from '@/components/ui/checkbox-component';

// Helper to create label with required indicator
const RequiredLabel = ({ children }: { children: React.ReactNode }) => (
  <span>
    {children} <span className="text-red-500">*</span>
  </span>
);

// Helper to create label with optional indicator
const OptionalLabel = ({
  children,
  optionalText,
}: {
  children: React.ReactNode;
  optionalText: string;
}) => (
  <span>
    {children}{' '}
    <span className="text-xs font-normal text-gray-400">({optionalText})</span>
  </span>
);

export default function CustomerAddressStep() {
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useFormContext<CreateCustomerInput>();

  const shippingSameAsBilling = watch('shipping_same_as_billing');
  const optionalText = tForms('optional');

  return (
    <div className="space-y-6">
      {/* Billing Address Section */}
      <div>
        <Title as="h5" className="mb-4 text-base font-medium">
          {t('customer.billingAddress')}
        </Title>

        <div className="space-y-4">
          <Input
            color="primary"
            type="text"
            label={
              <RequiredLabel>{`${t(
                'customer.billingAddress'
              )} 1`}</RequiredLabel>
            }
            placeholder="Musterstraße 123"
            labelClassName="text-sm font-medium text-gray-900"
            {...register('billing_address_line1')}
            error={errors?.billing_address_line1?.message}
          />

          <Input
            color="primary"
            type="text"
            label={
              <OptionalLabel optionalText={optionalText}>
                {`${t('customer.billingAddress')} 2`}
              </OptionalLabel>
            }
            placeholder="Gebäude A, Etage 3"
            labelClassName="text-sm font-medium text-gray-900"
            {...register('billing_address_line2')}
            error={errors?.billing_address_line2?.message}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              color="primary"
              type="text"
              label={<RequiredLabel>{t('customer.postalCode')}</RequiredLabel>}
              placeholder="12345"
              labelClassName="text-sm font-medium text-gray-900"
              {...register('billing_postal_code')}
              error={errors?.billing_postal_code?.message}
            />
            <Input
              color="primary"
              type="text"
              label={<RequiredLabel>{t('customer.city')}</RequiredLabel>}
              placeholder="Berlin"
              labelClassName="text-sm font-medium text-gray-900"
              {...register('billing_city')}
              error={errors?.billing_city?.message}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              color="primary"
              type="text"
              label={
                <OptionalLabel optionalText={optionalText}>
                  {t('customer.state')}
                </OptionalLabel>
              }
              placeholder="Berlin"
              labelClassName="text-sm font-medium text-gray-900"
              {...register('billing_state')}
              error={errors?.billing_state?.message}
            />
            <Input
              color="primary"
              type="text"
              label={<RequiredLabel>{t('customer.country')}</RequiredLabel>}
              placeholder="Deutschland"
              labelClassName="text-sm font-medium text-gray-900"
              {...register('billing_country')}
              error={errors?.billing_country?.message}
            />
          </div>
        </div>
      </div>

      {/* Shipping Address Section */}
      <div className="border-t border-gray-200 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <Title as="h5" className="text-base font-medium">
            {t('customer.shippingAddress')}
          </Title>
          <Controller
            name="shipping_same_as_billing"
            control={control}
            render={({ field: { value, onChange } }) => (
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <CheckboxComponent checked={value} onChange={onChange} />
                <span className="text-gray-600">
                  {t('customer.sameAsBilling')}
                </span>
              </label>
            )}
          />
        </div>

        {!shippingSameAsBilling && (
          <div className="space-y-4">
            <Input
              color="primary"
              type="text"
              label={
                <OptionalLabel optionalText={optionalText}>
                  {`${t('customer.shippingAddress')} 1`}
                </OptionalLabel>
              }
              placeholder="Lieferstraße 456"
              labelClassName="text-sm font-medium text-gray-900"
              {...register('shipping_address_line1')}
              error={errors?.shipping_address_line1?.message}
            />

            <Input
              color="primary"
              type="text"
              label={
                <OptionalLabel optionalText={optionalText}>
                  {`${t('customer.shippingAddress')} 2`}
                </OptionalLabel>
              }
              placeholder="Hinterhaus"
              labelClassName="text-sm font-medium text-gray-900"
              {...register('shipping_address_line2')}
              error={errors?.shipping_address_line2?.message}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                color="primary"
                type="text"
                label={
                  <OptionalLabel optionalText={optionalText}>
                    {t('customer.postalCode')}
                  </OptionalLabel>
                }
                placeholder="12345"
                labelClassName="text-sm font-medium text-gray-900"
                {...register('shipping_postal_code')}
                error={errors?.shipping_postal_code?.message}
              />
              <Input
                color="primary"
                type="text"
                label={
                  <OptionalLabel optionalText={optionalText}>
                    {t('customer.city')}
                  </OptionalLabel>
                }
                placeholder="Berlin"
                labelClassName="text-sm font-medium text-gray-900"
                {...register('shipping_city')}
                error={errors?.shipping_city?.message}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                color="primary"
                type="text"
                label={
                  <OptionalLabel optionalText={optionalText}>
                    {t('customer.state')}
                  </OptionalLabel>
                }
                placeholder="Berlin"
                labelClassName="text-sm font-medium text-gray-900"
                {...register('shipping_state')}
                error={errors?.shipping_state?.message}
              />
              <Input
                color="primary"
                type="text"
                label={
                  <OptionalLabel optionalText={optionalText}>
                    {t('customer.country')}
                  </OptionalLabel>
                }
                placeholder="Deutschland"
                labelClassName="text-sm font-medium text-gray-900"
                {...register('shipping_country')}
                error={errors?.shipping_country?.message}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
