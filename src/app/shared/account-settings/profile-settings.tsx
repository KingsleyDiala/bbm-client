'use client';

import React from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import {
  SubmitHandler,
  Controller,
  useForm,
  FormProvider,
} from 'react-hook-form';
import { PiEnvelopeSimple, PiSealCheckFill } from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import SelectBox from '@/components/ui/select';
import toast from 'react-hot-toast';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import AvatarUpload from '@/components/ui/file-upload/avatar-upload';
import {
  ProfileFormTypes,
  defaultValues,
} from '@/utils/validators/profile-settings.schema';
import FormGroup from '@/app/shared/form-group';
import FormFooter from '@/components/form-footer';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import cn from '@/utils/class-names';
import { useLayout } from '@/hooks/use-layout';
import { useBerylliumSidebars } from '@/layouts/beryllium/beryllium-utils';
import { LAYOUT_OPTIONS } from '@/config/enums';
import { useAuth } from '@/lib/auth-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import userApi from '@/data/api/general/user-api';
import ApiError from '@/components/ui/api-error';
import { NumberInput } from 'rizzui';
import compareObjects from '@/utils/compare-objects';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslations } from 'next-intl';
const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
});

export default function ProfileSettingsView() {
  const t = useTranslations('common.account.settings.profileSettings');
  const { showError } = useFeedbackModal();
  const { user: authUser, refreshAuth } = useAuth();
  const queryClient = useQueryClient();
  const userId = authUser?.id;

  // Initialize form methods first with empty/default values
  const methods = useForm<ProfileFormTypes>({
    mode: 'all',
    defaultValues: defaultValues(undefined),
  });

  // Fetch user data
  const user = useQuery({
    queryKey: ['user', userId],
    queryFn: () => userApi.getOne(userId ?? ''),
    enabled: !!userId,
    refetchOnWindowFocus: false,
    refetchOnMount: false, // Don't refetch if cached data is fresh
    staleTime: 1000 * 60 * 5, // 5 minutes freshness
  });

  // Handle error (v5 pattern)
  React.useEffect(() => {
    if (user.error) {
      showError(t('errors.loadUser'), { title: t('error') });
    }
  }, [user.error, t, showError]);

  // Update form values when user data changes
  React.useEffect(() => {
    if (user.data?.data.data) {
      methods.reset(defaultValues(user.data.data.data));
    }
  }, [user.data?.data.data, methods]);

  const onSubmit: SubmitHandler<ProfileFormTypes> = async (data) => {
    try {
      const userId = user.data?.data.data.id as string;

      const comparedObj: any = compareObjects(
        defaultValues(user?.data?.data.data),
        data
      );

      const response = await userApi.update(userId, comparedObj);

      await queryClient.invalidateQueries({ queryKey: ['user', userId] });

      user.refetch();

      // Refresh auth context to update user data
      await refreshAuth();

      methods.reset(defaultValues(response.data));

      toast.success(<Text as="b">{t('updateSuccess')}</Text>);
    } catch (error: any) {
      showError(
        error?.response?.data?.message ||
        error.message ||
        t('errors.saveData'),
        { title: t('error') }
      );
    }
  };

  if (user.isLoading || user.isRefetching) {
    return <LoadingSpinner className="h-full w-full" label={t('loading')} />;
  }

  if (user.isError) {
    return <ApiError error={user.error as any} retry={user.refetch} />;
  }

  return (
    <FormProvider {...methods}>
      <form className="@container" onSubmit={methods.handleSubmit(onSubmit)}>
        <ProfileHeader
          isVerified={!!user.data?.data.data.email_verified}
          url={user.data?.data.data.image?.url ?? ''}
          title={`${user.data?.data.data.first_name} ${
            user.data?.data.data.middle_name ?? ''
          } ${user.data?.data.data.last_name}`}
          description={t('description')}
        >
          <div className="w-full sm:w-auto md:ms-auto">
            <Button
              tag="span"
              className="dark:bg-gray-100 dark:text-white dark:focus:bg-gray-100"
              {...(user.data?.data.data.email_verified && { color: 'success' })}
            >
              {user.data?.data.data.email_verified
                ? t('emailVerified')
                : t('verifyEmail')}
            </Button>
          </div>
        </ProfileHeader>

        <div className="mx-auto mb-10 grid w-full max-w-screen-2xl gap-7 divide-y divide-dashed divide-gray-200 @2xl:gap-9 @3xl:gap-11">
          <FormGroup
            title={t('sections.loginEmail.title')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Input
              className="col-span-full"
              readOnly
              prefix={<PiEnvelopeSimple className="h-6 w-6 text-gray-500" />}
              placeholder={t('sections.loginEmail.placeholder')}
              prefixClassName="relative pe-2.5 before:w-[1px] before:h-[38px] before:absolute before:bg-gray-300 before:-top-[9px] before:right-0"
              {...methods.register('email')}
              error={methods.formState.errors.email?.message}
            />
          </FormGroup>

          <FormGroup
            title={t('sections.photo.title')}
            description={t('sections.photo.description')}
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
                        : methods.formState.errors?.image?.message?.toString()
                    }
                  />
                </div>
              )}
            />
          </FormGroup>

          <FormGroup
            title={t('sections.bio.title')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <div className="@3xl:col-span-2">
              <Controller
                control={methods.control}
                name="bio"
                render={({ field: { onChange, value } }) => (
                  <QuillEditor
                    value={value}
                    onChange={onChange}
                    className="[&>.ql-container_.ql-editor]:min-h-[100px]"
                    error={methods.formState.errors?.bio?.message}
                  />
                )}
              />
            </div>
          </FormGroup>

          <FormGroup
            title={t('sections.jobTitle.title')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <div className="col-span-full">
              <Controller
                control={methods.control}
                name="roles"
                render={({ field: { value, onChange } }) => (
                  <SelectBox
                    placeholder={t('sections.roles.placeholder')}
                    options={[]}
                    onChange={onChange}
                    value={value}
                    getOptionValue={(option) => option.value}
                    error={methods.formState.errors?.roles?.message}
                  />
                )}
              />
            </div>
          </FormGroup>

          <FormGroup
            title={t('sections.alternativeEmail.title')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
            description={t('sections.alternativeEmail.description')}
          >
            <Input
              prefix={<PiEnvelopeSimple className="h-6 w-6 text-gray-500" />}
              type="email"
              className="col-span-full"
              placeholder={t('sections.alternativeEmail.placeholder')}
              {...methods.register('alt_email')}
              error={methods.formState.errors.alt_email?.message}
            />
          </FormGroup>

          <FormGroup
            title={t('sections.alternativePhone.title')}
            description={t('sections.alternativePhone.description')}
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              control={methods.control}
              name="alt_phone"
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
        </div>
        <FormFooter
          isLoading={methods.formState.isSubmitting}
          isDisabled={!methods.formState.isDirty}
          altBtnText={t('buttons.cancel')}
          submitBtnText={t('buttons.save')}
        />
      </form>
    </FormProvider>
  );
}

export function ProfileHeader({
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

  return (
    <div
      className={cn(
        'relative z-0 -mx-4 px-4 pt-28 before:absolute before:start-0 before:top-0 before:h-40 before:w-full before:bg-gradient-to-r before:from-[#F8E1AF] before:to-[#F6CFCF] @3xl:pt-[190px] @3xl:before:h-[calc(100%-120px)] dark:before:from-[#bca981] dark:before:to-[#cbb4b4] md:-mx-5 md:px-5 lg:-mx-8 lg:px-8 xl:-mx-6 xl:px-6 3xl:-mx-[33px] 3xl:px-[33px] 4xl:-mx-10 4xl:px-10',
        layout === LAYOUT_OPTIONS.BERYLLIUM && expandedLeft
          ? 'before:start-5 3xl:before:start-[25px]'
          : 'xl:before:w-[calc(100%_+_10px)]'
      )}
    >
      <div className="relative z-10 mx-auto flex w-full max-w-screen-2xl flex-wrap items-end justify-start gap-6 border-b border-dashed border-gray-300 pb-10">
        <div className="relative -top-1/3 aspect-square w-[110px] overflow-hidden rounded-full border-[6px] border-white bg-gray-100 shadow-profilePic @2xl:w-[130px] @5xl:-top-2/3 @5xl:w-[150px] dark:border-gray-50 3xl:w-[200px]">
          {url ? (
            <Image
              src={url ?? ''}
              alt="profile-pic"
              priority
              fill
              sizes="(max-width: 768px) 100vw"
              className="aspect-auto"
            />
          ) : (
            <Skeleton className="h-full w-full rounded-full" />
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
