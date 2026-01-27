'use client';

import { useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Title, Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import {
  PiUser,
  PiBuildings,
  PiEnvelope,
  PiPhone,
  PiMapPin,
} from 'react-icons/pi';
import type { CreateCustomerInput } from '@/utils/validators/create-customer.schema';

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string | undefined;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-5 w-5 text-gray-400" />
      <div>
        <Text className="text-xs text-gray-500">{label}</Text>
        <Text className="font-medium text-gray-900">{value}</Text>
      </div>
    </div>
  );
}

export default function CustomerReviewStep() {
  const t = useTranslations('standalone-invoice');
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<CreateCustomerInput>();

  const formData = watch();

  const formatAddress = (prefix: 'billing' | 'shipping') => {
    const line1 = formData[`${prefix}_address_line1`];
    const line2 = formData[`${prefix}_address_line2`];
    const city = formData[`${prefix}_city`];
    const postalCode = formData[`${prefix}_postal_code`];
    const state = formData[`${prefix}_state`];
    const country = formData[`${prefix}_country`];

    const parts = [
      line1,
      line2,
      `${postalCode} ${city}`.trim(),
      state,
      country,
    ].filter(Boolean);

    return parts.length > 0 ? parts.join(', ') : undefined;
  };

  const billingAddress = formatAddress('billing');
  const shippingAddress = formData.shipping_same_as_billing
    ? billingAddress
    : formatAddress('shipping');

  return (
    <div className="space-y-6">
      {/* Customer Summary */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="mb-4 flex items-center gap-3">
          {formData.customer_type === 'COMPANY' ? (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
              <PiBuildings className="h-6 w-6 text-blue-600" />
            </div>
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <PiUser className="h-6 w-6 text-green-600" />
            </div>
          )}
          <div>
            <Title as="h5" className="font-semibold">
              {formData.display_name || t('customer.newCustomer')}
            </Title>
            <Text className="text-sm text-gray-500">
              {t(`customer.types.${formData.customer_type}`)}
              {formData.company_name && ` • ${formData.company_name}`}
            </Text>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Contact Info */}
          <div className="space-y-3">
            <Title as="h6" className="text-sm font-medium text-gray-700">
              {t('customer.contact')}
            </Title>
            <InfoRow
              icon={PiUser}
              label={t('customer.name')}
              value={
                formData.first_name || formData.last_name
                  ? `${formData.first_name || ''} ${
                      formData.last_name || ''
                    }`.trim()
                  : undefined
              }
            />
            <InfoRow
              icon={PiEnvelope}
              label={t('customer.email')}
              value={formData.email}
            />
            <InfoRow
              icon={PiPhone}
              label={t('customer.phone')}
              value={formData.phone || formData.mobile}
            />
          </div>

          {/* Address Info */}
          <div className="space-y-3">
            <Title as="h6" className="text-sm font-medium text-gray-700">
              {t('customer.address')}
            </Title>
            <InfoRow
              icon={PiMapPin}
              label={t('customer.billingAddress')}
              value={billingAddress}
            />
            {shippingAddress && shippingAddress !== billingAddress && (
              <InfoRow
                icon={PiMapPin}
                label={t('customer.shippingAddress')}
                value={shippingAddress}
              />
            )}
          </div>
        </div>
      </div>

      {/* Notes Section */}
      <div>
        <Textarea
          color="primary"
          label={t('customer.notes')}
          placeholder={t('customer.notesPlaceholder')}
          labelClassName="text-sm font-medium text-gray-900"
          textareaClassName="min-h-[100px]"
          {...register('notes')}
          error={errors?.notes?.message}
        />
        <Text className="mt-1 text-xs text-gray-500">
          {t('customer.notesDescription')}
        </Text>
      </div>
    </div>
  );
}
