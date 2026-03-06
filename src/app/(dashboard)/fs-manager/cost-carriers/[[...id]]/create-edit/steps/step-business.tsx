'use client';

import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useCommonTranslation } from '@/hooks/use-translation';
import type { addBenefactorInput } from '@/utils/validators/kostentraeger-schema';

export default function StepBusiness() {
  const { t } = useCommonTranslation();
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<addBenefactorInput>();

  return (
    <div className="grid flex-1 grid-cols-1 gap-x-4 gap-y-6 text-gray-700 md:grid-cols-2">
      {/* Business Details */}
      <div className="col-span-full">
        <h3 className="text-sm font-semibold text-gray-900">
          {t('forms.sections.businessDetails')}
        </h3>
        <hr className="mt-1 border-gray-200" />
      </div>

      <Input
        maxLength={100}
        autoComplete="off"
        label={t('forms.labels.contactPerson')}
        placeholder={t('forms.placeholders.enterContactPerson')}
        {...register('contact_person')}
        error={errors?.contact_person?.message as string}
        color="primary"
      />

      <Input
        maxLength={100}
        autoComplete="off"
        label={t('forms.labels.companyRegistration')}
        placeholder={t('forms.placeholders.enterCompanyRegistration')}
        {...register('company_registration')}
        error={errors?.company_registration?.message as string}
        color="primary"
      />

      <Input
        maxLength={50}
        autoComplete="off"
        label={t('forms.labels.vatNumber')}
        placeholder={t('forms.placeholders.enterVatNumber')}
        {...register('vat_number')}
        error={errors?.vat_number?.message as string}
        color="primary"
      />

      {/* Statement Settings */}
      <div className="col-span-full mt-2">
        <h3 className="text-sm font-semibold text-gray-900">
          {t('forms.sections.statementSettings')}
        </h3>
        <hr className="mt-1 border-gray-200" />
      </div>

      <Input
        maxLength={255}
        autoComplete="off"
        label={t('forms.labels.statementEmail')}
        placeholder={t('forms.placeholders.enterStatementEmail')}
        {...register('statement_email')}
        error={errors?.statement_email?.message as string}
        color="primary"
      />

      <Controller
        control={control}
        name="send_monthly_statements"
        render={({ field: { onChange, value } }) => (
          <div className="flex items-center gap-3">
            <Switch id="send-monthly-statements" checked={value ?? false} onChange={onChange} />
            <label htmlFor="send-monthly-statements" className="text-sm text-gray-700">
              {t('forms.labels.sendMonthlyStatements')}
            </label>
          </div>
        )}
      />
    </div>
  );
}
