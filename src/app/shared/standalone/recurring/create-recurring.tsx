'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import {
  SubmitHandler,
  Controller,
  UseFormSetValue,
  UseFormReset,
} from 'react-hook-form';
import { AxiosError } from 'axios';
import { PiUserPlus, PiUser, PiBuildings, PiBankBold } from 'react-icons/pi';
import { Form } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert } from '@/components/ui/alert';
import { PhoneNumber } from '@/components/ui/phone-input';
import { DatePicker } from '@/components/ui/datepicker';
import SelectDropdown from '@/components/ui/select-dropdown';
import MultiSelect from '@/components/ui/multi-select';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { FormBlockWrapper } from '../../invoice/form-utils';
import { AddRecurringItems } from './add-recurring-items';
import { useStackedModal } from '../../modal-views/modal-stack';
import {
  RecurringScheduleFormInput,
  recurringScheduleFormSchema,
} from '@/utils/validators/create-recurring.schema';
import { useCustomers } from '@/hooks/api/use-customers';
import {
  useCreateRecurringSchedule,
  useUpdateRecurringSchedule,
} from '@/hooks/api/use-recurring-schedules';
import { useSenderOptions } from '@/hooks/api/use-sender-presets';
import { useInvoiceDefaults } from '@/hooks/api/use-invoice-defaults';
import {
  Customer,
  CustomerType,
} from '@/data/api/helper/standalone/customer-data';
import { SenderOption } from '@/data/api/helper/standalone/sender-preset-data';
import { RecurrenceFrequency } from '@/data/api/helper/standalone/recurring-data';
import { routes } from '@/config/routes';
import CreateCustomerModal from '../../invoice/customers/create-customer-modal';
import cn from '@/utils/class-names';
import toast from 'react-hot-toast';
import InvoiceLivePreview from '../../invoice/invoice-live-preview';
import { useBankAccountOptions } from '@/hooks/api/use-bank-account-presets';
import { BankAccountOption } from '@/data/api/helper/standalone/bank-account-preset-data';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const defaultItems = [
  {
    productId: '',
    item: '',
    description: '',
    quantity: 1,
    price: 0,
    taxRate: 19,
    discountPercent: 0,
  },
];

// Helper component to report form validity changes to parent
function ValidityReporter({
  isValid,
  onValidityChange,
}: {
  isValid: boolean;
  onValidityChange?: (isValid: boolean) => void;
}) {
  useEffect(() => {
    onValidityChange?.(isValid);
  }, [isValid, onValidityChange]);

  return null;
}

// Helper component to sync sender values when default sender is first loaded
function DefaultSenderSync({
  defaultSender,
  isEditMode,
  record,
  setValue,
}: {
  defaultSender: SenderOption | null;
  isEditMode: boolean;
  record?: RecurringScheduleFormInput;
  setValue: UseFormSetValue<RecurringScheduleFormInput>;
}) {
  const hasSyncedRef = useRef(false);

  useEffect(() => {
    // Only sync once, only in create mode, and only if we have a default sender
    if (
      !hasSyncedRef.current &&
      !isEditMode &&
      defaultSender &&
      !record?.fromName
    ) {
      setValue('fromName', defaultSender.sender_name, { shouldValidate: true });
      setValue('fromAddress', defaultSender.address, { shouldValidate: true });
      setValue('fromPhone', defaultSender.phone || '', {
        shouldValidate: true,
      });
      hasSyncedRef.current = true;
    }
  }, [defaultSender, isEditMode, record, setValue]);

  return null;
}

// Helper component to sync selected preset values to form
function PresetSync({
  selectedPreset,
  senderMode,
  setValue,
}: {
  selectedPreset: SenderOption | null;
  senderMode: 'preset' | 'custom';
  setValue: UseFormSetValue<RecurringScheduleFormInput>;
}) {
  useEffect(() => {
    if (senderMode === 'preset' && selectedPreset) {
      setValue('fromName', selectedPreset.sender_name, {
        shouldValidate: true,
      });
      setValue('fromAddress', selectedPreset.address, { shouldValidate: true });
      setValue('fromPhone', selectedPreset.phone || '', {
        shouldValidate: true,
      });
    } else if (senderMode === 'custom') {
      // Clear fields when switching to custom mode
      setValue('fromName', '', { shouldValidate: true });
      setValue('fromAddress', '', { shouldValidate: true });
      setValue('fromPhone', '', { shouldValidate: true });
    }
  }, [selectedPreset, senderMode, setValue]);

  return null;
}

// Helper component to sync invoice defaults to form (notes and payment terms)
function DefaultNotesSync({
  defaults,
  isEditMode,
  record,
  setValue,
}: {
  defaults: any;
  isEditMode: boolean;
  record?: RecurringScheduleFormInput;
  setValue: UseFormSetValue<RecurringScheduleFormInput>;
}) {
  const hasSyncedRef = useRef(false);

  useEffect(() => {
    // Only sync once, only in create mode, and only if we have defaults
    if (
      !hasSyncedRef.current &&
      !isEditMode &&
      defaults &&
      !record?.notes &&
      !record?.paymentTerms
    ) {
      if (defaults.default_customer_notes) {
        setValue('notes', defaults.default_customer_notes, {
          shouldValidate: false,
        });
      }
      if (defaults.default_payment_terms) {
        setValue('paymentTerms', defaults.default_payment_terms, {
          shouldValidate: false,
        });
      }
      hasSyncedRef.current = true;
    }
  }, [defaults, isEditMode, record, setValue]);

  return null;
}

// Helper component to reset form when record data changes (for edit mode)
function FormResetter({
  defaultValues,
  reset,
  isEditMode,
}: {
  defaultValues: Partial<RecurringScheduleFormInput>;
  reset: UseFormReset<RecurringScheduleFormInput>;
  isEditMode: boolean;
}) {
  const hasSyncedRef = useRef(false);

  useEffect(() => {
    // Only reset once in edit mode when defaultValues are ready
    if (isEditMode && !hasSyncedRef.current && defaultValues.name) {
      reset(defaultValues as RecurringScheduleFormInput);
      hasSyncedRef.current = true;
    }
  }, [defaultValues, reset, isEditMode]);

  return null;
}

interface CreateRecurringProps {
  id?: string;
  record?: RecurringScheduleFormInput;
  /** Customer data from the schedule (used when editing to handle deleted customers) */
  scheduleCustomer?: {
    id: string;
    display_name: string;
    company_name: string | null;
    email: string | null;
  };
  businessId: string;
  showPreview?: boolean;
  onTogglePreview?: () => void;
  onLoadingChange?: (isLoading: boolean) => void;
  onValidityChange?: (isValid: boolean) => void;
  onDataReadyChange?: (isReady: boolean) => void;
}

// Form ID for external submit button
export const RECURRING_FORM_ID = 'create-recurring-form';

export default function CreateRecurring({
  id,
  record,
  scheduleCustomer,
  businessId,
  showPreview = false,
  onTogglePreview,
  onLoadingChange,
  onValidityChange,
  onDataReadyChange,
}: CreateRecurringProps) {
  const t = useTranslations('standalone-invoice');
  const router = useRouter();
  const { openModal } = useStackedModal();
  const { showError } = useFeedbackModal();

  const [reset] = useState({});
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );
  const [senderMode, setSenderMode] = useState<'preset' | 'custom'>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('');
  const [selectedPreset, setSelectedPreset] = useState<SenderOption | null>(
    null
  );
  const [selectedBankAccountId, setSelectedBankAccountId] =
    useState<string>('');
  const [selectedBankAccount, setSelectedBankAccount] =
    useState<BankAccountOption | null>(null);
  const [recurrencePattern, setRecurrencePattern] =
    useState<RecurrenceFrequency>(
      record?.frequency || RecurrenceFrequency.MONTHLY
    );
  const [isCustomerDeleted, setIsCustomerDeleted] = useState(false);

  const isEditMode = !!id;

  // Fetch data
  const { data: customersData, isLoading: loadingCustomers } = useCustomers({
    business_id: businessId,
  });
  const customers = customersData?.customers || [];

  const { data: senderPresetsData, isLoading: loadingSenders } =
    useSenderOptions(businessId);
  const senderPresets = senderPresetsData || [];
  const defaultSender =
    senderPresets.find((p) => p.is_default) || senderPresets[0] || null;

  const { data: bankAccountOptions = [], isLoading: loadingBankAccounts } =
    useBankAccountOptions(businessId);

  const { data: defaults } = useInvoiceDefaults(businessId);

  // Combined loading state for all required data
  const isDataLoading =
    loadingCustomers || loadingSenders || loadingBankAccounts;

  // Mutations
  const createSchedule = useCreateRecurringSchedule();
  const updateSchedule = useUpdateRecurringSchedule();

  // Customer options for select
  const customerOptions = useMemo(() => {
    return customers.map((customer) => ({
      value: customer.id,
      name: customer.name,
      label: customer.name,
      email: customer.email || undefined,
      customer,
    }));
  }, [customers]);

  // Sender preset options
  const senderPresetOptions = useMemo(() => {
    return senderPresets.map((preset) => ({
      value: preset.id,
      name: preset.sender_name,
      label: preset.sender_name,
    }));
  }, [senderPresets]);

  // Compute default bank account synchronously
  const defaultBankAccount = useMemo(() => {
    if (bankAccountOptions.length === 0) return null;
    const defaultOption = bankAccountOptions.find((o) => o.is_default);
    return (
      defaultOption ||
      bankAccountOptions.find((o) => o.type === 'company') ||
      bankAccountOptions[0]
    );
  }, [bankAccountOptions]);

  // Bank account dropdown options
  const bankAccountDropdownOptions = useMemo(() => {
    return bankAccountOptions.map((option) => ({
      value: option.id,
      name:
        option.type === 'company'
          ? t('bankAccounts.useCompanyBank')
          : option.name,
      label:
        option.type === 'company'
          ? t('bankAccounts.useCompanyBank')
          : option.name,
      option,
    }));
  }, [bankAccountOptions, t]);

  // Update selected bank account when ID changes
  useEffect(() => {
    const account = bankAccountOptions.find(
      (o) => o.id === selectedBankAccountId
    );
    setSelectedBankAccount(account || null);
  }, [selectedBankAccountId, bankAccountOptions]);

  // Initialize with default bank account
  useEffect(() => {
    if (defaultBankAccount && !selectedBankAccountId) {
      setSelectedBankAccountId(defaultBankAccount.id);
      setSelectedBankAccount(defaultBankAccount);
    }
  }, [defaultBankAccount, selectedBankAccountId]);

  // Initialize selected customer when editing (sync form customerId with selectedCustomer state)
  // Also handles deleted customers by using the schedule's embedded customer data
  useEffect(() => {
    if (
      isEditMode &&
      record?.customerId &&
      customers.length > 0 &&
      !selectedCustomer
    ) {
      const customer = customers.find((c) => c.id === record.customerId);
      if (customer) {
        setSelectedCustomer(customer);
        setIsCustomerDeleted(false);
      } else if (scheduleCustomer) {
        // Customer was deleted - use the schedule's embedded customer data
        // Create a minimal Customer object for display purposes
        const deletedCustomer: Customer = {
          id: scheduleCustomer.id,
          business_id: businessId,
          name: scheduleCustomer.display_name,
          email: scheduleCustomer.email || '',
          customer_type: CustomerType.INDIVIDUAL,
          address: null,
          city: null,
          postcode: null,
          country: null,
          phone: null,
          contact_person: null,
          vat_number: null,
          notes: null,
          balance: 0,
          credit_limit: null,
          status: 'INACTIVE',
          imported_from: null,
          source_entity_id: null,
          contact_id: null,
          deleted_at: new Date().toISOString(), // Mark as deleted
          created_at: '',
          updated_at: '',
        };
        setSelectedCustomer(deletedCustomer);
        setIsCustomerDeleted(true);
      }
    }
  }, [
    isEditMode,
    record?.customerId,
    customers,
    selectedCustomer,
    scheduleCustomer,
    businessId,
  ]);

  // Recurrence pattern presets - map directly to backend enum
  const presetPatterns = useMemo(
    () => [
      {
        value: RecurrenceFrequency.WEEKLY,
        label: t('recurring.presets.weekly'),
      },
      {
        value: RecurrenceFrequency.BIWEEKLY,
        label: t('recurring.presets.biweekly'),
      },
      {
        value: RecurrenceFrequency.MONTHLY,
        label: t('recurring.presets.monthly'),
      },
      {
        value: RecurrenceFrequency.QUARTERLY,
        label: t('recurring.presets.quarterly'),
      },
      {
        value: RecurrenceFrequency.SEMI_ANNUALLY,
        label: t('recurring.presets.semiAnnually'),
      },
      {
        value: RecurrenceFrequency.ANNUALLY,
        label: t('recurring.presets.annually'),
      },
      {
        value: RecurrenceFrequency.CUSTOM,
        label: t('recurring.presets.custom'),
      },
    ],
    [t]
  );

  // Base unit options for custom frequency
  const baseUnitOptions = useMemo(
    () => [
      {
        value: RecurrenceFrequency.WEEKLY,
        name: t('recurring.baseUnits.WEEKLY'),
        label: t('recurring.baseUnits.WEEKLY'),
      },
      {
        value: RecurrenceFrequency.MONTHLY,
        name: t('recurring.baseUnits.MONTHLY'),
        label: t('recurring.baseUnits.MONTHLY'),
      },
      {
        value: RecurrenceFrequency.ANNUALLY,
        name: t('recurring.baseUnits.ANNUALLY'),
        label: t('recurring.baseUnits.ANNUALLY'),
      },
    ],
    [t]
  );

  // End condition type
  const [endCondition, setEndCondition] = useState<'date' | 'runs' | 'both'>(
    record?.endDate ? (record?.maxRuns ? 'both' : 'date') : 'runs'
  );

  // Data ready state
  const isDataReady = !isDataLoading;

  useEffect(() => {
    onDataReadyChange?.(isDataReady);
  }, [isDataReady, onDataReadyChange]);

  // Default values
  const defaultValues: Partial<RecurringScheduleFormInput> = useMemo(
    () => ({
      name: record?.name || '',
      description: record?.description || '',
      customerId: record?.customerId || '',
      fromName: record?.fromName || defaultSender?.sender_name || '',
      fromAddress: record?.fromAddress || defaultSender?.address || '',
      fromPhone: record?.fromPhone || defaultSender?.phone || '',
      frequency: record?.frequency || RecurrenceFrequency.MONTHLY,
      interval: record?.interval || 1,
      startDate: record?.startDate || new Date(),
      endDate: record?.endDate,
      maxRuns: record?.maxRuns,
      invoicePrefix: record?.invoicePrefix || '',
      daysBeforeDue: record?.daysBeforeDue || 14,
      autoSend: record?.autoSend || false,
      shipping: record?.shipping || 0,
      discount: record?.discount || 0,
      taxes: record?.taxes || 19,
      notes: record?.notes || defaults?.default_customer_notes || '',
      internalNotes: record?.internalNotes || '',
      paymentTerms:
        record?.paymentTerms || defaults?.default_payment_terms || '',
      items: record?.items || defaultItems,
    }),
    [record, defaultSender, defaults]
  );

  // Handle customer selection
  const handleCustomerSelect = (values: (string | number)[]) => {
    const customerId = (values[0] as string) || '';
    const customer = customers.find((c) => c.id === customerId);
    setSelectedCustomer(customer || null);
  };

  // Open create customer modal
  const handleCreateCustomer = () => {
    openModal(
      <CreateCustomerModal
        businessId={businessId}
        onSuccess={(newCustomer?: Customer) => {
          if (newCustomer) {
            setSelectedCustomer(newCustomer);
          }
        }}
      />,
      {
        size: '4xl',
        className: 'max-w-[820px]',
      }
    );
  };

  // Handle sender preset selection
  const handleSenderPresetChange = (values: (string | number)[]) => {
    const presetId = (values[0] as string) || 'company';
    setSelectedPresetId(presetId);

    if (presetId === 'custom') {
      setSenderMode('custom');
      setSelectedPreset(null);
      return;
    }

    const preset = senderPresets.find((p) => p.id === presetId);
    if (preset) {
      setSenderMode('preset');
      setSelectedPreset(preset);
    }
  };

  // Handle bank account selection
  const handleBankAccountChange = (values: (string | number)[]) => {
    const accountId = (values[0] as string) || '';
    setSelectedBankAccountId(accountId);
  };

  // Form submission
  const onSubmit: SubmitHandler<RecurringScheduleFormInput> = async (data) => {
    onLoadingChange?.(true);

    try {
      const payload = {
        business_id: businessId,
        customer_id: data.customerId,
        name: data.name,
        frequency: data.frequency,
        interval: data.interval,
        anchor_date: data.startDate.toISOString().split('T')[0],
        end_date: data.endDate
          ? data.endDate.toISOString().split('T')[0]
          : undefined,
        max_occurrences: data.maxRuns || undefined,
        invoice_prefix: data.invoicePrefix || '',
        payment_terms_days: data.daysBeforeDue,
        notes: data.notes || undefined,
        auto_send: data.autoSend,
        line_items: data.items.map((item, index) => ({
          product_id: item.productId || undefined,
          description: item.item,
          quantity: item.quantity,
          unit_price: item.price,
          // Backend expects tax_rate as decimal (0-1), frontend uses percentage (0-100)
          tax_rate: (item.taxRate || 19) / 100,
          sort_order: index,
        })),
      };

      let response;
      if (isEditMode && id) {
        response = await updateSchedule.mutateAsync({
          scheduleId: id,
          data: payload as any,
        });
      } else {
        response = await createSchedule.mutateAsync(payload as any);
      }

      toast.success(
        response.message ||
          t(isEditMode ? 'success.scheduleUpdated' : 'success.scheduleCreated')
      );

      // Navigate to recurring list
      router.push(routes.invoice.recurring);
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      const errorMessage =
        axiosError.response?.data?.message ||
        axiosError.message ||
        t('errors.saveFailed');
      showError(errorMessage, {
        title: t('error'),
      });
    } finally {
      onLoadingChange?.(false);
    }
  };

  if (!isDataReady) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Text>{t('loading')}</Text>
      </div>
    );
  }

  return (
    <Form<RecurringScheduleFormInput>
      id={RECURRING_FORM_ID}
      onSubmit={onSubmit}
      validationSchema={recurringScheduleFormSchema as any}
      useFormProps={{
        mode: 'onChange',
        defaultValues,
      }}
      resetValues={reset}
      className="@container"
    >
      {({
        register,
        control,
        watch,
        formState: { errors, isValid },
        setValue,
        reset: formReset,
      }) => {
        // Watch all form values for live preview
        const watchedValues = {
          fromName: watch('fromName'),
          fromPhone: watch('fromPhone'),
          fromAddress: watch('fromAddress'),
          customerId: watch('customerId'),
          startDate: watch('startDate'),
          items: watch('items'),
          shipping: watch('shipping'),
          discount: watch('discount'),
          taxes: watch('taxes'),
          notes: watch('notes'),
          paymentTerms: watch('paymentTerms'),
        };

        // Handle recurrence pattern button clicks
        const handlePatternChange = (pattern: RecurrenceFrequency) => {
          setRecurrencePattern(pattern);

          // For preset patterns, set frequency and interval to 1
          if (pattern !== RecurrenceFrequency.CUSTOM) {
            setValue('frequency', pattern, { shouldValidate: true });
            setValue('interval', 1, { shouldValidate: true });
          } else {
            // For custom, default to monthly with interval 1
            // User will configure via the custom UI
            setValue('frequency', RecurrenceFrequency.MONTHLY, {
              shouldValidate: true,
            });
            setValue('interval', 1, { shouldValidate: true });
          }
        };

        return (
          <>
            <ValidityReporter
              isValid={isValid}
              onValidityChange={onValidityChange}
            />
            <FormResetter
              defaultValues={defaultValues}
              reset={formReset}
              isEditMode={isEditMode}
            />
            <DefaultSenderSync
              defaultSender={defaultSender}
              isEditMode={isEditMode}
              record={record}
              setValue={setValue}
            />
            <PresetSync
              selectedPreset={selectedPreset}
              senderMode={senderMode}
              setValue={setValue}
            />
            <DefaultNotesSync
              defaults={defaults}
              isEditMode={isEditMode}
              record={record}
              setValue={setValue}
            />

            <div
              className={cn(
                'flex h-[calc(100vh-190px)] gap-4 transition-all duration-300',
                showPreview ? 'flex-col min-[1600px]:flex-row' : ''
              )}
            >
              {/* Form Section - always scrollable */}
              <div
                className={cn(
                  'flex min-h-0 flex-1 flex-col transition-all duration-300 @container',
                  showPreview
                    ? 'w-full min-[1600px]:w-[55%] min-[1600px]:min-w-[700px] min-[1600px]:flex-initial'
                    : 'w-full'
                )}
              >
                {/* Scrollable form content */}
                <div className="flex-1 overflow-y-auto pr-2">
                  <div className="mb-10 grid gap-7 divide-y divide-dashed divide-gray-200 @2xl:gap-9 @3xl:gap-11">
                    {/* Schedule Info */}
                    <FormBlockWrapper
                      title={t('recurring.scheduleInfo')}
                      description={t('recurring.scheduleInfoDescription')}
                    >
                      <Input
                        color="primary"
                        label={t('recurring.name')}
                        placeholder={t('recurring.namePlaceholder')}
                        {...register('name')}
                        error={errors.name?.message}
                        className="col-span-full"
                      />
                      <Textarea
                        color="primary"
                        label={t('recurring.description')}
                        placeholder={t('recurring.descriptionPlaceholder')}
                        {...register('description')}
                        error={errors.description?.message}
                        className="col-span-full"
                        textareaClassName="h-20"
                      />
                    </FormBlockWrapper>

                    {/* Sender Info */}
                    <FormBlockWrapper
                      title={t('form.from')}
                      description={t('form.fromDescription')}
                      className="pt-7 @2xl:pt-9 @3xl:pt-11"
                    >
                      {senderPresetOptions.length > 0 && (
                        <div className="col-span-full mb-4">
                          <MultiSelect
                            label={t('form.senderPreset')}
                            options={[
                              ...senderPresetOptions,
                              {
                                value: 'custom',
                                name: t('form.customSender'),
                                label: t('form.customSender'),
                              },
                            ]}
                            value={
                              senderMode === 'custom'
                                ? ['custom']
                                : selectedPresetId
                                ? [selectedPresetId]
                                : []
                            }
                            onChange={handleSenderPresetChange}
                            color="primary"
                            placeholder={t('form.selectSenderPreset')}
                            searchable
                          />
                        </div>
                      )}

                      {senderMode === 'preset' && selectedPreset && (
                        <div className="col-span-full mb-4 rounded-lg border border-gray-200 bg-gray-0 p-4">
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                              <PiBuildings className="h-5 w-5 text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <Text className="mb-1 font-medium">
                                {selectedPreset.sender_name}
                              </Text>
                              <Text className="text-sm text-gray-600">
                                {selectedPreset.address}
                              </Text>
                              {selectedPreset.phone && (
                                <Text className="text-sm text-gray-600">
                                  {selectedPreset.phone}
                                </Text>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {senderMode === 'custom' && (
                        <>
                          <Input
                            color="primary"
                            label={t('form.name')}
                            placeholder={t('form.enterBusinessName')}
                            {...register('fromName')}
                            error={errors.fromName?.message}
                            className="col-span-full"
                          />
                          <Input
                            color="primary"
                            label={t('form.address')}
                            placeholder={t('form.enterAddress')}
                            {...register('fromAddress')}
                            error={errors.fromAddress?.message}
                            className="col-span-full"
                          />
                          <Controller
                            name="fromPhone"
                            control={control}
                            render={({ field: { value, onChange } }) => (
                              <PhoneNumber
                                label={t('form.phone')}
                                value={value || ''}
                                onChange={onChange}
                                error={errors.fromPhone?.message}
                                country="de"
                                inputClassName="h-[42px]"
                              />
                            )}
                          />
                        </>
                      )}
                    </FormBlockWrapper>

                    {/* Deleted Customer Warning */}
                    {isCustomerDeleted && (
                      <Alert
                        color="warning"
                        variant="flat"
                        className="col-span-full"
                      >
                        <span className="font-medium">
                          {t('form.customerDeletedTitle')}
                        </span>
                        <br />
                        {t('form.customerDeletedDescription')}
                      </Alert>
                    )}

                    {/* Customer Selection */}
                    <FormBlockWrapper
                      title={t('form.to')}
                      description={t('form.toDescription')}
                      className="pt-7 @2xl:pt-9 @3xl:pt-11"
                    >
                      <div className="col-span-full mb-4 flex items-end gap-3">
                        <div className="flex-1">
                          <Controller
                            name="customerId"
                            control={control}
                            render={({ field: { value, onChange } }) => (
                              <MultiSelect
                                label={t('form.selectCustomer')}
                                options={customerOptions}
                                value={value ? [value] : []}
                                onChange={(values) => {
                                  const customerId =
                                    (values[0] as string) || '';
                                  onChange(customerId);
                                  handleCustomerSelect(values);
                                }}
                                color="primary"
                                placeholder={t('form.searchCustomer')}
                                searchable
                                error={errors.customerId?.message}
                              />
                            )}
                          />
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleCreateCustomer}
                        >
                          <PiUserPlus className="me-1.5 h-4 w-4" />
                          {t('form.newCustomer')}
                        </Button>
                      </div>

                      {selectedCustomer && (
                        <div className="col-span-full rounded-lg border border-gray-200 bg-gray-0 p-4">
                          <div className="flex items-start gap-3">
                            <div
                              className={cn(
                                'flex h-10 w-10 items-center justify-center rounded-full',
                                selectedCustomer.customer_type ===
                                  CustomerType.COMPANY
                                  ? 'bg-blue-100'
                                  : 'bg-green-100'
                              )}
                            >
                              {selectedCustomer.customer_type ===
                              CustomerType.COMPANY ? (
                                <PiBuildings className="h-5 w-5 text-blue-600" />
                              ) : (
                                <PiUser className="h-5 w-5 text-green-600" />
                              )}
                            </div>
                            <div className="flex-1">
                              <Text className="mb-1 font-medium">
                                {selectedCustomer.name}
                              </Text>
                              {selectedCustomer.email && (
                                <Text className="text-sm text-gray-600">
                                  {selectedCustomer.email}
                                </Text>
                              )}
                              {selectedCustomer.address && (
                                <Text className="text-sm text-gray-600">
                                  {selectedCustomer.address}
                                </Text>
                              )}
                              {(selectedCustomer.city ||
                                selectedCustomer.postcode) && (
                                <Text className="text-sm text-gray-600">
                                  {selectedCustomer.postcode &&
                                    `${selectedCustomer.postcode} `}
                                  {selectedCustomer.city}
                                </Text>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Bank Account Selector */}
                      {bankAccountDropdownOptions.length > 0 && (
                        <div className="col-span-2">
                          <MultiSelect
                            label={t('bankAccounts.selectBankAccount')}
                            options={bankAccountDropdownOptions}
                            value={
                              selectedBankAccountId
                                ? [selectedBankAccountId]
                                : []
                            }
                            onChange={handleBankAccountChange}
                            color="primary"
                            searchable
                          />

                          {/* Bank Account Preview Card */}
                          {selectedBankAccount && (
                            <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                              <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                  <PiBankBold className="h-5 w-5 text-primary" />
                                </div>
                                <div className="flex-1">
                                  <Text className="font-medium text-gray-900">
                                    {selectedBankAccount.bank_name}
                                  </Text>
                                  <Text className="font-mono text-sm text-gray-500">
                                    {selectedBankAccount.iban
                                      .replace(/(.{4})/g, '$1 ')
                                      .trim()}
                                  </Text>
                                  {selectedBankAccount.bic && (
                                    <Text className="text-sm text-gray-500">
                                      BIC: {selectedBankAccount.bic}
                                    </Text>
                                  )}
                                  <Text className="text-sm text-gray-500">
                                    {selectedBankAccount.account_holder}
                                  </Text>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </FormBlockWrapper>

                    {/* Recurrence Settings */}
                    <FormBlockWrapper
                      title={t('recurring.recurrenceSettings')}
                      description={t('recurring.recurrenceDescription')}
                      className="pt-7 @2xl:pt-9 @3xl:pt-11"
                    >
                      {/* Recurrence Pattern */}
                      <div className="col-span-full">
                        <Text className="mb-3 block text-sm font-medium text-gray-900">
                          {t('recurring.recurrencePattern')}
                        </Text>
                        <div className="flex flex-wrap gap-2">
                          {presetPatterns.map((pattern) => (
                            <Button
                              key={pattern.value}
                              type="button"
                              variant={
                                recurrencePattern === pattern.value
                                  ? 'solid'
                                  : 'outline'
                              }
                              color={'primary'}
                              onClick={() => handlePatternChange(pattern.value)}
                              className="min-w-[100px]"
                            >
                              {pattern.label}
                            </Button>
                          ))}
                        </div>
                        {errors.frequency?.message && (
                          <Text className="mt-2 text-sm text-red-500">
                            {errors.frequency.message}
                          </Text>
                        )}
                      </div>

                      {/* Custom Configuration - Only show when Custom is selected */}
                      {recurrencePattern === RecurrenceFrequency.CUSTOM && (
                        <>
                          <div className="col-span-full">
                            <Text className="mb-3 block text-sm font-medium text-gray-900">
                              {t('recurring.repeatEvery')}
                            </Text>
                            <div className="flex gap-3">
                              <div className="w-32">
                                <Input
                                  color="primary"
                                  type="number"
                                  min={1}
                                  placeholder="1"
                                  {...register('interval')}
                                  error={errors.interval?.message}
                                />
                              </div>
                              <div className="flex-1">
                                <Controller
                                  name="frequency"
                                  control={control}
                                  render={({ field: { value, onChange } }) => (
                                    <SelectDropdown
                                      name="customFrequency"
                                      options={baseUnitOptions}
                                      value={
                                        value === RecurrenceFrequency.CUSTOM
                                          ? RecurrenceFrequency.MONTHLY
                                          : value
                                      }
                                      onChange={(val) => onChange(val)}
                                      returnType="string"
                                      placeholder={t('recurring.baseUnit')}
                                    />
                                  )}
                                />
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                      <Controller
                        name="startDate"
                        control={control}
                        render={({ field: { value, onChange } }) => (
                          <DatePicker
                            selected={value}
                            onChange={onChange}
                            dateFormat="dd.MM.yyyy"
                            placeholderText={t('form.selectDate')}
                            inputProps={{
                              label: t('recurring.startDate'),
                              error: errors.startDate?.message,
                            }}
                          />
                        )}
                      />
                      <Controller
                        name="daysBeforeDue"
                        control={control}
                        render={({ field: { value, onChange } }) => (
                          <Input
                            color="primary"
                            label={t('recurring.daysBeforeDue')}
                            type="number"
                            min={0}
                            value={value ?? 14}
                            onChange={(e) =>
                              onChange(parseInt(e.target.value) || 0)
                            }
                            error={errors.daysBeforeDue?.message}
                          />
                        )}
                      />

                      {/* End Condition Type Selector */}
                      <div className="col-span-full">
                        <Text className="mb-2 text-sm font-medium">
                          {t('recurring.endCondition')}
                        </Text>
                        <div className="flex gap-3">
                          <Button
                            type="button"
                            variant={
                              endCondition === 'date' ? 'solid' : 'outline'
                            }
                            onClick={() => setEndCondition('date')}
                          >
                            {t('recurring.byDate')}
                          </Button>
                          <Button
                            type="button"
                            variant={
                              endCondition === 'runs' ? 'solid' : 'outline'
                            }
                            onClick={() => setEndCondition('runs')}
                          >
                            {t('recurring.byRuns')}
                          </Button>
                          <Button
                            type="button"
                            variant={
                              endCondition === 'both' ? 'solid' : 'outline'
                            }
                            onClick={() => setEndCondition('both')}
                          >
                            {t('recurring.both')}
                          </Button>
                        </div>
                      </div>

                      {(endCondition === 'date' || endCondition === 'both') && (
                        <Controller
                          name="endDate"
                          control={control}
                          render={({ field: { value, onChange } }) => (
                            <DatePicker
                              selected={value}
                              onChange={onChange}
                              dateFormat="dd.MM.yyyy"
                              placeholderText={t('form.selectDate')}
                              minDate={watch('startDate')}
                              inputProps={{
                                label: t('recurring.endDate'),
                                error: errors.endDate?.message,
                              }}
                            />
                          )}
                        />
                      )}
                      {(endCondition === 'runs' || endCondition === 'both') && (
                        <Controller
                          name="maxRuns"
                          control={control}
                          render={({ field: { value, onChange } }) => (
                            <Input
                              color="primary"
                              label={t('recurring.maxRuns')}
                              type="number"
                              min={1}
                              placeholder="12"
                              value={value ?? ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                onChange(
                                  val === ''
                                    ? undefined
                                    : parseInt(val) || undefined
                                );
                              }}
                              error={errors.maxRuns?.message}
                            />
                          )}
                        />
                      )}

                      <div className="col-span-full">
                        <Controller
                          name="autoSend"
                          control={control}
                          render={({ field: { value, onChange } }) => (
                            <CheckboxComponent
                              visibleLabel={t('recurring.autoSend')}
                              checked={!!value}
                              value={!!value}
                              onChange={(checked: boolean) => onChange(checked)}
                              className="ml-2"
                            />
                          )}
                        />
                      </div>
                    </FormBlockWrapper>

                    {/* Notes */}
                    <FormBlockWrapper
                      title={t('form.notes')}
                      description={t('form.notesDescription')}
                      className="pt-7 @2xl:pt-9 @3xl:pt-11"
                    >
                      <Textarea
                        color="primary"
                        label={t('form.customerNotes')}
                        placeholder={t('form.customerNotesPlaceholder')}
                        {...register('notes')}
                        error={errors.notes?.message}
                        className="col-span-full"
                        textareaClassName="h-24"
                      />
                      <Textarea
                        color="primary"
                        label={t('form.internalNotes')}
                        placeholder={t('form.internalNotesPlaceholder')}
                        {...register('internalNotes')}
                        error={errors.internalNotes?.message}
                        className="col-span-full"
                        textareaClassName="h-24"
                      />
                      <Textarea
                        color="primary"
                        label={t('form.paymentTerms')}
                        placeholder={t('form.paymentTermsPlaceholder')}
                        {...register('paymentTerms')}
                        error={errors.paymentTerms?.message}
                        className="col-span-full"
                        textareaClassName="h-24"
                      />
                    </FormBlockWrapper>

                    {/* Line Items */}
                    <AddRecurringItems
                      watch={watch}
                      register={register}
                      control={control}
                      setValue={setValue}
                      errors={errors}
                      t={t}
                      businessId={businessId}
                    />
                  </div>
                </div>
              </div>

              {/* Preview Panel - scrolls independently */}
              {showPreview && (
                <div className="min-h-0 w-full flex-1 overflow-hidden min-[1600px]:min-w-[500px] min-[1600px]:flex-1">
                  <InvoiceLivePreview
                    senderPreset={selectedPreset}
                    senderMode={senderMode}
                    fromName={watchedValues.fromName}
                    fromPhone={watchedValues.fromPhone}
                    fromAddress={watchedValues.fromAddress}
                    logoUrl={selectedPreset?.logo_url ?? undefined}
                    customer={selectedCustomer}
                    createDate={watchedValues.startDate || new Date()}
                    dueDate={new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)}
                    status="DRAFT"
                    items={watchedValues.items || []}
                    shipping={watchedValues.shipping}
                    discount={watchedValues.discount}
                    taxes={watchedValues.taxes}
                    notes={watchedValues.notes}
                    paymentTerms={watchedValues.paymentTerms}
                    bankAccount={selectedBankAccount}
                    onClose={onTogglePreview || (() => {})}
                  />
                </div>
              )}
            </div>
          </>
        );
      }}
    </Form>
  );
}
