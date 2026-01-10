'use client';

import { Controller, useFormContext } from 'react-hook-form';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import React, { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { TStudent } from 'store/fs-manager/types';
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
import { useCommonTranslation } from '@/hooks/use-translation';

// Custom input option marker
const CUSTOM_INPUT_VALUE = '__CUSTOM__';

// Payment description suggestion configuration (key: translation key suffix, value: stored value)
const DESCRIPTION_SUGGESTION_CONFIG = [
  { key: 'accountTopUp', value: 'Kontoaufladung' },
  { key: 'prepaymentLessons', value: 'Vorauszahlung Fahrstunden' },
  { key: 'paymentBaseFee', value: 'Zahlung Grundbetrag' },
  { key: 'paymentExamFees', value: 'Zahlung Prüfungsgebühren' },
  { key: 'paymentMaterials', value: 'Zahlung Lehrmaterial' },
  { key: 'otherPayment', value: 'Sonstige Zahlung' },
  { key: 'custom', value: CUSTOM_INPUT_VALUE },
];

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
    setValue,
    watch,
  } = useFormContext();
  const params = useParams();
  const store = useStudentStore();
  const paymentMethodStore = usePaymentMethodStore();
  const [showCustomInput, setShowCustomInput] = useState(false);

  // Watch the current description value
  const currentDescription = watch('description');

  const studentId = React.useMemo(() => {
    return props.student?.id ?? params?.id?.[0];
  }, [params, props.student]);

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
      toast.error(t('toast.errors.loadPaymentTypes'));
    }
  }, [paymentMethodsQuery.error, t]);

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

  // Description suggestion options - build from config using translations
  const descriptionOptions = useMemo(
    () =>
      DESCRIPTION_SUGGESTION_CONFIG.map((item) => ({
        name:
          item.key === 'custom'
            ? t('forms.paymentDescriptions.customOption')
            : t(
                `forms.paymentDescriptions.suggestions.${item.key}` as Parameters<
                  typeof t
                >[0]
              ),
        value: item.value,
      })),
    [t]
  );

  // Check if current value matches a suggestion (for edit mode)
  const isCustomDescription = useMemo(() => {
    if (!currentDescription) return false;
    const suggestionValues = descriptionOptions
      .filter((opt) => opt.value !== CUSTOM_INPUT_VALUE)
      .map((opt) => opt.value);
    return !suggestionValues.includes(currentDescription);
  }, [currentDescription, descriptionOptions]);

  // Handle description selection change
  const handleDescriptionSelect = (selectedValue: string) => {
    if (selectedValue === CUSTOM_INPUT_VALUE) {
      setShowCustomInput(true);
      setValue('description', '');
    } else {
      setShowCustomInput(false);
      setValue('description', selectedValue);
    }
  };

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

      {/* Description with suggestions */}
      <div className="col-span-full space-y-3">
        {/* Select for suggestions - show when not in custom mode or in edit mode with custom value */}
        {!showCustomInput && !isCustomDescription && (
          <SelectDropdown
            returnType="string"
            placeholder={t('forms.paymentDescriptions.label')}
            name="description_select"
            options={descriptionOptions}
            value={currentDescription || ''}
            onChange={(val) => handleDescriptionSelect(String(val ?? ''))}
            label={t('forms.labels.description')}
            errorMessage={errors?.description?.message as string}
          />
        )}

        {/* Custom input - show when user selects custom option or in edit mode with custom value */}
        {(showCustomInput || isCustomDescription) && (
          <Controller
            name="description"
            control={control}
            render={({ field: { onChange, value, onBlur } }) => (
              <div className="space-y-2">
                <Input
                  type="text"
                  label={t('forms.labels.description')}
                  placeholder={t('forms.placeholders.enterDescription')}
                  onChange={onChange}
                  value={value}
                  onBlur={onBlur}
                  error={errors?.description?.message as string}
                />
                <button
                  type="button"
                  onClick={() => {
                    setShowCustomInput(false);
                    setValue('description', '');
                  }}
                  className="text-sm text-primary hover:underline"
                >
                  {t('forms.paymentDescriptions.backToSelect')}
                </button>
              </div>
            )}
          />
        )}
      </div>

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
