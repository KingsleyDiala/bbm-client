'use client';

import { useState } from 'react';
import { SubmitHandler, Controller, FormProvider } from 'react-hook-form';
import { Text, Input, Loader, Title } from 'rizzui';
import { Chip } from '@heroui/react';
import Image from 'next/image';
import FormGroup from '@/app/shared/form-group';
import FormFooter from '@/components/form-footer';
import cn from '@/utils/class-names';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import userApi from '@/data/api/general/user-api';
import { PiEnvelopeSimple, PiSealCheckFill } from 'react-icons/pi';
import { useAuth } from '@/hooks/use-auth';
import dynamic from 'next/dynamic';
import toast from 'react-hot-toast';
import compareObjects from '@/utils/compare-objects';
import { extractRoleNames } from '@/utils/form-helpers';
import React from 'react';
import {
  comprehensiveProfileFormSchema,
  type ComprehensiveProfileFormTypes,
  defaultComprehensiveProfileValues,
} from '@/utils/validators/comprehensive-profile.schema';
import AvatarUpload from '@/components/ui/file-upload/avatar-upload';
import { DatePicker } from '@/components/ui/datepicker';
import { useTranslations } from 'next-intl';
import { useLayout } from '@/hooks/use-layout';
import { useBerylliumSidebars } from '@/layouts/beryllium/beryllium-utils';
import { LAYOUT_OPTIONS } from '@/config/enums';
import { Skeleton } from '@/components/ui/skeleton';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-10 place-content-center">
        <Loader />
      </div>
    ),
  }
);

const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => (
    <div className="grid h-10 place-content-center">
      <Loader />
    </div>
  ),
});

function ProfileHeader({
  title,
  description,
  children,
  url,
  isVerified,
}: React.PropsWithChildren<{
  title?: string;
  description?: string;
  url?: string;
  isVerified?: boolean;
}>) {
  const { layout } = useLayout();
  const { expandedLeft } = useBerylliumSidebars();

  const initials = (title || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

  return (
    <div
      className={cn(
        'relative z-0 -mx-4 px-4 pt-28 before:absolute before:start-0 before:top-0 before:h-40 before:w-full before:bg-gradient-to-r before:from-[#F8E1AF] before:to-[#F6CFCF] @3xl:pt-[190px] @3xl:before:h-[calc(100%-120px)] md:-mx-5 md:px-5 lg:-mx-8 lg:px-8 xl:-mx-6 xl:px-6 3xl:-mx-[33px] 3xl:px-[33px] 4xl:-mx-10 4xl:px-10',
        layout === LAYOUT_OPTIONS.BERYLLIUM && expandedLeft
          ? 'before:start-5 3xl:before:start-[25px]'
          : 'xl:before:w-[calc(100%_+_10px)]'
      )}
    >
      <div className="relative z-10 mx-auto flex w-full max-w-screen-2xl flex-wrap items-end justify-start gap-6 border-b border-dashed border-gray-300 pb-10">
        <div className="relative -top-1/3 aspect-square w-[110px] overflow-hidden rounded-full border-[6px] border-gray-0 bg-gray-100 shadow-profilePic @2xl:w-[130px] @5xl:-top-2/3 @5xl:w-[150px] 3xl:w-[200px]">
          {url ? (
            <Image
              src={url}
              alt="profile-pic"
              priority
              fill
              sizes="(max-width: 768px) 100vw"
              className="aspect-auto"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gray-200 text-2xl font-semibold text-gray-600 @2xl:text-3xl 3xl:text-5xl">
              {initials || '?'}
            </div>
          )}
        </div>
        <div>
          {title ? (
            <Title
              as="h2"
              className="mb-2 inline-flex items-center gap-3 text-xl font-bold text-gray-900"
            >
              {title}
              <PiSealCheckFill
                className={cn(
                  'h-5 w-5 text-primary md:h-6 md:w-6',
                  !isVerified && 'text-gray-500'
                )}
              />
            </Title>
          ) : (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-5 w-72" />
              <Skeleton className="h-5 w-44" />
            </div>
          )}
          {description ? (
            <Text className="text-sm text-gray-500">{description}</Text>
          ) : null}
        </div>
        {children}
      </div>
    </div>
  );
}

export default function ComprehensiveProfileView() {
  const t = useTranslations('common');
  const { user: authUser, can, refreshAuth } = useAuth();
  const queryClient = useQueryClient();
  const userId = authUser?.id;
  const [isLoading, setIsLoading] = useState(false);

  const salutationOptions = [
    { value: 'mr', name: t('account.settings.personalInfo.sections.salutation.mr') },
    { value: 'ms', name: t('account.settings.personalInfo.sections.salutation.ms') },
    { value: 'other', name: t('account.settings.personalInfo.sections.salutation.other') },
  ];

  // Initialize form methods first with empty/default values
  const methods = useForm<ComprehensiveProfileFormTypes>({
    resolver: zodResolver(comprehensiveProfileFormSchema),
    defaultValues: defaultComprehensiveProfileValues(undefined),
    mode: 'all',
  });

  // Fetch user data
  const userQuery = useQuery({
    queryKey: ['user', userId],
    queryFn: () => userApi.getOne(userId ?? ''),
    enabled: !!userId,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 1000 * 60 * 5, // 5 minutes freshness
  });

  const user = userQuery.data?.data.data;

  // Update form values when user data changes
  React.useEffect(() => {
    if (user) {
      methods.reset(defaultComprehensiveProfileValues(user as unknown as Record<string, unknown>));
    }
  }, [user, methods]);

  const onSubmit: SubmitHandler<ComprehensiveProfileFormTypes> = async (
    data
  ) => {
    setIsLoading(true);

    try {
      const userId = user?.id as string;

      // Compare objects to only send changed fields
      const defaults = defaultComprehensiveProfileValues(user as unknown as Record<string, unknown>);
      const comparedObj: any = compareObjects(defaults, data);

      // Remove read-only fields that shouldn't be sent to the API
      delete comparedObj.roles;
      delete comparedObj.email;

      const response = await userApi.update(userId, comparedObj);

      // Refresh auth context to update user data across the app
      await refreshAuth();

      // Invalidate and refetch user data (useEffect will reset form with fresh data)
      await queryClient.invalidateQueries({ queryKey: ['user', userId] });

      toast.success(
        (response?.data as any)?.message ||
          t('account.settings.profileSettings.updateSuccess')
      );
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          t('account.settings.profileSettings.errors.saveData')
      );
      console.error('Error updating profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (userQuery.isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader size="xl" />
      </div>
    );
  }

  if (userQuery.error) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Text className="text-red-500">
          {t('account.settings.personalInfo.errors.loadUser')}
        </Text>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <form className="@container" onSubmit={methods.handleSubmit(onSubmit)}>
        <ProfileHeader
          title={
            [user?.first_name, user?.middle_name, user?.last_name].filter(Boolean).join(' ') ||
            t('account.settings.profileSettings.guest')
          }
          description={user?.email ?? undefined}
          url={user?.image?.url}
          isVerified={!!user?.email_verified}
        />

        <div className="mx-auto mb-10 grid w-full max-w-screen-2xl gap-7 divide-y divide-dashed divide-gray-200 @2xl:gap-9 @3xl:gap-11">
          {/* Profile Picture Section */}
          <FormGroup
            title={t('account.settings.profileSettings.sections.photo.title')}
            description={t(
              'account.settings.profileSettings.sections.photo.description'
            )}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              control={methods.control}
              name="image"
              render={({ field: { onChange, value } }) => (
                <div className="col-span-2 flex flex-col items-center gap-4 @xl:flex-row">
                  <AvatarUpload
                    value={
                      typeof value === 'string'
                        ? value
                        : value?.url ?? undefined
                    }
                    onChange={onChange}
                    error={
                      typeof methods.formState.errors?.image?.message ===
                      'string'
                        ? methods.formState.errors?.image?.message
                        : undefined
                    }
                  />
                </div>
              )}
            />
          </FormGroup>

          {/* Personal Information Section */}
          <FormGroup
            title={t('account.settings.personalInfo.title')}
            description={t('account.settings.personalInfo.description')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <SelectDropdown
              label={t(
                'account.settings.personalInfo.sections.salutation.title'
              )}
              options={salutationOptions}
              name="salutation"
              value={methods.watch('salutation')}
              returnType="string"
              onChange={(value) =>
                methods.setValue('salutation', String(value ?? ''), { shouldDirty: true })
              }
              errorMessage={methods.formState.errors?.salutation?.message}
            />
            <Input
              color="primary"
              label={t(
                'account.settings.personalInfo.sections.name.firstName'
              )}
              placeholder="Max"
              {...methods.register('first_name')}
              error={methods.formState.errors.first_name?.message}
            />
            <Input
              color="primary"
              label={t(
                'account.settings.personalInfo.sections.name.lastName'
              )}
              placeholder="Mustermann"
              {...methods.register('last_name')}
              error={methods.formState.errors.last_name?.message}
            />
            <Input
              color="primary"
              label={t('account.settings.personalInfo.sections.name.middleName')}
              placeholder="Alexander"
              {...methods.register('middle_name')}
              error={methods.formState.errors.middle_name?.message}
            />
            <Controller
              control={methods.control}
              name="birthday"
              render={({ field: { onChange, value } }) => (
                <DatePicker
                  selected={value}
                  onChange={onChange}
                  placeholderText={t(
                    'account.settings.personalInfo.sections.birthday.placeholder'
                  )}
                  dateFormat="dd.MM.yyyy"
                  inputProps={{
                    label: t(
                      'account.settings.personalInfo.sections.birthday.title'
                    ),
                    error: methods.formState.errors?.birthday
                      ?.message as string,
                  }}
                  showMonthDropdown
                  showYearDropdown
                  dropdownMode="select"
                />
              )}
            />
          </FormGroup>

          {/* Contact Information Section */}
          <FormGroup
            title={t(
              'account.settings.profileSettings.sections.loginEmail.title'
            )}
            description={t(
              'account.settings.profileSettings.sections.alternativeEmail.description'
            )}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Input
              color="primary"
              label={t('account.settings.personalInfo.sections.email.title')}
              prefix={
                <PiEnvelopeSimple className="h-6 w-6 text-gray-500" />
              }
              type="email"
              {...methods.register('email')}
              error={methods.formState.errors.email?.message}
              readOnly
              className="[&_input]:text-gray-700"
            />
            <Input
              color="primary"
              label={t(
                'account.settings.profileSettings.sections.alternativeEmail.title'
              )}
              prefix={
                <PiEnvelopeSimple className="h-6 w-6 text-gray-500" />
              }
              type="email"
              placeholder={t(
                'account.settings.profileSettings.sections.alternativeEmail.placeholder'
              )}
              {...methods.register('alt_email')}
              error={methods.formState.errors.alt_email?.message}
            />
            <Input
              color="primary"
              label={t(
                'account.settings.personalInfo.sections.phone.title'
              )}
              placeholder="+49 123 456789"
              {...methods.register('phone')}
              error={methods.formState.errors.phone?.message}
            />
            <Input
              color="primary"
              label={t(
                'account.settings.profileSettings.sections.alternativePhone.title'
              )}
              placeholder="+49 987 654321"
              {...methods.register('alt_phone')}
              error={methods.formState.errors.alt_phone?.message}
            />
          </FormGroup>

          {/* Address Section */}
          <FormGroup
            title={t(
              'account.settings.personalInfo.sections.address.title'
            )}
            description={t(
              'account.settings.personalInfo.sections.address.description'
            )}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Input
              color="primary"
              label={t('account.settings.personalInfo.sections.address.street')}
              placeholder="Musterstraße 123"
              className="col-span-full"
              {...methods.register('address')}
              error={methods.formState.errors.address?.message}
            />
            <Input
              color="primary"
              label={t('account.settings.personalInfo.sections.address.postcode')}
              placeholder={t(
                'account.settings.personalInfo.sections.address.postcodePlaceholder'
              )}
              {...methods.register('postcode')}
              error={methods.formState.errors.postcode?.message}
            />
            <Input
              color="primary"
              label={t('account.settings.personalInfo.sections.address.city')}
              placeholder={t(
                'account.settings.personalInfo.sections.address.cityPlaceholder'
              )}
              {...methods.register('city')}
              error={methods.formState.errors.city?.message}
            />
            <Input
              color="primary"
              label={t('account.settings.personalInfo.sections.address.country')}
              placeholder={t(
                'account.settings.personalInfo.sections.address.countryPlaceholder'
              )}
              className="col-span-full"
              {...methods.register('country')}
              error={methods.formState.errors.country?.message}
            />
          </FormGroup>

          {/* Professional Information Section */}
          <FormGroup
            title={t(
              'account.settings.profileSettings.sections.jobTitle.title'
            )}
            description={t(
              'account.settings.profileSettings.sections.bio.title'
            )}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            {can.manageRoles() && user?.roles && user.roles.length > 0 && (
              <div className="col-span-full">
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  {t('account.settings.personalInfo.sections.role.title')}
                </label>
                <div className="flex flex-wrap gap-2">
                  {extractRoleNames(user.roles).map((role) => (
                    <Chip
                      key={role}
                      size="sm"
                      classNames={{
                        base: 'bg-primary/10 text-primary',
                      }}
                    >
                      {role
                        .replace(/_/g, ' ')
                        .toLowerCase()
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                    </Chip>
                  ))}
                </div>
              </div>
            )}
            <div className="@3xl:col-span-2">
              <Controller
                control={methods.control}
                name="bio"
                render={({ field: { onChange, value } }) => (
                  <QuillEditor
                    value={value ?? ''}
                    onChange={onChange}
                    label={t(
                      'account.settings.personalInfo.sections.bio.title'
                    )}
                    className="[&_.ql-editor]:min-h-[100px]"
                    labelClassName="font-medium text-gray-700 mb-1.5"
                  />
                )}
              />
            </div>
          </FormGroup>
        </div>

        <FormFooter
          isLoading={isLoading}
          isDisabled={!methods.formState.isDirty}
          altBtnText={t('account.settings.profileSettings.buttons.cancel')}
          submitBtnText={t('account.settings.profileSettings.buttons.save')}
          handleAltBtn={() =>
            methods.reset(defaultComprehensiveProfileValues(user as unknown as Record<string, unknown>))
          }
        />
      </form>
    </FormProvider>
  );
}
