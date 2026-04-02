'use client';

import { useState } from 'react';
import { useForm, FormProvider, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Switch, Textarea, Button } from 'rizzui';
import { websiteApi } from '@/data/api/helper/fahrschule/website';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useTranslations } from 'next-intl';

const QUERY_KEY = ['website-settings'];

const settingsSchema = z.object({
  whatsapp_number: z.string().max(20).optional().nullable(),
  whatsapp_message: z.string().max(500).optional().nullable(),
  whatsapp_enabled: z.boolean().optional(),
  ga4_measurement_id: z.string().max(20).optional().nullable(),
  default_contact_email: z.string().email().max(100).optional().nullable().or(z.literal('')),
  default_contact_phone: z.string().max(20).optional().nullable(),
  meta_title_suffix: z.string().max(100).optional().nullable(),
  // Department contact details
  registration_phone: z.string().max(20).optional().nullable(),
  registration_email: z.string().email().max(100).optional().nullable().or(z.literal('')),
  billing_phone: z.string().max(20).optional().nullable(),
  billing_email: z.string().email().max(100).optional().nullable().or(z.literal('')),
  general_phone: z.string().max(20).optional().nullable(),
  general_email: z.string().email().max(100).optional().nullable().or(z.literal('')),
  // Office hours
  office_hours_weekday: z.string().max(200).optional().nullable(),
  office_hours_saturday: z.string().max(100).optional().nullable(),
  office_hours_sunday: z.string().max(100).optional().nullable(),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function WebsiteSettingsView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  const pageHeader = {
    title: t('settings.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('settings.breadcrumb') },
    ],
  };

  const { data, isLoading: isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await websiteApi.getSettings();
      return response.data.data;
    },
  });

  const methods = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      whatsapp_number: '',
      whatsapp_message: '',
      whatsapp_enabled: true,
      ga4_measurement_id: '',
      default_contact_email: '',
      default_contact_phone: '',
      meta_title_suffix: '',
      registration_phone: '',
      registration_email: '',
      billing_phone: '',
      billing_email: '',
      general_phone: '',
      general_email: '',
      office_hours_weekday: '',
      office_hours_saturday: '',
      office_hours_sunday: '',
    },
    values: data ? {
      whatsapp_number: data.whatsapp_number || '',
      whatsapp_message: data.whatsapp_message || '',
      whatsapp_enabled: data.whatsapp_enabled ?? true,
      ga4_measurement_id: data.ga4_measurement_id || '',
      default_contact_email: data.default_contact_email || '',
      default_contact_phone: data.default_contact_phone || '',
      meta_title_suffix: data.meta_title_suffix || '',
      registration_phone: data.registration_phone || '',
      registration_email: data.registration_email || '',
      billing_phone: data.billing_phone || '',
      billing_email: data.billing_email || '',
      general_phone: data.general_phone || '',
      general_email: data.general_email || '',
      office_hours_weekday: data.office_hours_weekday || '',
      office_hours_saturday: data.office_hours_saturday || '',
      office_hours_sunday: data.office_hours_sunday || '',
    } : undefined,
  });

  const mutation = useMutation({
    mutationFn: (values: SettingsFormValues) => websiteApi.updateSettings(values),
    onSuccess: (response) => {
      toast.success(response.data.message || t('settings.toast.saved'));
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('settings.toast.saveError'));
    },
    onSettled: () => setIsLoading(false),
  });

  const onSubmit: SubmitHandler<SettingsFormValues> = (values) => {
    setIsLoading(true);
    mutation.mutate(values);
  };

  if (isFetching) {
    return (
      <>
        <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-primary" />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-8">
          {/* WhatsApp Settings */}
          <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold">{t('settings.whatsapp.title')}</h3>
            <div className="grid gap-4">
              <Switch color="primary"
                label={t('settings.whatsapp.enabled')}
                {...methods.register('whatsapp_enabled')}
                checked={methods.watch('whatsapp_enabled')}
                onChange={(e) => methods.setValue('whatsapp_enabled', (e.target as HTMLInputElement).checked)}
              />
              <Input color="primary"
                label={t('settings.whatsapp.number')}
                placeholder={t('settings.whatsapp.numberPlaceholder')}
                {...methods.register('whatsapp_number')}
                error={methods.formState.errors.whatsapp_number?.message}
              />
              <Textarea color="primary"
                label={t('settings.whatsapp.message')}
                placeholder={t('settings.whatsapp.messagePlaceholder')}
                {...methods.register('whatsapp_message')}
                error={methods.formState.errors.whatsapp_message?.message}
              />
            </div>
          </div>

          {/* Analytics Settings */}
          <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold">{t('settings.analytics.title')}</h3>
            <Input color="primary"
              label={t('settings.analytics.measurementId')}
              placeholder={t('settings.analytics.measurementIdPlaceholder')}
              {...methods.register('ga4_measurement_id')}
              error={methods.formState.errors.ga4_measurement_id?.message}
            />
          </div>

          {/* Contact Defaults */}
          <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold">{t('settings.contact.title')}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input color="primary"
                label={t('settings.contact.email')}
                placeholder={t('settings.contact.emailPlaceholder')}
                {...methods.register('default_contact_email')}
                error={methods.formState.errors.default_contact_email?.message}
              />
              <Input color="primary"
                label={t('settings.contact.phone')}
                placeholder={t('settings.contact.phonePlaceholder')}
                {...methods.register('default_contact_phone')}
                error={methods.formState.errors.default_contact_phone?.message}
              />
            </div>
          </div>

          {/* Contact Departments */}
          <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold">{t('settings.departments.title')}</h3>
            <p className="mb-4 text-sm text-gray-500">{t('settings.departments.hint')}</p>

            {/* Registration */}
            <h4 className="mb-2 text-sm font-medium text-gray-700">{t('settings.departments.registration')}</h4>
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <Input color="primary"
                label={t('settings.departments.phone')}
                placeholder={t('settings.departments.phonePlaceholder')}
                {...methods.register('registration_phone')}
                error={methods.formState.errors.registration_phone?.message}
              />
              <Input color="primary"
                label={t('settings.departments.email')}
                placeholder={t('settings.departments.emailPlaceholder')}
                {...methods.register('registration_email')}
                error={methods.formState.errors.registration_email?.message}
              />
            </div>

            {/* Billing */}
            <h4 className="mb-2 text-sm font-medium text-gray-700">{t('settings.departments.billing')}</h4>
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <Input color="primary"
                label={t('settings.departments.phone')}
                placeholder={t('settings.departments.phonePlaceholder')}
                {...methods.register('billing_phone')}
                error={methods.formState.errors.billing_phone?.message}
              />
              <Input color="primary"
                label={t('settings.departments.email')}
                placeholder={t('settings.departments.emailPlaceholder')}
                {...methods.register('billing_email')}
                error={methods.formState.errors.billing_email?.message}
              />
            </div>

            {/* General */}
            <h4 className="mb-2 text-sm font-medium text-gray-700">{t('settings.departments.general')}</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input color="primary"
                label={t('settings.departments.phone')}
                placeholder={t('settings.departments.phonePlaceholder')}
                {...methods.register('general_phone')}
                error={methods.formState.errors.general_phone?.message}
              />
              <Input color="primary"
                label={t('settings.departments.email')}
                placeholder={t('settings.departments.emailPlaceholder')}
                {...methods.register('general_email')}
                error={methods.formState.errors.general_email?.message}
              />
            </div>
          </div>

          {/* Office Hours */}
          <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold">{t('settings.officeHours.title')}</h3>
            <p className="mb-4 text-sm text-gray-500">{t('settings.officeHours.hint')}</p>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input color="primary"
                label={t('settings.officeHours.weekday')}
                placeholder={t('settings.officeHours.weekdayPlaceholder')}
                {...methods.register('office_hours_weekday')}
                error={methods.formState.errors.office_hours_weekday?.message}
              />
              <Input color="primary"
                label={t('settings.officeHours.saturday')}
                placeholder={t('settings.officeHours.saturdayPlaceholder')}
                {...methods.register('office_hours_saturday')}
                error={methods.formState.errors.office_hours_saturday?.message}
              />
              <Input color="primary"
                label={t('settings.officeHours.sunday')}
                placeholder={t('settings.officeHours.sundayPlaceholder')}
                {...methods.register('office_hours_sunday')}
                error={methods.formState.errors.office_hours_sunday?.message}
              />
            </div>
          </div>

          {/* SEO Settings */}
          <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold">{t('settings.seo.title')}</h3>
            <Input color="primary"
              label={t('settings.seo.metaTitleSuffix')}
              placeholder={t('settings.seo.metaTitleSuffixPlaceholder')}
              {...methods.register('meta_title_suffix')}
              error={methods.formState.errors.meta_title_suffix?.message}
            />
            <p className="mt-1 text-sm text-gray-500">
              {t('settings.seo.metaTitleSuffixHint')}
            </p>
          </div>

          <div className="flex justify-end pt-6">
            <Button
              type="submit"
              color="primary"
              isLoading={isLoading}
              disabled={!methods.formState.isDirty}
            >
              {t('settings.actions.save')}
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
}
