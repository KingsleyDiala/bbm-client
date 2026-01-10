'use client';

import { Controller, useFormContext } from 'react-hook-form';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import React from 'react';
import { useParams } from 'next/navigation';
import { PiEnvelopeSimple } from 'react-icons/pi';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Input } from '@/components/ui/input';
import UserSelectorComponent from '@/components/ui/user-selector-component';
import { useQuery } from '@tanstack/react-query';
import { DatePicker } from '@/components/ui/datepicker';
import paymentMethodApi from '@/data/api/fs-manager/stammdaten/payment-method-api';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import toast from 'react-hot-toast';
import MoneyInput from '@/components/ui/money-input';
import { QUERY_KEYS } from '@/config/query-config';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import useBenefactorStore from 'store/fs-manager/benefactors';
import { useCommonTranslation } from '@/hooks/use-translation';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

export default function InputFields(props: {
  benefactor?: TBenefactor;
  isEdit: boolean;
}) {
  const { t } = useCommonTranslation();
  const {
    control,
    formState: { errors },
  } = useFormContext();
  const params = useParams();
  const store = useBenefactorStore();
  const paymentMethodStore = usePaymentMethodStore();

  const benefactorId = React.useMemo(() => {
    return props.benefactor?.id ?? params?.id?.[0];
  }, [params, props.benefactor]);

  // Make api call to get available vehicles
  const paymentMethodsQuery = useQuery({
    queryKey: [QUERY_KEYS.PAYMENT_METHODS],
    queryFn: () => paymentMethodApi.getAll(),
  });

  // Handle success (v5 pattern)
  React.useEffect(() => {
    if (paymentMethodsQuery.data) {
      paymentMethodStore.setPaymentMethods(paymentMethodsQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentMethodsQuery.data]);

  // Handle error (v5 pattern)
  React.useEffect(() => {
    if (paymentMethodsQuery.error) {
      toast.error(t('toast.errors.loadError'));
    }
  }, [paymentMethodsQuery.error, t]);

  // Benefactor options
  const benefactorOption = React.useMemo(() => {
    const benefactor = store.getBenefactor(benefactorId);
    // Return all instructors as options
    return benefactor
      ? [benefactor]?.map((benefactor) => ({
          name: benefactor.name,
          label: benefactor.name,
          value: benefactor.id,
          id: benefactor.id,
          key: benefactor.id,
          avatar: '',
          email: benefactor.email,
        }))
      : [];
  }, [store.benefactors, props.benefactor]);

  // Payment method options
  const paymentMethodOptions = React.useMemo(() => {
    return paymentMethodStore.paymentMethods
      .filter((x) => x.is_active)
      .map((pm) => {
        return {
          name: pm.name,
          value: pm.id,
        };
      });
  }, [props.benefactor, paymentMethodStore]);

  return (
    <div className="grid !w-full grid-cols-1 gap-5 text-start md:grid-cols-2">
      {/* Instructor */}
      <div className="col-span-full">
        <Controller
          name="benefactor_id"
          control={control}
          render={({ field: { onChange, value, onBlur } }) => {
            return (
              <UserSelectorComponent
                onBlur={onBlur}
                isDisabled
                options={benefactorOption}
                value={value}
                onChange={onChange}
                label={t('forms.labels.name')}
                defaultSelectedKey={value}
                errorMessage={errors.student_id?.message as string}
              />
            );
          }}
        />
      </div>

      <Controller
        name="description"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          return (
            <Input
              className="col-span-full"
              type="text"
              label={t('forms.labels.description')}
              placeholder={t('forms.placeholders.enterDescription')}
              onChange={onChange}
              value={value}
              onBlur={onBlur}
              error={errors?.description?.message as string}
            />
          );
        }}
      />

      <Controller
        name="amount"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <MoneyInput
            value={value}
            onValueChange={onChange}
            onBlur={onBlur}
            labelPlacement="outside"
            label={t('forms.labels.amount')}
            placeholder={t('forms.placeholders.enterAmount')}
            min={1}
            errorMessage={errors.amount?.message as string | undefined}
          />
        )}
      />

      <Controller
        name="date"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <DatePicker
            selected={value}
            label={t('forms.labels.date')}
            onChange={onChange}
            selectsStart
            startDate={value}
            placeholderText={t('forms.placeholders.selectDate')}
            onBlur={onBlur}
            dateFormat="dd. MMMM yyyy"
            error={errors?.start?.message as string}
          />
        )}
      />

      <Controller
        name="payment_method_id"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          return (
            <SelectDropdown
              returnType="string"
              onBlur={onBlur}
              placeholder={t('forms.placeholders.selectPaymentMethod')}
              isLoading={paymentMethodsQuery.isLoading}
              name="payment_method_id"
              options={paymentMethodOptions}
              value={value}
              onChange={onChange}
              className="col-span-full"
              label={t('forms.labels.paymentMethod') + ' *'}
              selectedKeys={value}
              errorMessage={errors?.payment_method_id?.message as string}
            />
          );
        }}
      />

      {!props.isEdit && (
        <div className="sm-grid-col-2 w-full">
          <Controller
            name="email_invoice"
            render={({ field: { value, onChange } }) => (
              <div className="flex items-center gap-3">
                <CheckboxComponent
                  checked={value}
                  value={value}
                  onChange={onChange}
                  label={t('forms.labels.sendInvoiceByEmail')}
                />
                <PiEnvelopeSimple className="h-4 w-4" />
              </div>
            )}
          />
        </div>
      )}
    </div>
  );
}
