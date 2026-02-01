'use client';

import { useEffect, useMemo, useCallback, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { Loader } from '@/components/ui/loader';
import cn from '@/utils/class-names';
import {
  companySettingsData,
  TCompanySettingsUpdate,
  TCancellationPolicyUpdate,
  TCancellationPolicyTier,
} from '@/data/api/helper/fahrschule/company-settings';
import { invoiceApiHelper } from '@/data/api/helper/fahrschule/invoice-data';
import {
  PiBankBold,
  PiCurrencyEurBold,
  PiBellRingingBold,
  PiFileTextBold,
  PiProhibitBold,
  PiPlusBold,
  PiTrashBold,
  PiGearBold,
  PiFilePdfBold,
  PiArrowsClockwiseBold,
} from 'react-icons/pi';
import MoneyInput from '@/components/ui/money-input';
import { useTranslations } from 'next-intl';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { QUERY_KEYS } from '@/config/query-config';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import SwitchComponent from '@/components/ui/switch-component';
import {
  isValidIban,
  isValidBic,
} from '@/app/shared/master-data/company-settings-schema';

// Types for financial settings form
type TranslationFn = (key: string) => string;

// Create financial settings schema
const createFinancialSettingsSchema = (t: TranslationFn) =>
  z.object({
    // Banking
    bank_name: z.string().max(100).optional().or(z.literal('')),
    bank_iban: z
      .string()
      .max(34)
      .refine(isValidIban, { message: t('validation.invalidIban') })
      .optional()
      .or(z.literal('')),
    bank_bic: z
      .string()
      .max(11)
      .refine(isValidBic, { message: t('validation.invalidBic') })
      .optional()
      .or(z.literal('')),
    bank_account_holder: z.string().max(100).optional().or(z.literal('')),
    // Credit Limits
    default_student_credit_limit: z
      .number()
      .min(0, t('validation.creditLimitPositive'))
      .max(999999.99)
      .optional()
      .nullable(),
    default_benefactor_credit_limit: z
      .number()
      .min(0, t('validation.creditLimitPositive'))
      .max(999999.99)
      .optional()
      .nullable(),
    // Billing Configuration
    billing_timing: z
      .enum(['IMMEDIATE', 'ON_COMPLETION'])
      .optional()
      .nullable(),
    // Invoice Configuration
    default_tax_rate: z.number().min(0).max(1).optional().nullable(),
    invoice_payment_terms_days: z
      .number()
      .min(1)
      .max(365)
      .optional()
      .nullable(),
    invoice_footer_text: z.string().max(1000).optional().or(z.literal('')),
    invoice_terms_conditions: z.string().max(2000).optional().or(z.literal('')),
    invoice_legal_disclaimer: z.string().max(1000).optional().or(z.literal('')),
    invoice_payment_instructions: z
      .string()
      .max(1000)
      .optional()
      .or(z.literal('')),
    // Invoice Display Toggles
    invoice_show_tax_id: z.boolean().optional().nullable(),
    invoice_show_vat_number: z.boolean().optional().nullable(),
    invoice_show_registration: z.boolean().optional().nullable(),
    invoice_show_court: z.boolean().optional().nullable(),
    invoice_show_directors: z.boolean().optional().nullable(),
    invoice_show_contact: z.boolean().optional().nullable(),
    invoice_hide_bank_when_paid: z.boolean().optional().nullable(),
    // Payment Reminder Settings (Mahnwesen)
    payment_reminder_enabled: z.boolean().optional().nullable(),
    payment_reminder_first_days: z
      .number()
      .min(1, t('validation.reminderDaysMin'))
      .max(90, t('validation.reminderDaysMax'))
      .optional()
      .nullable(),
    payment_reminder_second_days: z
      .number()
      .min(1, t('validation.reminderDaysMin'))
      .max(90, t('validation.reminderDaysMax'))
      .optional()
      .nullable(),
    payment_reminder_final_days: z
      .number()
      .min(1, t('validation.reminderDaysMin'))
      .max(90, t('validation.reminderDaysMax'))
      .optional()
      .nullable(),
    payment_reminder_restrict_booking: z.boolean().optional().nullable(),
    auto_mark_overdue: z.boolean().optional().nullable(),
    // Cost Estimate Settings
    cost_estimate_retention_days: z
      .number()
      .min(1)
      .max(365)
      .optional()
      .nullable(),
  });

type FinancialSettingsFormData = z.infer<
  ReturnType<typeof createFinancialSettingsSchema>
>;

const financialSettingsDefaultValues: FinancialSettingsFormData = {
  bank_name: '',
  bank_iban: '',
  bank_bic: '',
  bank_account_holder: '',
  default_student_credit_limit: 500,
  default_benefactor_credit_limit: 500,
  billing_timing: 'IMMEDIATE',
  // Invoice Configuration
  default_tax_rate: 0.19,
  invoice_payment_terms_days: 14,
  invoice_footer_text: '',
  invoice_terms_conditions: '',
  invoice_legal_disclaimer: '',
  invoice_payment_instructions: '',
  // Invoice Display Toggles
  invoice_show_tax_id: true,
  invoice_show_vat_number: true,
  invoice_show_registration: false,
  invoice_show_court: false,
  invoice_show_directors: false,
  invoice_show_contact: false,
  invoice_hide_bank_when_paid: false,
  // Payment Reminders
  payment_reminder_enabled: true,
  payment_reminder_first_days: 7,
  payment_reminder_second_days: 14,
  payment_reminder_final_days: 21,
  payment_reminder_restrict_booking: true,
  auto_mark_overdue: true,
  // Cost Estimate Settings
  cost_estimate_retention_days: 30,
};

export default function FinancialSettingsView() {
  const t = useTranslations('companySettings');
  const tForms = useTranslations('forms');
  const queryClient = useQueryClient();
  const { canUpdate } = useEntityPermissions('companySettings');
  const { showError } = useFeedbackModal();
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  // Cancellation policy state
  const [cancellationPolicyEnabled, setCancellationPolicyEnabled] =
    useState(false);
  const [defaultCancellationWindowHours, setDefaultCancellationWindowHours] =
    useState(24);
  const [
    defaultLateCancellationFeePercent,
    setDefaultLateCancellationFeePercent,
  ] = useState(100);
  const [cancellationTiers, setCancellationTiers] = useState<
    Omit<TCancellationPolicyTier, 'id'>[]
  >([]);
  const [cancellationPolicyDirty, setCancellationPolicyDirty] = useState(false);

  // Memoized sorted tiers for consistent rendering and performance
  const sortedCancellationTiers = useMemo(
    () =>
      [...cancellationTiers].sort((a, b) => a.hours_before - b.hours_before),
    [cancellationTiers]
  );

  // Validation schema with translated messages
  const financialSettingsSchema = useMemo(
    () => createFinancialSettingsSchema(t),
    [t]
  );

  // Fetch settings
  const {
    data: settings,
    isLoading,
    error,
  } = useQuery({
    queryKey: [QUERY_KEYS.COMPANY_SETTINGS],
    queryFn: async () => {
      const response = await companySettingsData.get();
      return response.data;
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: Partial<TCompanySettingsUpdate>) => {
      const response = await companySettingsData.update(data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData([QUERY_KEYS.COMPANY_SETTINGS], data.data);
      toast.success(data.message || t('messages.saved'));
    },
    onError: (err: any) => {
      showError(
        err.response?.data?.message || err.message || t('messages.saveError'),
        { title: t('messages.error') }
      );
    },
  });

  // Cancellation policy query
  const { data: cancellationPolicy, isLoading: isCancellationPolicyLoading } =
    useQuery({
      queryKey: [QUERY_KEYS.CANCELLATION_POLICY],
      queryFn: async () => {
        const response = await companySettingsData.getCancellationPolicy();
        return response.data.data;
      },
    });

  // Update cancellation policy state when data loads
  useEffect(() => {
    if (cancellationPolicy) {
      setCancellationPolicyEnabled(cancellationPolicy.enabled);
      setDefaultCancellationWindowHours(
        cancellationPolicy.default_cancellation_window_hours
      );
      setDefaultLateCancellationFeePercent(
        cancellationPolicy.default_late_cancellation_fee_percent
      );
      setCancellationTiers(
        cancellationPolicy.tiers.map((tier) => ({
          hours_before: tier.hours_before,
          fee_percent: tier.fee_percent,
        }))
      );
      setCancellationPolicyDirty(false);
    }
  }, [cancellationPolicy]);

  // Cancellation policy mutation
  const updateCancellationPolicyMutation = useMutation({
    mutationFn: async (data: TCancellationPolicyUpdate) => {
      const response = await companySettingsData.updateCancellationPolicy(data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.CANCELLATION_POLICY],
      });
      toast.success(data.message || t('messages.saved'));
      setCancellationPolicyDirty(false);
    },
    onError: (err: any) => {
      showError(
        err.response?.data?.message || err.message || t('messages.saveError'),
        { title: t('messages.error') }
      );
    },
  });

  // PDF Regeneration mutations
  const regenerateInvoicesMutation = useMutation({
    mutationFn: async () => {
      const response = await invoiceApiHelper.regenerateInvoices();
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || t('adminUtilities.regenerateSuccess'));
    },
    onError: (err: any) => {
      showError(
        err.response?.data?.message ||
          err.message ||
          t('adminUtilities.regenerateError'),
        { title: t('messages.error') }
      );
    },
  });

  const regenerateReceiptsMutation = useMutation({
    mutationFn: async () => {
      const response = await invoiceApiHelper.regenerateReceipts();
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || t('adminUtilities.regenerateSuccess'));
    },
    onError: (err: any) => {
      showError(
        err.response?.data?.message ||
          err.message ||
          t('adminUtilities.regenerateError'),
        { title: t('messages.error') }
      );
    },
  });

  const regenerateCreditNotesMutation = useMutation({
    mutationFn: async () => {
      const response = await invoiceApiHelper.regenerateCreditNotes();
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || t('adminUtilities.regenerateSuccess'));
    },
    onError: (err: any) => {
      showError(
        err.response?.data?.message ||
          err.message ||
          t('adminUtilities.regenerateError'),
        { title: t('messages.error') }
      );
    },
  });

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FinancialSettingsFormData>({
    resolver: zodResolver(financialSettingsSchema),
    defaultValues: financialSettingsDefaultValues,
    mode: 'onChange',
  });

  // Helper function to transform settings into form values
  const getFormValuesFromSettings = useCallback(
    (settingsData: typeof settings): FinancialSettingsFormData => ({
      bank_name: settingsData?.bank_name || '',
      bank_iban: settingsData?.bank_iban || '',
      bank_bic: settingsData?.bank_bic || '',
      bank_account_holder: settingsData?.bank_account_holder || '',
      default_student_credit_limit: settingsData?.default_student_credit_limit
        ? Number(settingsData.default_student_credit_limit)
        : 500,
      default_benefactor_credit_limit:
        settingsData?.default_benefactor_credit_limit
          ? Number(settingsData.default_benefactor_credit_limit)
          : 500,
      billing_timing: settingsData?.billing_timing || 'IMMEDIATE',
      // Invoice Configuration
      default_tax_rate: settingsData?.default_tax_rate
        ? Number(settingsData.default_tax_rate)
        : 0.19,
      invoice_payment_terms_days:
        settingsData?.invoice_payment_terms_days ?? 14,
      invoice_footer_text: settingsData?.invoice_footer_text || '',
      invoice_terms_conditions: settingsData?.invoice_terms_conditions || '',
      invoice_legal_disclaimer: settingsData?.invoice_legal_disclaimer || '',
      invoice_payment_instructions:
        settingsData?.invoice_payment_instructions || '',
      // Invoice Display Toggles
      invoice_show_tax_id: settingsData?.invoice_show_tax_id ?? true,
      invoice_show_vat_number: settingsData?.invoice_show_vat_number ?? true,
      invoice_show_registration:
        settingsData?.invoice_show_registration ?? false,
      invoice_show_court: settingsData?.invoice_show_court ?? false,
      invoice_show_directors: settingsData?.invoice_show_directors ?? false,
      invoice_show_contact: settingsData?.invoice_show_contact ?? false,
      invoice_hide_bank_when_paid:
        settingsData?.invoice_hide_bank_when_paid ?? false,
      // Payment Reminders
      payment_reminder_enabled: settingsData?.payment_reminder_enabled ?? true,
      payment_reminder_first_days:
        settingsData?.payment_reminder_first_days ?? 7,
      payment_reminder_second_days:
        settingsData?.payment_reminder_second_days ?? 14,
      payment_reminder_final_days:
        settingsData?.payment_reminder_final_days ?? 21,
      payment_reminder_restrict_booking:
        settingsData?.payment_reminder_restrict_booking ?? true,
      auto_mark_overdue: settingsData?.auto_mark_overdue ?? true,
      // Cost Estimate Settings
      cost_estimate_retention_days:
        settingsData?.cost_estimate_retention_days ?? 30,
    }),
    []
  );

  // Reset form when settings load
  useEffect(() => {
    if (settings) {
      reset(getFormValuesFromSettings(settings));
    }
  }, [settings, reset, getFormValuesFromSettings]);

  const onSubmit = (data: FinancialSettingsFormData) => {
    if (!settings) return;

    // Only send fields that have changed
    const changedFields: Partial<TCompanySettingsUpdate> = {};

    // Helper to normalize values for comparison (treat empty string as null)
    const normalize = (val: string | number | boolean | null | undefined) => {
      if (val === '' || val === undefined) return null;
      return val;
    };

    // Check if field is a boolean field
    const isBooleanField = (field: string) =>
      field === 'payment_reminder_enabled' ||
      field === 'payment_reminder_restrict_booking' ||
      field === 'auto_mark_overdue' ||
      field === 'invoice_hide_bank_when_paid' ||
      field === 'invoice_show_tax_id' ||
      field === 'invoice_show_vat_number' ||
      field === 'invoice_show_registration' ||
      field === 'invoice_show_court' ||
      field === 'invoice_show_directors' ||
      field === 'invoice_show_contact';

    // Fields to check
    const fieldsToCheck: (keyof FinancialSettingsFormData)[] = [
      'bank_name',
      'bank_iban',
      'bank_bic',
      'bank_account_holder',
      'default_student_credit_limit',
      'default_benefactor_credit_limit',
      'billing_timing',
      // Invoice Configuration
      'default_tax_rate',
      'invoice_payment_terms_days',
      'invoice_footer_text',
      'invoice_terms_conditions',
      'invoice_legal_disclaimer',
      'invoice_payment_instructions',
      // Invoice Display Toggles
      'invoice_show_tax_id',
      'invoice_show_vat_number',
      'invoice_show_registration',
      'invoice_show_court',
      'invoice_show_directors',
      'invoice_show_contact',
      'invoice_hide_bank_when_paid',
      // Payment Reminders
      'payment_reminder_enabled',
      'payment_reminder_first_days',
      'payment_reminder_second_days',
      'payment_reminder_final_days',
      'payment_reminder_restrict_booking',
      'auto_mark_overdue',
      // Cost Estimate Settings
      'cost_estimate_retention_days',
    ];

    for (const field of fieldsToCheck) {
      // For credit limits, compare as numbers
      if (
        field === 'default_student_credit_limit' ||
        field === 'default_benefactor_credit_limit'
      ) {
        const newNum = data[field] ?? null;
        const oldNum = settings[field] ? Number(settings[field]) : null;
        if (newNum !== oldNum) {
          (changedFields as Record<string, unknown>)[field] = newNum;
        }
        // For boolean fields, compare directly
      } else if (isBooleanField(field)) {
        const newBool = data[field] as boolean;
        const oldBool = settings[field as keyof typeof settings] as boolean;
        if (newBool !== oldBool) {
          (changedFields as Record<string, unknown>)[field] = newBool;
        }
        // For number fields (reminder days)
      } else if (field.includes('_days')) {
        const newNum = data[field] as number;
        const oldNum = settings[field as keyof typeof settings] as number;
        if (newNum !== oldNum) {
          (changedFields as Record<string, unknown>)[field] = newNum;
        }
      } else {
        const newValue = normalize(data[field]);
        const oldValue = normalize(
          settings[field as keyof typeof settings] as string | number | null
        );
        if (newValue !== oldValue) {
          (changedFields as Record<string, unknown>)[field] = newValue;
        }
      }
    }

    // Only submit if there are changes
    if (Object.keys(changedFields).length === 0) {
      return;
    }

    updateMutation.mutate(changedFields);
  };

  const handleResetForm = () => {
    if (settings) {
      reset(getFormValuesFromSettings(settings));
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader size="xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Text className="text-red-500">{t('messages.loadError')}</Text>
      </div>
    );
  }

  // Tab definitions
  const tabs = [
    {
      id: 'banking',
      label: t('tabs.banking'),
      icon: <PiBankBold className="h-4 w-4" />,
    },
    {
      id: 'financial',
      label: t('tabs.financial'),
      icon: <PiCurrencyEurBold className="h-4 w-4" />,
    },
    {
      id: 'invoiceDisplay',
      label: t('tabs.invoiceDisplay'),
      icon: <PiFileTextBold className="h-4 w-4" />,
    },
    {
      id: 'paymentReminders',
      label: t('tabs.paymentReminders'),
      icon: <PiBellRingingBold className="h-4 w-4" />,
    },
    {
      id: 'cancellationPolicy',
      label: t('tabs.cancellationPolicy'),
      icon: <PiProhibitBold className="h-4 w-4" />,
    },
    {
      id: 'adminUtilities',
      label: t('tabs.adminUtilities'),
      icon: <PiGearBold className="h-4 w-4" />,
    },
  ];

  // Section: Banking
  const renderBanking = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <PiBankBold className="h-5 w-5 text-primary" />
        </div>
        <div>
          <Title as="h3" className="text-lg font-semibold">
            {t('tabs.banking')}
          </Title>
          <Text className="text-sm text-gray-500">
            {t('banking.description')}
          </Text>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Controller
          name="bank_name"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.bankName')}
              placeholder={t('placeholders.bankName')}
              error={errors.bank_name?.message}
            />
          )}
        />
        <Controller
          name="bank_account_holder"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.accountHolder')}
              placeholder={t('placeholders.accountHolder')}
              error={errors.bank_account_holder?.message}
            />
          )}
        />
        <Controller
          name="bank_iban"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.iban')}
              placeholder={t('placeholders.iban')}
              error={errors.bank_iban?.message}
            />
          )}
        />
        <Controller
          name="bank_bic"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.bic')}
              placeholder={t('placeholders.bic')}
              error={errors.bank_bic?.message}
            />
          )}
        />
      </div>
    </div>
  );

  // Section: Financial (Credit Limits & Billing)
  const renderFinancial = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
          <PiCurrencyEurBold className="h-5 w-5 text-green-600" />
        </div>
        <div>
          <Title as="h3" className="text-lg font-semibold">
            {t('tabs.financial')}
          </Title>
          <Text className="text-sm text-gray-500">
            {t('financial.description')}
          </Text>
        </div>
      </div>

      {/* Credit Limits */}
      <div className="grid gap-8 md:grid-cols-2">
        <Controller
          name="default_student_credit_limit"
          control={control}
          render={({ field }) => (
            <MoneyInput
              label={t('financial.studentCreditLimit')}
              value={field.value ?? 500}
              onValueChange={(val) => field.onChange(val ?? 500)}
              placeholder="500,00"
              errorMessage={errors.default_student_credit_limit?.message}
              minValue={0}
              maxValue={999999.99}
            />
          )}
        />
        <Controller
          name="default_benefactor_credit_limit"
          control={control}
          render={({ field }) => (
            <MoneyInput
              label={t('financial.benefactorCreditLimit')}
              value={field.value ?? 500}
              onValueChange={(val) => field.onChange(val ?? 500)}
              placeholder="500,00"
              errorMessage={errors.default_benefactor_credit_limit?.message}
              minValue={0}
              maxValue={999999.99}
            />
          )}
        />
      </div>

      {/* Note about credit limits */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <Text className="text-sm text-blue-800">{t('financial.note')}</Text>
      </div>

      {/* Billing Timing Section */}
      <div className="border-t border-gray-200 pt-6">
        <Text className="mb-2 font-medium text-gray-900">
          {t('financial.billingTiming.title')}
        </Text>
        <Text className="mb-6 text-sm text-gray-500">
          {t('financial.billingTiming.description')}
        </Text>
        <Controller
          name="billing_timing"
          control={control}
          render={({ field }) => (
            <div className="space-y-4">
              <label
                className={cn(
                  'flex cursor-pointer items-start gap-4 rounded-lg border-2 p-4 transition-all',
                  field.value === 'IMMEDIATE'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                )}
              >
                <input
                  type="radio"
                  name="billing_timing"
                  value="IMMEDIATE"
                  checked={field.value === 'IMMEDIATE'}
                  onChange={() => field.onChange('IMMEDIATE')}
                  className="mt-1 h-4 w-4 text-primary focus:ring-primary"
                />
                <div className="flex-1">
                  <Text className="font-medium text-gray-900">
                    {t('financial.billingTiming.immediate')}
                  </Text>
                  <Text className="mt-1 text-sm text-gray-500">
                    {t('financial.billingTiming.immediateDesc')}
                  </Text>
                </div>
              </label>
              <label
                className={cn(
                  'flex cursor-pointer items-start gap-4 rounded-lg border-2 p-4 transition-all',
                  field.value === 'ON_COMPLETION'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                )}
              >
                <input
                  type="radio"
                  name="billing_timing"
                  value="ON_COMPLETION"
                  checked={field.value === 'ON_COMPLETION'}
                  onChange={() => field.onChange('ON_COMPLETION')}
                  className="mt-1 h-4 w-4 text-primary focus:ring-primary"
                />
                <div className="flex-1">
                  <Text className="font-medium text-gray-900">
                    {t('financial.billingTiming.onCompletion')}
                  </Text>
                  <Text className="mt-1 text-sm text-gray-500">
                    {t('financial.billingTiming.onCompletionDesc')}
                  </Text>
                </div>
              </label>
            </div>
          )}
        />
      </div>

      {/* Cost Estimate Retention Section */}
      <div className="border-t border-gray-200 pt-6">
        <Text className="mb-2 font-medium text-gray-900">
          {t('financial.costEstimateRetention.title')}
        </Text>
        <Text className="mb-4 text-sm text-gray-500">
          {t('financial.costEstimateRetention.description')}
        </Text>
        <Controller
          name="cost_estimate_retention_days"
          control={control}
          render={({ field }) => (
            <div className="max-w-xs">
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  color="primary"
                  value={field.value ?? 30}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  min={1}
                  max={365}
                  className="w-24"
                />
                <Text className="text-sm text-gray-500">
                  {t('financial.costEstimateRetention.days')}
                </Text>
              </div>
              <Text className="mt-2 text-xs text-gray-500">
                {t('financial.costEstimateRetention.helper')}
              </Text>
            </div>
          )}
        />
        {/* Info box about student estimates */}
        <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
          <Text className="text-sm text-blue-800">
            {t('financial.costEstimateRetention.studentNote')}
          </Text>
        </div>
      </div>
    </div>
  );

  // Section: Invoice Display Settings
  const renderInvoiceDisplay = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
          <PiFileTextBold className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <Title as="h3" className="text-lg font-semibold">
            {t('tabs.invoiceDisplay')}
          </Title>
          <Text className="text-sm text-gray-500">
            {t('invoiceDisplay.description')}
          </Text>
        </div>
      </div>

      {/* Payment Terms Section */}
      <div className="border-b border-gray-200 pb-6">
        <Text className="mb-4 font-medium text-gray-900">
          {t('invoiceDisplay.sections.paymentTerms')}
        </Text>
        <div className="grid gap-6 md:grid-cols-2">
          <Controller
            name="invoice_payment_terms_days"
            control={control}
            render={({ field }) => (
              <div>
                <Input
                  type="number"
                  label={t('invoiceDisplay.paymentTerms.days')}
                  value={field.value ?? 14}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  min={1}
                  max={365}
                  color="primary"
                />
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.paymentTerms.daysDesc')}
                </Text>
              </div>
            )}
          />
          <Controller
            name="default_tax_rate"
            control={control}
            render={({ field }) => (
              <div>
                <Input
                  type="number"
                  label={t('invoiceDisplay.paymentTerms.taxRate')}
                  value={field.value ?? 0.19}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  min={0}
                  max={1}
                  step={0.01}
                  color="primary"
                />
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.paymentTerms.taxRateDesc')}
                </Text>
              </div>
            )}
          />
        </div>
      </div>

      {/* Custom Texts Section */}
      <div className="border-b border-gray-200 pb-6">
        <Text className="mb-4 font-medium text-gray-900">
          {t('invoiceDisplay.sections.customTexts')}
        </Text>
        <div className="space-y-4">
          <Controller
            name="invoice_footer_text"
            control={control}
            render={({ field }) => (
              <div>
                <Input
                  {...field}
                  label={t('invoiceDisplay.customTexts.footerText')}
                  placeholder={t(
                    'invoiceDisplay.customTexts.footerPlaceholder'
                  )}
                  color="primary"
                />
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.customTexts.footerTextDesc')}
                </Text>
              </div>
            )}
          />
          <Controller
            name="invoice_payment_instructions"
            control={control}
            render={({ field }) => (
              <div>
                <Input
                  {...field}
                  label={t('invoiceDisplay.customTexts.paymentInstructions')}
                  placeholder={t(
                    'invoiceDisplay.customTexts.paymentInstructionsPlaceholder'
                  )}
                  color="primary"
                />
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.customTexts.paymentInstructionsDesc')}
                </Text>
              </div>
            )}
          />
          <Controller
            name="invoice_terms_conditions"
            control={control}
            render={({ field }) => (
              <div>
                <Input
                  {...field}
                  label={t('invoiceDisplay.customTexts.termsConditions')}
                  placeholder={t(
                    'invoiceDisplay.customTexts.termsConditionsPlaceholder'
                  )}
                  color="primary"
                />
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.customTexts.termsConditionsDesc')}
                </Text>
              </div>
            )}
          />
          <Controller
            name="invoice_legal_disclaimer"
            control={control}
            render={({ field }) => (
              <div>
                <Input
                  {...field}
                  label={t('invoiceDisplay.customTexts.legalDisclaimer')}
                  placeholder={t(
                    'invoiceDisplay.customTexts.legalDisclaimerPlaceholder'
                  )}
                  color="primary"
                />
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.customTexts.legalDisclaimerDesc')}
                </Text>
              </div>
            )}
          />
        </div>
      </div>

      {/* Display Toggles Section */}
      <div className="border-b border-gray-200 pb-6">
        <Text className="mb-2 font-medium text-gray-900">
          {t('invoiceDisplay.toggles.title')}
        </Text>
        <Text className="mb-4 text-sm text-gray-500">
          {t('invoiceDisplay.toggles.description')}
        </Text>
        <div className="grid gap-4 md:grid-cols-2">
          {/* Tax ID Toggle */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <Text className="font-medium text-gray-900">
                  {t('invoiceDisplay.toggles.showTaxId')}
                </Text>
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.toggles.showTaxIdDesc')}
                </Text>
              </div>
              <Controller
                name="invoice_show_tax_id"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <SwitchComponent
                    isSelected={value ?? true}
                    onChange={onChange}
                  />
                )}
              />
            </div>
          </div>

          {/* VAT Number Toggle */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <Text className="font-medium text-gray-900">
                  {t('invoiceDisplay.toggles.showVatNumber')}
                </Text>
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.toggles.showVatNumberDesc')}
                </Text>
              </div>
              <Controller
                name="invoice_show_vat_number"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <SwitchComponent
                    isSelected={value ?? true}
                    onChange={onChange}
                  />
                )}
              />
            </div>
          </div>

          {/* Registration Number Toggle */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <Text className="font-medium text-gray-900">
                  {t('invoiceDisplay.toggles.showRegistration')}
                </Text>
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.toggles.showRegistrationDesc')}
                </Text>
              </div>
              <Controller
                name="invoice_show_registration"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <SwitchComponent
                    isSelected={value ?? false}
                    onChange={onChange}
                  />
                )}
              />
            </div>
          </div>

          {/* Court Toggle */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <Text className="font-medium text-gray-900">
                  {t('invoiceDisplay.toggles.showCourt')}
                </Text>
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.toggles.showCourtDesc')}
                </Text>
              </div>
              <Controller
                name="invoice_show_court"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <SwitchComponent
                    isSelected={value ?? false}
                    onChange={onChange}
                  />
                )}
              />
            </div>
          </div>

          {/* Directors Toggle */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <Text className="font-medium text-gray-900">
                  {t('invoiceDisplay.toggles.showDirectors')}
                </Text>
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.toggles.showDirectorsDesc')}
                </Text>
              </div>
              <Controller
                name="invoice_show_directors"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <SwitchComponent
                    isSelected={value ?? false}
                    onChange={onChange}
                  />
                )}
              />
            </div>
          </div>

          {/* Contact Toggle */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <Text className="font-medium text-gray-900">
                  {t('invoiceDisplay.toggles.showContact')}
                </Text>
                <Text className="mt-1 text-xs text-gray-500">
                  {t('invoiceDisplay.toggles.showContactDesc')}
                </Text>
              </div>
              <Controller
                name="invoice_show_contact"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <SwitchComponent
                    isSelected={value ?? false}
                    onChange={onChange}
                  />
                )}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Behavior Section */}
      <div>
        <Text className="mb-4 font-medium text-gray-900">
          {t('invoiceDisplay.sections.behavior')}
        </Text>
        {/* Hide Bank Details When Paid */}
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <Text className="font-medium text-gray-900">
                {t('invoiceDisplay.hideBankWhenPaid')}
              </Text>
              <Text className="mt-1 text-sm text-gray-500">
                {t('invoiceDisplay.hideBankWhenPaidDesc')}
              </Text>
            </div>
            <Controller
              name="invoice_hide_bank_when_paid"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value ?? false}
                  onChange={onChange}
                />
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );

  // Section: Payment Reminders
  const renderPaymentReminders = () => {
    const isEnabled = watch('payment_reminder_enabled');

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
            <PiBellRingingBold className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <Title as="h3" className="text-lg font-semibold">
              {t('tabs.paymentReminders')}
            </Title>
            <Text className="text-sm text-gray-500">
              {t('paymentReminders.description')}
            </Text>
          </div>
        </div>

        {/* Enable/Disable Payment Reminders */}
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <Text className="font-medium text-gray-900">
                {t('paymentReminders.enabled')}
              </Text>
              <Text className="mt-1 text-sm text-gray-500">
                {t('paymentReminders.enabledDesc')}
              </Text>
            </div>
            <Controller
              name="payment_reminder_enabled"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value ?? true}
                  onChange={onChange}
                />
              )}
            />
          </div>
        </div>

        {/* Reminder Schedule - Only show when enabled */}
        {isEnabled && (
          <>
            <div>
              <Text className="mb-4 font-medium text-gray-900">
                {t('paymentReminders.schedule.title')}
              </Text>
              <Text className="mb-4 text-sm text-gray-500">
                {t('paymentReminders.schedule.description')}
              </Text>
              <div className="grid gap-4 md:grid-cols-3">
                <Controller
                  name="payment_reminder_first_days"
                  control={control}
                  render={({ field }) => (
                    <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
                      <Text className="mb-2 text-sm font-medium text-gray-700">
                        {t('paymentReminders.schedule.firstReminder')}
                      </Text>
                      <div className="flex items-center gap-2">
                        <Input
                          {...field}
                          type="number"
                          min={1}
                          max={90}
                          color="primary"
                          value={field.value ?? 7}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                          error={errors.payment_reminder_first_days?.message}
                          className="w-20"
                        />
                        <Text className="text-sm text-gray-500">
                          {t('paymentReminders.schedule.daysAfterDue')}
                        </Text>
                      </div>
                    </div>
                  )}
                />
                <Controller
                  name="payment_reminder_second_days"
                  control={control}
                  render={({ field }) => (
                    <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
                      <Text className="mb-2 text-sm font-medium text-gray-700">
                        {t('paymentReminders.schedule.secondReminder')}
                      </Text>
                      <div className="flex items-center gap-2">
                        <Input
                          {...field}
                          type="number"
                          min={1}
                          max={90}
                          color="primary"
                          value={field.value ?? 14}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                          error={errors.payment_reminder_second_days?.message}
                          className="w-20"
                        />
                        <Text className="text-sm text-gray-500">
                          {t('paymentReminders.schedule.daysAfterDue')}
                        </Text>
                      </div>
                    </div>
                  )}
                />
                <Controller
                  name="payment_reminder_final_days"
                  control={control}
                  render={({ field }) => (
                    <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
                      <Text className="mb-2 text-sm font-medium text-gray-700">
                        {t('paymentReminders.schedule.thirdReminder')}
                      </Text>
                      <div className="flex items-center gap-2">
                        <Input
                          {...field}
                          type="number"
                          min={1}
                          max={90}
                          color="primary"
                          value={field.value ?? 21}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                          error={errors.payment_reminder_final_days?.message}
                          className="w-20"
                        />
                        <Text className="text-sm text-gray-500">
                          {t('paymentReminders.schedule.daysAfterDue')}
                        </Text>
                      </div>
                    </div>
                  )}
                />
              </div>
              {/* Info about final notice */}
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
                <Text className="text-sm text-amber-800">
                  {t('paymentReminders.schedule.finalNoticeInfo')}
                </Text>
              </div>
            </div>

            {/* Booking Restriction Setting */}
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <Text className="font-medium text-gray-900">
                    {t('paymentReminders.restrictBooking')}
                  </Text>
                  <Text className="mt-1 text-sm text-gray-500">
                    {t('paymentReminders.restrictBookingDesc')}
                  </Text>
                </div>
                <Controller
                  name="payment_reminder_restrict_booking"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <SwitchComponent
                      isSelected={value ?? true}
                      onChange={onChange}
                    />
                  )}
                />
              </div>
            </div>
          </>
        )}

        {/* Auto-Mark Overdue Setting */}
        <div className="border-t border-gray-200 pt-6">
          <Text className="mb-4 font-medium text-gray-900">
            {t('paymentReminders.autoOverdue.title')}
          </Text>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <Text className="font-medium text-gray-900">
                  {t('paymentReminders.autoOverdue.enabled')}
                </Text>
                <Text className="mt-1 text-sm text-gray-500">
                  {t('paymentReminders.autoOverdue.enabledDesc')}
                </Text>
              </div>
              <Controller
                name="auto_mark_overdue"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <SwitchComponent
                    isSelected={value ?? true}
                    onChange={onChange}
                  />
                )}
              />
            </div>
          </div>
        </div>

        {/* Info box about cron jobs */}
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <Text className="text-sm text-blue-800">
            {t('paymentReminders.cronInfo')}
          </Text>
        </div>
      </div>
    );
  };

  // Helper functions for cancellation policy
  const addCancellationTier = () => {
    // Find next available hour slot (24, 48, 72, etc.)
    const existingHours = cancellationTiers.map((t) => t.hours_before);
    let nextHours = 24;
    while (existingHours.includes(nextHours)) {
      nextHours += 24;
    }
    setCancellationTiers([
      ...cancellationTiers,
      { hours_before: nextHours, fee_percent: 50 },
    ]);
    setCancellationPolicyDirty(true);
  };

  const removeCancellationTier = (hoursToRemove: number) => {
    setCancellationTiers(
      cancellationTiers.filter((tier) => tier.hours_before !== hoursToRemove)
    );
    setCancellationPolicyDirty(true);
  };

  const updateCancellationTier = (
    originalHours: number,
    field: 'hours_before' | 'fee_percent',
    value: number
  ) => {
    // Prevent duplicate hours_before values
    if (
      field === 'hours_before' &&
      cancellationTiers.some(
        (tier) =>
          tier.hours_before === value && tier.hours_before !== originalHours
      )
    ) {
      showError(t('validation.duplicateTierHours'), {
        title: t('messages.error'),
      });
      return;
    }

    const newTiers = cancellationTiers.map((tier) =>
      tier.hours_before === originalHours ? { ...tier, [field]: value } : tier
    );
    setCancellationTiers(newTiers);
    setCancellationPolicyDirty(true);
  };

  const handleSaveCancellationPolicy = () => {
    updateCancellationPolicyMutation.mutate({
      enabled: cancellationPolicyEnabled,
      default_cancellation_window_hours: defaultCancellationWindowHours,
      default_late_cancellation_fee_percent: defaultLateCancellationFeePercent,
      tiers: sortedCancellationTiers, // Already sorted via useMemo
    });
  };

  const handleResetCancellationPolicy = () => {
    if (cancellationPolicy) {
      setCancellationPolicyEnabled(cancellationPolicy.enabled);
      setDefaultCancellationWindowHours(
        cancellationPolicy.default_cancellation_window_hours
      );
      setDefaultLateCancellationFeePercent(
        cancellationPolicy.default_late_cancellation_fee_percent
      );
      setCancellationTiers(
        cancellationPolicy.tiers.map((tier) => ({
          hours_before: tier.hours_before,
          fee_percent: tier.fee_percent,
        }))
      );
      setCancellationPolicyDirty(false);
    }
  };

  // Section: Cancellation Policy
  const renderCancellationPolicy = () => {
    if (isCancellationPolicyLoading) {
      return (
        <div className="flex h-48 items-center justify-center">
          <Loader size="lg" />
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
            <PiProhibitBold className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <Title as="h3" className="text-lg font-semibold">
              {t('tabs.cancellationPolicy')}
            </Title>
            <Text className="text-sm text-gray-500">
              {t('cancellationPolicy.description')}
            </Text>
          </div>
        </div>

        {/* Enable/Disable Multi-Tier Policy */}
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <Text className="font-medium text-gray-900">
                {t('cancellationPolicy.enableMultiTier')}
              </Text>
              <Text className="mt-1 text-sm text-gray-500">
                {t('cancellationPolicy.enableMultiTierDesc')}
              </Text>
            </div>
            <SwitchComponent
              isSelected={cancellationPolicyEnabled}
              onChange={() => {
                setCancellationPolicyEnabled(!cancellationPolicyEnabled);
                setCancellationPolicyDirty(true);
              }}
            />
          </div>
        </div>

        {/* Default Settings (used when multi-tier is disabled) */}
        {!cancellationPolicyEnabled && (
          <div className="space-y-4">
            <Text className="font-medium text-gray-900">
              {t('cancellationPolicy.defaultSettings')}
            </Text>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Text className="mb-2 text-sm font-medium text-gray-700">
                  {t('cancellationPolicy.windowHours')}
                </Text>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min={1}
                    max={168}
                    color="primary"
                    value={defaultCancellationWindowHours}
                    onChange={(e) => {
                      setDefaultCancellationWindowHours(Number(e.target.value));
                      setCancellationPolicyDirty(true);
                    }}
                    className="w-24"
                  />
                  <Text className="text-sm text-gray-500">
                    {t('cancellationPolicy.hoursBeforeStart')}
                  </Text>
                </div>
              </div>
              <div>
                <Text className="mb-2 text-sm font-medium text-gray-700">
                  {t('cancellationPolicy.feePercent')}
                </Text>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    color="primary"
                    value={defaultLateCancellationFeePercent}
                    onChange={(e) => {
                      setDefaultLateCancellationFeePercent(
                        Number(e.target.value)
                      );
                      setCancellationPolicyDirty(true);
                    }}
                    className="w-24"
                  />
                  <Text className="text-sm text-gray-500">%</Text>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <Text className="text-sm text-blue-800">
                {t('cancellationPolicy.defaultSettingsNote')}
              </Text>
            </div>
          </div>
        )}

        {/* Multi-Tier Configuration */}
        {cancellationPolicyEnabled && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Text className="font-medium text-gray-900">
                {t('cancellationPolicy.tiers.title')}
              </Text>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCancellationTier}
                className="flex items-center gap-1"
              >
                <PiPlusBold className="h-4 w-4" />
                {t('cancellationPolicy.tiers.add')}
              </Button>
            </div>

            <Text className="text-sm text-gray-500">
              {t('cancellationPolicy.tiers.description')}
            </Text>

            {cancellationTiers.length === 0 ? (
              <div className="rounded-lg border-2 border-dashed border-gray-300 p-6 text-center">
                <PiProhibitBold className="mx-auto h-8 w-8 text-gray-400" />
                <Text className="mt-2 text-gray-500">
                  {t('cancellationPolicy.tiers.empty')}
                </Text>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addCancellationTier}
                  className="mt-3"
                >
                  {t('cancellationPolicy.tiers.addFirst')}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedCancellationTiers.map((tier) => (
                  <div
                    key={`tier-${tier.hours_before}`}
                    className="flex items-center gap-4 rounded-lg border border-gray-200 bg-gray-0 p-4"
                  >
                    <div className="flex-1">
                      <Text className="mb-1 text-xs font-medium text-gray-500">
                        {t('cancellationPolicy.tiers.lessThan')}
                      </Text>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={1}
                          max={168}
                          color="primary"
                          value={tier.hours_before}
                          onChange={(e) =>
                            updateCancellationTier(
                              tier.hours_before,
                              'hours_before',
                              Number(e.target.value)
                            )
                          }
                          className="w-20"
                        />
                        <Text className="text-sm text-gray-500">
                          {t('cancellationPolicy.hours')}
                        </Text>
                      </div>
                    </div>
                    <div className="flex-1">
                      <Text className="mb-1 text-xs font-medium text-gray-500">
                        {t('cancellationPolicy.tiers.chargesFee')}
                      </Text>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          color="primary"
                          value={tier.fee_percent}
                          onChange={(e) =>
                            updateCancellationTier(
                              tier.hours_before,
                              'fee_percent',
                              Number(e.target.value)
                            )
                          }
                          className="w-20"
                        />
                        <Text className="text-sm text-gray-500">%</Text>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="text"
                      size="sm"
                      onClick={() => removeCancellationTier(tier.hours_before)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <PiTrashBold className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Example explanation */}
            {cancellationTiers.length > 0 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <Text className="text-sm font-medium text-amber-800">
                  {t('cancellationPolicy.tiers.example')}
                </Text>
                <ul className="mt-2 space-y-1 text-sm text-amber-700">
                  {sortedCancellationTiers.map((tier) => (
                    <li key={`example-${tier.hours_before}`}>
                      •{' '}
                      {t('cancellationPolicy.tiers.exampleItem', {
                        hours: tier.hours_before,
                        fee: tier.fee_percent,
                      })}
                    </li>
                  ))}
                  <li>
                    •{' '}
                    {t('cancellationPolicy.tiers.exampleFree', {
                      hours:
                        sortedCancellationTiers[
                          sortedCancellationTiers.length - 1
                        ]?.hours_before ?? 0,
                    })}
                  </li>
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Save/Reset buttons for cancellation policy */}
        <div className="flex items-center justify-end gap-4 border-t border-gray-200 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handleResetCancellationPolicy}
            disabled={
              !cancellationPolicyDirty ||
              updateCancellationPolicyMutation.isPending ||
              !canUpdate
            }
          >
            {tForms('buttons.reset')}
          </Button>
          <Button
            type="button"
            onClick={handleSaveCancellationPolicy}
            disabled={
              !cancellationPolicyDirty ||
              updateCancellationPolicyMutation.isPending ||
              !canUpdate
            }
            isLoading={updateCancellationPolicyMutation.isPending}
          >
            {tForms('buttons.save')}
          </Button>
        </div>
      </div>
    );
  };

  // Section: Admin Utilities (PDF Regeneration)
  const renderAdminUtilities = () => {
    const isAnyRegenerating =
      regenerateInvoicesMutation.isPending ||
      regenerateReceiptsMutation.isPending ||
      regenerateCreditNotesMutation.isPending;

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
            <PiGearBold className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <Title as="h3" className="text-lg font-semibold">
              {t('tabs.adminUtilities')}
            </Title>
            <Text className="text-sm text-gray-500">
              {t('adminUtilities.description')}
            </Text>
          </div>
        </div>

        {/* Warning Banner */}
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <Text className="text-sm text-amber-800">
            {t('adminUtilities.warning')}
          </Text>
        </div>

        {/* PDF Regeneration Section */}
        <div className="space-y-4">
          <Text className="font-medium text-gray-900">
            {t('adminUtilities.pdfRegeneration.title')}
          </Text>
          <Text className="text-sm text-gray-500">
            {t('adminUtilities.pdfRegeneration.description')}
          </Text>

          <div className="grid gap-4 md:grid-cols-3">
            {/* Regenerate Invoices */}
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <div className="mb-3 flex items-center gap-2">
                <PiFilePdfBold className="h-5 w-5 text-blue-600" />
                <Text className="font-medium text-gray-900">
                  {t('adminUtilities.pdfRegeneration.invoices')}
                </Text>
              </div>
              <Text className="mb-4 text-sm text-gray-500">
                {t('adminUtilities.pdfRegeneration.invoicesDesc')}
              </Text>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => regenerateInvoicesMutation.mutate()}
                disabled={isAnyRegenerating || !canUpdate}
                isLoading={regenerateInvoicesMutation.isPending}
                className="w-full"
              >
                <PiArrowsClockwiseBold className="mr-2 h-4 w-4" />
                {t('adminUtilities.pdfRegeneration.regenerateButton')}
              </Button>
            </div>

            {/* Regenerate Receipts */}
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <div className="mb-3 flex items-center gap-2">
                <PiFilePdfBold className="h-5 w-5 text-green-600" />
                <Text className="font-medium text-gray-900">
                  {t('adminUtilities.pdfRegeneration.receipts')}
                </Text>
              </div>
              <Text className="mb-4 text-sm text-gray-500">
                {t('adminUtilities.pdfRegeneration.receiptsDesc')}
              </Text>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => regenerateReceiptsMutation.mutate()}
                disabled={isAnyRegenerating || !canUpdate}
                isLoading={regenerateReceiptsMutation.isPending}
                className="w-full"
              >
                <PiArrowsClockwiseBold className="mr-2 h-4 w-4" />
                {t('adminUtilities.pdfRegeneration.regenerateButton')}
              </Button>
            </div>

            {/* Regenerate Credit Notes */}
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <div className="mb-3 flex items-center gap-2">
                <PiFilePdfBold className="h-5 w-5 text-purple-600" />
                <Text className="font-medium text-gray-900">
                  {t('adminUtilities.pdfRegeneration.creditNotes')}
                </Text>
              </div>
              <Text className="mb-4 text-sm text-gray-500">
                {t('adminUtilities.pdfRegeneration.creditNotesDesc')}
              </Text>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => regenerateCreditNotesMutation.mutate()}
                disabled={isAnyRegenerating || !canUpdate}
                isLoading={regenerateCreditNotesMutation.isPending}
                className="w-full"
              >
                <PiArrowsClockwiseBold className="mr-2 h-4 w-4" />
                {t('adminUtilities.pdfRegeneration.regenerateButton')}
              </Button>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <Text className="text-sm text-blue-800">
            {t('adminUtilities.info')}
          </Text>
        </div>
      </div>
    );
  };

  // Animation variants for tab content
  const tabContentVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
  };

  // Get tab content based on active tab
  const getTabContent = () => {
    switch (tabs[activeTabIndex]?.id) {
      case 'banking':
        return renderBanking();
      case 'financial':
        return renderFinancial();
      case 'invoiceDisplay':
        return renderInvoiceDisplay();
      case 'paymentReminders':
        return renderPaymentReminders();
      case 'cancellationPolicy':
        return renderCancellationPolicy();
      case 'adminUtilities':
        return renderAdminUtilities();
      default:
        return renderBanking();
    }
  };

  return (
    <div className="@container">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="rounded-xl border border-gray-200 bg-gray-0 shadow-sm">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <div className="flex gap-1 overflow-x-auto px-4 py-3">
              {tabs.map((tab, index) => (
                <motion.button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTabIndex(index)}
                  className={cn(
                    'relative flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium outline-none',
                    activeTabIndex === index
                      ? 'text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  )}
                  whileHover={{ scale: activeTabIndex === index ? 1 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                >
                  {activeTabIndex === index && (
                    <motion.div
                      layoutId="activeFinancialTab"
                      className="absolute inset-0 rounded-lg bg-primary shadow-sm"
                      transition={{
                        type: 'spring',
                        bounce: 0.2,
                        duration: 0.5,
                      }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    {tab.icon}
                    <span>{tab.label}</span>
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Tab Panels with Animation */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={tabs[activeTabIndex]?.id}
                variants={tabContentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.2, ease: 'easeInOut' }}
              >
                {getTabContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Action Buttons at Bottom */}
        <div className="mt-6 flex items-center justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleResetForm}
            disabled={
              !isDirty || updateMutation.isPending || isSubmitting || !canUpdate
            }
          >
            {tForms('buttons.reset')}
          </Button>
          <Button
            type="submit"
            isLoading={updateMutation.isPending || isSubmitting}
            disabled={!isDirty || Object.keys(errors).length > 0 || !canUpdate}
            color="primary"
          >
            {tForms('buttons.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
