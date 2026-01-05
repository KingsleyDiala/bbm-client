'use client';

import { Controller, useFormContext } from 'react-hook-form';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import React from 'react';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { TStudent } from 'store/fs-manager/types';
import { PiEnvelopeSimple } from 'react-icons/pi';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Input } from '@/components/ui/input';
import UserSelectorComponent from '@/components/ui/user-selector-component';
import { useQuery } from 'react-query';
import { DatePicker } from '@/components/ui/datepicker';
import paymentMethodApi from '@/data/api/fs-manager/stammdaten/payment-method-api';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import toast from 'react-hot-toast';
import MoneyInput from '@/components/ui/money-input';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

export default function InputFields(props: {
  student?: TStudent;
  isEdit: boolean;
}) {
  const { t } = useCommonTranslation();
  const {
    control,
    formState: { errors },
  } = useFormContext();
  const params = useParams();
  const store = useStudentStore();
  const paymentMethodStore = usePaymentMethodStore();

  const studentId = React.useMemo(() => {
    return props.student?.id ?? params?.id?.[0];
  }, [params, props.student]);

  // Make api call to get available vehicles
  const paymentMethodsQuery = useQuery({
    queryKey: [QUERY_KEYS.PAYMENT_METHODS],
    queryFn: () => paymentMethodApi.getAll(),
    onSuccess: (response) => {
      paymentMethodStore.setPaymentMethods(response.data);
    },
    onError: () => toast.error(t('toast.errors.loadPaymentTypes')),
  });

  // Student options
  const studentOption = React.useMemo(() => {
    const student = store.getStudent(studentId) as TStudent | undefined;
    return student
      ? [
          {
            name: `${student.first_name} ${student.last_name}`,
            label: `${student.first_name} ${student.last_name}`,
            value: student.id,
            id: student.id,
            key: student.id,
            avatar: student.image?.url ?? '',
            email: student.email,
          },
        ]
      : [];
  }, [store.students, studentId]);

  // Payment method options
  const paymentMethodOptions = React.useMemo(() => {
    if (
      paymentMethodsQuery.data?.data &&
      !paymentMethodsQuery.isLoading &&
      !paymentMethodsQuery.isError
    ) {
      return paymentMethodsQuery.data.data
        .filter((x: any) => x.is_active)
        .map((pm: any) => ({
          name: pm.name,
          value: pm.id,
        }));
    }
    return [];
  }, [paymentMethodsQuery]);

  return (
    <div className="grid !w-full grid-cols-1 gap-5 text-start md:grid-cols-2">
      {/* Instructor */}
      <div className="col-span-full">
        <Controller
          name="student_id"
          control={control}
          render={({ field: { onChange, value, onBlur } }) => {
            return (
              <UserSelectorComponent
                onBlur={onBlur}
                options={studentOption}
                isDisabled
                value={value}
                onChange={onChange}
                label={t('forms.labels.student')} // Schüler *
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
              label={t('forms.labels.description')} // Betreff *
              placeholder={t('forms.placeholders.enterDescription')} // Betreff eingeben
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
            label={t('forms.labels.amount')} // Betrag * (€)
            placeholder={t('forms.placeholders.enterAmount')} // Betrag eingeben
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
            label={t('forms.labels.date')} // Datum *
            onChange={onChange}
            selectsStart
            startDate={value}
            placeholderText={t('forms.placeholders.selectDate')} // Datum auswählen
            onBlur={onBlur}
            dateFormat="dd. MMMM yyyy"
            maxDate={new Date()}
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
              label={t('forms.labels.paymentMethod')} // Zahlungsart *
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
