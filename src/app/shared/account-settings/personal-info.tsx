'use client';

import dynamic from 'next/dynamic';
import toast from 'react-hot-toast';
import {
  SubmitHandler,
  Controller,
  useForm,
  FormProvider,
} from 'react-hook-form';
import { PiEnvelopeSimple } from 'react-icons/pi';
import { Text } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import Spinner from '@/components/ui/spinner';
import FormGroup from '@/app/shared/form-group';
import FormFooter from '@/components/form-footer';
import {
  defaultValues,
  personalInfoFormSchema,
  PersonalInfoFormTypes,
} from '@/utils/validators/personal-info.schema';
import { NumberInput } from 'rizzui';
import { useAuth } from '@/lib/auth-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import userApi from '@/data/api/general/user-api';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import ApiError from '@/components/ui/api-error';
import { DatePicker } from '@/components/ui/datepicker';
import { de } from 'date-fns/locale';
import { registerLocale } from 'react-datepicker';
import { salutationOption } from '@/app/(dashboard)/fs-manager/instructors/create-edit/components/form-select-data';
import { getSelectOptions } from '@/utils/format-select-options';
import { AddressAutofill } from '@mapbox/search-js-react';
import { AddressData } from '@/utils/api/types';
import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import compareObjects from '@/utils/compare-objects';
import { UserCreateInput } from '@/data/api/helper/user';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
registerLocale('de', de);

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <Spinner />,
  }
);
const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <Spinner />,
});

export default function PersonalInfoView() {
  const t = useTranslations('common.account.settings.personalInfo');
  const commonT = useTranslations('common');
  const { user: authUser } = useAuth();
  const accessToken = process.env.NEXT_PUBLIC_MAP_BOX_ACCESS_TOKEN as string;
  const queryClient = useQueryClient();
  const userId = authUser?.id;
  const { showError } = useFeedbackModal();

  // Initialize form methods first with empty/default values
  const methods = useForm<PersonalInfoFormTypes>({
    resolver: zodResolver(personalInfoFormSchema),
    defaultValues: defaultValues(undefined),
    mode: 'all',
  });

  // Fetch user data
  const user = useQuery({
    queryKey: ['user', userId],
    queryFn: () => userApi.getOne(userId ?? ''),
    enabled: !!userId,
    refetchOnWindowFocus: false,
    refetchOnMount: false, // Don't refetch if cached data is fresh
    staleTime: 1000 * 60 * 5, // 5 minutes fresh
  });

  // Handle error (v5 pattern)
  React.useEffect(() => {
    if (user.error) {
      showError(t('errors.loadUser'), { title: commonT('error') });
    }
  }, [user.error, t, showError, commonT]);

  // Update form values when user data changes
  React.useEffect(() => {
    if (user.data?.data.data) {
      methods.reset(defaultValues(user.data.data.data));
    }
  }, [user.data?.data.data, methods]);

  const onSubmit: SubmitHandler<PersonalInfoFormTypes> = async (data) => {
    try {
      const comparedObj = compareObjects(
        defaultValues(user?.data?.data.data),
        data
      );
      if (comparedObj.birthday)
        comparedObj.birthday =
          comparedObj.birthday.toISOString() as unknown as any;

      const payload: Partial<UserCreateInput> = comparedObj as any;

      const response = await userApi.update(
        user.data?.data.data.id as string,
        payload
      );

      await queryClient.invalidateQueries({ queryKey: ['user', userId] });
      user.refetch();

      // Note: Session update not needed in our new auth system
      // User data will be updated automatically on next validation

      methods.reset(defaultValues(response.data));

      toast.success(<Text as="b">{t('saveSuccess')}</Text>);
    } catch (error) {
      showError(t('errors.saveData'), { title: commonT('error') });
    }
  };

  const salutationOptions = getSelectOptions(
    salutationOption,
    'value',
    'value'
  );

  // Only show loading spinner on initial fetch (when no cached data exists)
  // Background refetches keep showing existing data for better UX
  if (user.isLoading) {
    return <LoadingSpinner className={'h-full w-full'} label={t('loading')} />;
  }

  if (user.isError) {
    return <ApiError error={user.error as any} retry={user.refetch} />;
  }

  return (
    <FormProvider {...methods}>
      <form className="@container" onSubmit={methods.handleSubmit(onSubmit)}>
        <FormGroup
          title={t('title')}
          description={t('description')}
          className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
        />

        <div className="mb-10 grid gap-7 divide-y divide-dashed divide-gray-200 @2xl:gap-9 @3xl:gap-11">
          <FormGroup
            title={t('sections.salutation.title')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              control={methods.control}
              name="salutation"
              render={({ field: { value, onChange, onBlur } }) => (
                <SelectDropdown
                  returnType="string"
                  name="salutation"
                  onBlur={onBlur}
                  placeholder={t('sections.salutation.placeholder')}
                  options={salutationOptions}
                  value={value}
                  onChange={onChange}
                  selectedKeys={value}
                  errorMessage={
                    methods.formState.errors?.salutation?.message as string
                  }
                  className="col-span-full"
                />
              )}
            />
          </FormGroup>

          <FormGroup
            title={t('sections.name.title')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Input
              placeholder={t('sections.name.firstName')}
              {...methods.register('first_name')}
              error={methods.formState.errors.first_name?.message}
              className="flex-grow"
            />
            <Input
              placeholder={t('sections.name.lastName')}
              {...methods.register('last_name')}
              error={methods.formState.errors.last_name?.message}
              className="flex-grow"
            />
          </FormGroup>

          <FormGroup
            title={t('sections.email.title')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Input
              className="col-span-full"
              prefix={<PiEnvelopeSimple className="h-6 w-6 text-gray-500" />}
              type="email"
              placeholder={t('sections.email.placeholder')}
              {...methods.register('email')}
              error={methods.formState.errors.email?.message}
            />
          </FormGroup>

          <FormGroup
            title={t('sections.birthday.title')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              name="birthday"
              control={methods.control}
              render={({ field: { value, onChange, onBlur } }) => {
                return (
                  <div className="col-span-full">
                    <DatePicker
                      locale={'de'}
                      selected={value}
                      placeholderText={t('sections.birthday.placeholder')}
                      dateFormat="dd.MM.yyyy"
                      onChange={onChange}
                      onBlur={onBlur}
                      showYearDropdown
                      scrollableYearDropdown
                      showMonthDropdown
                      scrollableMonthYearDropdown
                      yearDropdownItemNumber={40}
                      maxDate={
                        new Date(
                          new Date().setFullYear(new Date().getFullYear() - 10)
                        )
                      }
                      error={
                        methods.formState.errors.birthday?.message as string
                      }
                    />
                  </div>
                );
              }}
            />
          </FormGroup>

          <FormGroup
            title={t('sections.address.title')}
            description={t('sections.address.description')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            {/* @ts-ignore */}
            <AddressAutofill
              options={{
                language: 'de',
                country: 'DE',
              }}
              onRetrieve={(d) => {
                const selectedStreet = d.features[0].properties as AddressData;
                methods.setValue('postcode', selectedStreet.postcode);
                methods.setValue('city', selectedStreet.place);
                methods.setValue('country', selectedStreet.country);
              }}
              accessToken={accessToken}
            >
              <Input
                autoComplete="street-address"
                placeholder={t('sections.address.searchPlaceholder')}
                {...methods.register('address')}
                error={methods.formState.errors.address?.message as string}
              />
            </AddressAutofill>
            <Input
              type="text"
              placeholder={t('sections.address.postcodePlaceholder')}
              {...methods.register('postcode')}
              error={methods.formState.errors.email?.message}
            />
            <Input
              type="text"
              placeholder={t('sections.address.cityPlaceholder')}
              {...methods.register('city')}
              error={methods.formState.errors.email?.message}
            />
            <Input
              type="text"
              autoComplete="none"
              placeholder={t('sections.address.countryPlaceholder')}
              {...methods.register('country')}
              error={methods.formState.errors.country?.message as string}
            />
          </FormGroup>

          <FormGroup
            title={t('sections.role.title')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              control={methods.control}
              name="roles"
              render={({ field: { value, onChange, onBlur } }) => (
                <SelectDropdown
                  returnType="string"
                  name="roles"
                  placeholder={t('sections.role.placeholder')}
                  options={[]}
                  value={value}
                  onBlur={onBlur}
                  onChange={onChange}
                  selectedKeys={value}
                  errorMessage={
                    methods.formState.errors?.salutation?.message as string
                  }
                  className="col-span-full"
                />
              )}
            />
          </FormGroup>

          <FormGroup
            title={t('sections.phone.title')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              control={methods.control}
              name="phone"
              render={({ field: { onChange, value, onBlur } }) => (
                <NumberInput
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  className="col-span-full"
                  formatType="pattern"
                  format="+49 (####) ########"
                  allowEmptyFormatting
                  mask="_"
                  customInput={Input as React.ComponentType<unknown>}
                />
              )}
            />
          </FormGroup>

          <FormGroup
            title={t('sections.bio.title')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              control={methods.control}
              name="bio"
              render={({ field: { onChange, value, onBlur } }) => (
                <QuillEditor
                  value={value}
                  onBlur={onBlur}
                  onChange={onChange}
                  className="@3xl:col-span-2 [&>.ql-container_.ql-editor]:min-h-[100px]"
                  labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
                  error={methods.formState.errors?.bio?.message as string}
                />
              )}
            />
          </FormGroup>
        </div>
        <FormFooter
          isDisabled={
            !Boolean(methods.formState.isValid && methods.formState.isDirty)
          }
          isLoading={methods.formState.isSubmitting}
          altBtnText={t('buttons.cancel')}
          submitBtnText={t('buttons.save')}
        />
      </form>
    </FormProvider>
  );
}
