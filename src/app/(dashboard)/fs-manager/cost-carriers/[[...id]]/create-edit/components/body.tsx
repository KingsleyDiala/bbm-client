'use client';

import React from 'react';
import SimpleBar from '@/components/ui/simplebar';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Controller, UseFormTrigger } from 'react-hook-form';
import useClassStore from 'store/fs-manager/master-data/class-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import FetchingError from '@/components/errors/content-fetching';
import type { SelectOption } from './container';
import SelectLoader from '@/components/loader/select-loader';
import dynamic from 'next/dynamic';
import { PhoneNumber } from '@/components/ui/phone-input';
import { Switch } from '@/components/ui/switch';
import { useCommonTranslation } from '@/hooks/use-translation';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

interface BodyProps {
  register: any;
  control: any;
  errors: any;
  trigger: UseFormTrigger<{
    name: string;
    address: string;
    additional_address: string | null;
    city: string;
    postcode: string;
    telephone: string;
    email: string;
    info: string | null;
    branch_ids: string[];
    payment_method_ids: string[];
    telephone_office?: string | undefined;
  }>;
  utils:
    | {
        branchOption: SelectOption[];
        paymentOption: SelectOption[];
      }
    | undefined
    | null;
}

const Body: React.FC<BodyProps> = ({
  register,
  control,
  errors,
  utils,
  trigger,
}) => {
  const { t } = useCommonTranslation();
  // Instantiate store
  const classStore = useClassStore();

  const isDataLoading = classStore.isClassLoading;
  const isLoadingError = classStore.classError;

  // Render loading spinner if data is still loading
  if (isDataLoading) {
    return (
      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="flex h-full w-full items-center justify-center pb-8 pt-7">
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  // Render error message if data fetching fails
  if (isLoadingError) {
    return (
      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="flex h-full w-full items-center justify-center">
          <FetchingError />
        </div>
      </div>
    );
  }

  // Render Skeleton Loader if no data is available
  if (!utils) {
    return (
      <div className="min-h-0 flex-1 overflow-hidden">
        <SimpleBar className="h-full w-full pb-8 pt-7">
          <div className="flex flex-col gap-6 text-gray-700">
            <InputSkeleton numberOfItems={8} />
          </div>
        </SimpleBar>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-hidden">
      <SimpleBar className="h-full w-full pb-8 pt-7">
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 text-gray-700 md:grid-cols-2">
          <Controller
            control={control}
            name="branch_ids"
            render={({ field: { onChange, value } }) => (
              <SelectDropdown
                returnType="array"
                selectionMode="multiple"
                withCheckBox
                withChips
                name="branch_ids"
                label={t('forms.labels.branch')}
                placeholder={t('forms.placeholders.selectBranch')}
                options={utils.branchOption}
                selectedKeys={value}
                value={value}
                onChange={onChange}
                errorMessage={errors?.branch_ids?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="payment_method_ids"
            render={({ field: { onChange, value } }) => (
              <SelectDropdown
                returnType="array"
                selectionMode="multiple"
                withCheckBox
                withChips
                name="payment_method_ids"
                label={t('forms.labels.paymentMethod')}
                placeholder={t('forms.placeholders.selectPaymentMethod')}
                options={utils.paymentOption}
                selectedKeys={value}
                value={value}
                onChange={onChange}
                errorMessage={errors?.payment_method_ids?.message}
              />
            )}
          />

          <Input
            maxLength={50}
            autoComplete="off"
            type="text"
            label={t('forms.labels.fullName')}
            labelClassName="text-sm font-medium"
            className="col-span-full"
            placeholder={t('forms.placeholders.enterFullName')}
            {...register('name')}
            error={errors?.name?.message}
            onBlur={() => trigger('name')}
            color="primary"
          />

          <Input
            maxLength={50}
            autoComplete="off"
            label={t('forms.labels.email')}
            placeholder={t('forms.placeholders.enterEmail')}
            {...register('email')}
            onBlur={() => trigger('email')}
            error={errors.email?.message as string}
            className="col-span-full"
            color="primary"
          />

          <Controller
            name="telephone"
            control={control}
            render={({ field: { value, onChange } }) => (
              <PhoneNumber
                color="primary"
                label={t('forms.labels.phone')}
                country="de"
                value={value}
                onChange={onChange}
                error={errors?.telephone?.message as string | undefined}
                onBlur={() => trigger('telephone')}
              />
            )}
          />

          <Controller
            name="telephone_office"
            control={control}
            render={({ field: { value, onChange } }) => (
              <PhoneNumber
                color="primary"
                label={t('forms.labels.telephoneOffice')}
                country="de"
                value={value}
                onChange={onChange}
                onBlur={() => trigger('telephone_office')}
                error={errors?.telephone_office?.message as string | undefined}
              />
            )}
          />

          <Input
            maxLength={80}
            autoComplete="off"
            label={t('forms.labels.address')}
            placeholder={t('forms.placeholders.searchAddress')}
            {...register('address')}
            onBlur={() => trigger('address')}
            error={errors.address?.message as string}
            color="primary"
          />

          <Input
            maxLength={80}
            autoComplete="off"
            label={t('forms.labels.additionalAddress')}
            placeholder={t('forms.placeholders.enterAdditionalAddress')}
            {...register('additional_address')}
            onBlur={() => trigger('additional_address')}
            error={errors.additional_address?.message as string}
            color="primary"
          />

          <Input
            label={t('forms.labels.postalCode')}
            placeholder={t('forms.placeholders.enterPostalCode')}
            {...register('postcode')}
            maxLength={5}
            onBlur={() => trigger('postcode')}
            type="number"
            error={errors.postcode?.message as string}
            color="primary"
          />

          <Input
            maxLength={30}
            autoComplete="off"
            label={t('forms.labels.city')}
            placeholder={t('forms.placeholders.enterCity')}
            {...register('city')}
            onBlur={() => trigger('city')}
            error={errors.city?.message as string}
            color="primary"
          />

          <Controller
            control={control}
            name="info"
            render={({ field: { onChange, value } }) => (
              <Textarea
                name="info"
                value={value}
                onChange={onChange}
                label={t('forms.labels.info')}
                onBlur={() => trigger('info')}
                placeholder={t('forms.placeholders.enterAdditionalInfo')}
                className="col-span-full [&>.ql-container_.ql-editor]:min-h-[100px]"
                labelClassName="font-medium text-gray-700 mb-1.5"
                error={errors?.info?.message as string}
                color="primary"
              />
            )}
          />

          {/* Business Details Section */}
          <div className="col-span-full mt-2">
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

          {/* Statement Settings Section */}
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
                <Switch
                  checked={value ?? false}
                  onChange={onChange}
                />
                <label className="text-sm text-gray-700">
                  {t('forms.labels.sendMonthlyStatements')}
                </label>
              </div>
            )}
          />
        </div>
      </SimpleBar>
    </div>
  );
};

export default Body;

interface SelectLoaderProps {
  numberOfItems?: number;
}

// Render Skeleton Loader
const InputSkeleton: React.FC<SelectLoaderProps> = ({ numberOfItems = 1 }) => {
  return (
    <>
      {[...Array(numberOfItems)].map((_, index) => (
        <SelectLoader key={index} />
      ))}
    </>
  );
};
