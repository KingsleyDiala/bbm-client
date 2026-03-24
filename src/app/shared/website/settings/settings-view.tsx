'use client';

import { useState } from 'react';
import { useForm, FormProvider, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input } from 'rizzui';
import { Switch } from 'rizzui';
import { Textarea } from 'rizzui';
import { websiteApi, TWebsiteSettings } from '@/data/api/helper/fahrschule/website';
import FormFooter from '@/components/form-footer';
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
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

const pageHeader = {
  title: 'Website-Einstellungen',
  breadcrumb: [
    { name: 'Website', href: routes.website.index },
    { name: 'Einstellungen' },
  ],
};

export default function WebsiteSettingsView() {
  const t = useTranslations('common');
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  const { data, isLoading: isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await websiteApi.getSettings();
      return response.data.data;
    },
  });

  const methods = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    values: data ? {
      whatsapp_number: data.whatsapp_number || '',
      whatsapp_message: data.whatsapp_message || '',
      whatsapp_enabled: data.whatsapp_enabled ?? true,
      ga4_measurement_id: data.ga4_measurement_id || '',
      default_contact_email: data.default_contact_email || '',
      default_contact_phone: data.default_contact_phone || '',
      meta_title_suffix: data.meta_title_suffix || '',
    } : undefined,
  });

  const mutation = useMutation({
    mutationFn: (values: SettingsFormValues) => websiteApi.updateSettings(values),
    onSuccess: (response) => {
      toast.success(response.data.message || 'Einstellungen gespeichert');
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Fehler beim Speichern');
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
            <h3 className="mb-4 text-lg font-semibold">WhatsApp</h3>
            <div className="grid gap-4">
              <Switch
                label="WhatsApp-Button aktiviert"
                {...methods.register('whatsapp_enabled')}
                checked={methods.watch('whatsapp_enabled')}
                onChange={(e) => methods.setValue('whatsapp_enabled', (e.target as HTMLInputElement).checked)}
              />
              <Input
                label="WhatsApp-Nummer"
                placeholder="+49 123 4567890"
                {...methods.register('whatsapp_number')}
                error={methods.formState.errors.whatsapp_number?.message}
              />
              <Textarea
                label="Vordefinierte Nachricht"
                placeholder="Hallo, ich interessiere mich für..."
                {...methods.register('whatsapp_message')}
                error={methods.formState.errors.whatsapp_message?.message}
              />
            </div>
          </div>

          {/* Analytics Settings */}
          <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold">Google Analytics</h3>
            <Input
              label="GA4 Measurement ID"
              placeholder="G-XXXXXXXXXX"
              {...methods.register('ga4_measurement_id')}
              error={methods.formState.errors.ga4_measurement_id?.message}
            />
          </div>

          {/* Contact Defaults */}
          <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold">Kontakt-Standardwerte</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Standard-E-Mail für Kontaktformular"
                placeholder="info@ba-fahrschule.de"
                {...methods.register('default_contact_email')}
                error={methods.formState.errors.default_contact_email?.message}
              />
              <Input
                label="Standard-Telefonnummer"
                placeholder="+49 123 4567890"
                {...methods.register('default_contact_phone')}
                error={methods.formState.errors.default_contact_phone?.message}
              />
            </div>
          </div>

          {/* SEO Settings */}
          <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold">SEO</h3>
            <Input
              label="Meta-Titel-Suffix"
              placeholder=" | BA Fahrschule"
              {...methods.register('meta_title_suffix')}
              error={methods.formState.errors.meta_title_suffix?.message}
            />
            <p className="mt-1 text-sm text-gray-500">
              Wird an jeden Seitentitel angehängt, z.B. &quot;Führerscheine | BA Fahrschule&quot;
            </p>
          </div>

          <FormFooter isLoading={isLoading} submitBtnText="Speichern" />
        </form>
      </FormProvider>
    </>
  );
}
