'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { SubmitHandler, Controller, UseFormSetValue } from 'react-hook-form';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { PiUserPlus, PiUser, PiBuildings, PiBankBold, PiInfoBold, PiWarningBold } from 'react-icons/pi';
import { Form } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PhoneNumber } from '@/components/ui/phone-input';
import { DatePicker } from '@/components/ui/datepicker';
import SelectDropdown from '@/components/ui/select-dropdown';
import MultiSelect from '@/components/ui/multi-select';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { FormBlockWrapper, getStatusOptions } from './form-utils';
import { AddInvoiceItems } from './add-invoice-items';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useStackedModal } from '../modal-views/modal-stack';
import type { Schema } from 'zod';
import {
  InvoiceFormInput,
  invoiceFormSchema,
} from '@/utils/validators/create-invoice.schema';
import { useCustomers } from '@/hooks/api/use-customers';
import {
  useCreateStandaloneInvoice,
  useUpdateStandaloneInvoice,
  useSendStandaloneInvoice,
  useDownloadStandaloneInvoicePdf,
} from '@/hooks/api/use-standalone-invoices';
import { useSenderOptions } from '@/hooks/api/use-sender-presets';
import { useBankAccountOptions } from '@/hooks/api/use-bank-account-presets';
import { useInvoiceDefaults } from '@/hooks/api/use-invoice-defaults';
import {
  Customer,
  CustomerType,
} from '@/data/api/helper/standalone/customer-data';
import { StandaloneInvoiceCustomer } from '@/data/api/helper/standalone/invoice-data';
import { SenderOption } from '@/data/api/helper/standalone/sender-preset-data';
import { BankAccountOption } from '@/data/api/helper/standalone/bank-account-preset-data';
import { routes } from '@/config/routes';
import CreateCustomerModal from './customers/create-customer-modal';
import cn from '@/utils/class-names';
import InvoiceLivePreview from './invoice-live-preview';
import ReviewInvoiceModal, { SubmitOptions } from './review-invoice-modal';
import CreateInvoiceSkeleton from './create-invoice-skeleton';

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
// This ensures form values are set even if defaultValues missed the initial data
function DefaultSenderSync({
  defaultSender,
  isEditMode,
  record,
  setValue,
}: {
  defaultSender: SenderOption | null;
  isEditMode: boolean;
  record?: InvoiceFormInput;
  setValue: UseFormSetValue<InvoiceFormInput>;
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

interface CreateInvoiceProps {
  id?: string;
  record?: InvoiceFormInput;
  /** Customer data from the invoice (used when editing to handle deleted customers) */
  invoiceCustomer?: StandaloneInvoiceCustomer;
  /** Initial sender preset ID (for edit mode) */
  initialSenderPresetId?: string | null;
  /** Initial bank account preset ID (for edit mode) */
  initialBankAccountPresetId?: string | null;
  showPreview?: boolean;
  onTogglePreview?: () => void;
  onLoadingChange?: (isLoading: boolean) => void;
  /** Callback when form validity changes */
  onValidityChange?: (isValid: boolean) => void;
  /** Callback when data loading state changes (for disabling preview button) */
  onDataReadyChange?: (isReady: boolean) => void;
  /** When true, form submission opens review modal instead of submitting directly */
  reviewMode?: boolean;
}

// Form ID for external submit button
export const INVOICE_FORM_ID = 'create-invoice-form';

export default function CreateInvoice({
  id,
  record,
  invoiceCustomer,
  initialSenderPresetId,
  initialBankAccountPresetId,
  showPreview = false,
  onTogglePreview,
  onLoadingChange,
  onValidityChange,
  onDataReadyChange,
  reviewMode = true, // Default to review mode for better UX
}: CreateInvoiceProps) {
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');
  const router = useRouter();
  const { showSuccess, showError } = useFeedbackModal();
  const { openModal } = useStackedModal();

  const [reset, setReset] = useState({});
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
  const [dueDateDuration, setDueDateDuration] = useState<string>('14');
  const [isCustomerDeleted, setIsCustomerDeleted] = useState(false);

  const isEditMode = !!id;

  // Determine if this is a limited edit mode (SENT or OVERDUE invoices)
  // In limited edit mode, only dates, notes, and payment terms can be edited
  const isLimitedEdit =
    isEditMode && (record?.status === 'SENT' || record?.status === 'OVERDUE');

  // For creation, only DRAFT is available. Other statuses are reached through actions.
  const statusOptions = getStatusOptions(t, isEditMode ? 'edit' : 'create');

  // Due date duration options
  const dueDateOptions = useMemo(
    () => [
      {
        value: '7',
        name: t('form.dueDateOptions.7days'),
        label: t('form.dueDateOptions.7days'),
      },
      {
        value: '14',
        name: t('form.dueDateOptions.14days'),
        label: t('form.dueDateOptions.14days'),
      },
      {
        value: '30',
        name: t('form.dueDateOptions.30days'),
        label: t('form.dueDateOptions.30days'),
      },
      {
        value: '60',
        name: t('form.dueDateOptions.60days'),
        label: t('form.dueDateOptions.60days'),
      },
      {
        value: '90',
        name: t('form.dueDateOptions.90days'),
        label: t('form.dueDateOptions.90days'),
      },
      {
        value: 'custom',
        name: t('form.dueDateOptions.custom'),
        label: t('form.dueDateOptions.custom'),
      },
    ],
    [t]
  );

  // Calculate due date from create date and duration
  const calculateDueDate = (createDate: Date, days: number): Date => {
    const dueDate = new Date(createDate);
    dueDate.setDate(dueDate.getDate() + days);
    return dueDate;
  };

  // Fetch customers
  const { data: customersData, isLoading: isLoadingCustomers } = useCustomers({
    limit: 50,
  });
  const customers = customersData?.customers || [];

  // Fetch sender options (company settings + custom presets)
  const { data: senderOptions = [], isLoading: isLoadingSenderOptions } =
    useSenderOptions();

  // Fetch bank account options (company settings + custom presets)
  const { data: bankAccountOptions = [], isLoading: isLoadingBankOptions } =
    useBankAccountOptions();

  // Fetch invoice defaults (default customer notes and payment terms)
  const { data: invoiceDefaults, isLoading: isLoadingDefaults } =
    useInvoiceDefaults();

  // Combined loading state for all required data
  const isDataLoading =
    isLoadingCustomers ||
    isLoadingSenderOptions ||
    isLoadingBankOptions ||
    isLoadingDefaults;

  // Create/Update mutations
  const createInvoiceMutation = useCreateStandaloneInvoice();
  const updateInvoiceMutation = useUpdateStandaloneInvoice();

  // Post-creation actions
  const sendEmailMutation = useSendStandaloneInvoice();
  const downloadPdfMutation = useDownloadStandaloneInvoicePdf();

  const isLoading =
    createInvoiceMutation.isPending || updateInvoiceMutation.isPending;

  // Report loading state to parent
  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

  // Report data ready state to parent (for disabling preview button while loading)
  useEffect(() => {
    onDataReadyChange?.(!isDataLoading);
  }, [isDataLoading, onDataReadyChange]);

  // Customer options for MultiSelect
  const customerOptions = useMemo(() => {
    return customers.map((customer) => ({
      value: customer.id,
      name: customer.name,
      label: customer.name,
      email: customer.email || undefined,
      customer,
    }));
  }, [customers]);

  // Sender preset options for dropdown
  const senderPresetOptions = useMemo(() => {
    const options = senderOptions.map((option) => ({
      value: option.id,
      name:
        option.type === 'company' ? t('form.useCompanySettings') : option.name,
      label:
        option.type === 'company' ? t('form.useCompanySettings') : option.name,
      option,
    }));
    // Add "Custom" option at the end
    options.push({
      value: 'custom',
      name: t('form.customSender'),
      label: t('form.customSender'),
      option: null as unknown as SenderOption,
    });
    return options;
  }, [senderOptions, t]);

  // Bank account options for dropdown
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

  // Compute default sender synchronously for form defaultValues
  // This ensures the form starts with valid sender info without waiting for useEffect
  const defaultSender = useMemo(() => {
    if (senderOptions.length === 0) return null;
    // First try to find the favorited/default sender
    const defaultOption = senderOptions.find((o) => o.is_default);
    // Fall back to company preset if no default is set
    return (
      defaultOption ||
      senderOptions.find((o) => o.type === 'company') ||
      senderOptions[0]
    );
  }, [senderOptions]);

  // Compute default bank account synchronously for form defaultValues
  const defaultBankAccount = useMemo(() => {
    if (bankAccountOptions.length === 0) return null;
    // First try to find the default bank account
    const defaultOption = bankAccountOptions.find((o) => o.is_default);
    // Fall back to company preset if no default is set
    return (
      defaultOption ||
      bankAccountOptions.find((o) => o.type === 'company') ||
      bankAccountOptions[0]
    );
  }, [bankAccountOptions]);

  // Update selected bank account when ID changes
  useEffect(() => {
    const account = bankAccountOptions.find(
      (o) => o.id === selectedBankAccountId
    );
    setSelectedBankAccount(account || null);
  }, [selectedBankAccountId, bankAccountOptions]);

  // Initialize bank account: use invoice's bank account in edit mode, otherwise default
  useEffect(() => {
    if (selectedBankAccountId) return; // Already initialized
    if (isEditMode && initialBankAccountPresetId && bankAccountOptions.length > 0) {
      const account = bankAccountOptions.find((o) => o.id === initialBankAccountPresetId);
      if (account) {
        setSelectedBankAccountId(account.id);
        setSelectedBankAccount(account);
        return;
      }
    }
    if (isEditMode && !initialBankAccountPresetId && bankAccountOptions.length > 0) {
      const companyAccount = bankAccountOptions.find((o) => o.type === 'company');
      if (companyAccount) {
        setSelectedBankAccountId(companyAccount.id);
        setSelectedBankAccount(companyAccount);
        return;
      }
    }
    if (defaultBankAccount) {
      setSelectedBankAccountId(defaultBankAccount.id);
      setSelectedBankAccount(defaultBankAccount);
    }
  }, [defaultBankAccount, selectedBankAccountId, isEditMode, initialBankAccountPresetId, bankAccountOptions]);

  // Update selected preset when preset ID changes
  useEffect(() => {
    if (selectedPresetId === 'custom') {
      setSelectedPreset(null);
      setSenderMode('custom');
    } else {
      const preset = senderOptions.find((o) => o.id === selectedPresetId);
      setSelectedPreset(preset || null);
      setSenderMode('preset');
    }
  }, [selectedPresetId, senderOptions]);

  // Initialize sender: use invoice's sender preset in edit mode, otherwise default sender
  useEffect(() => {
    if (selectedPresetId) return; // Already initialized
    if (isEditMode && initialSenderPresetId && senderOptions.length > 0) {
      const preset = senderOptions.find((o) => o.id === initialSenderPresetId);
      if (preset) {
        setSelectedPresetId(preset.id);
        setSelectedPreset(preset);
        return;
      }
    }
    // Fall back: if invoice had no preset (used company), select company
    if (isEditMode && !initialSenderPresetId && senderOptions.length > 0) {
      const companyOption = senderOptions.find((o) => o.type === 'company');
      if (companyOption) {
        setSelectedPresetId(companyOption.id);
        setSelectedPreset(companyOption);
        return;
      }
    }
    if (defaultSender) {
      setSelectedPresetId(defaultSender.id);
      setSelectedPreset(defaultSender);
    }
  }, [defaultSender, selectedPresetId, isEditMode, initialSenderPresetId, senderOptions]);

  // Initialize selected customer when editing (sync form customerId with selectedCustomer state)
  // Also handles deleted customers by using the invoice's embedded customer data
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
      } else if (invoiceCustomer) {
        // Customer was deleted - use the invoice's embedded customer data
        // Create a minimal Customer object for display purposes
        const deletedCustomer: Customer = {
          id: invoiceCustomer.id,
          business_id: '',
          name: invoiceCustomer.name,
          email: invoiceCustomer.email || '',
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
    invoiceCustomer,
  ]);

  // Actual submission logic (called directly or from review modal)
  const submitInvoice = async (
    data: InvoiceFormInput,
    options?: SubmitOptions
  ) => {
    try {
      if (isEditMode && id) {
        // Update existing invoice
        await updateInvoiceMutation.mutateAsync({
          invoiceId: id,
          data: {
            customer_id: data.customerId,
            issue_date: data.createDate.toISOString(),
            due_date: data.dueDate.toISOString(),
            notes: data.notes,
            internal_notes: data.internalNotes,
            payment_terms: data.paymentTerms,
          },
        });

        showSuccess(t('success.updated'), {
          title: t('form.updateInvoice'),
          primaryButtonText: tForms('close'),
        });
      } else {
        // Create new invoice
        const response = await createInvoiceMutation.mutateAsync({
          customer_id: data.customerId,
          issue_date: data.createDate.toISOString(),
          due_date: data.dueDate.toISOString(),
          notes: data.notes,
          internal_notes: data.internalNotes,
          payment_terms: data.paymentTerms,
          // Include sender information
          sender_preset_id:
            senderMode === 'preset' && selectedPresetId !== 'company'
              ? selectedPresetId
              : undefined,
          sender_name: data.fromName,
          sender_phone: data.fromPhone,
          sender_address: data.fromAddress,
          // Bank account information
          bank_account_preset_id:
            selectedBankAccountId && selectedBankAccountId !== 'company'
              ? selectedBankAccountId
              : undefined,
          line_items: data.items.map((item, index) => ({
            product_id: item.productId || undefined,
            description: `${item.item}${
              item.description ? `: ${item.description}` : ''
            }`,
            quantity: item.quantity,
            unit_price: item.price,
            // Backend expects tax_rate as decimal (0-1), frontend uses percentage (0-100)
            tax_rate: (item.taxRate || 19) / 100,
            discount_percent: item.discountPercent || 0,
            sort_order: index,
          })),
        });

        const createdInvoice = response.data;
        const invoiceId = createdInvoice.id;
        const invoiceNumber = createdInvoice.invoice_number;

        // Handle post-creation options
        if (options) {
          // Send email notification to customer - the /send endpoint auto-marks as SENT
          if (options.sendEmail) {
            try {
              await sendEmailMutation.mutateAsync({
                invoiceId,
              });
            } catch {
              // Continue even if email fails - invoice was created
              console.error('Failed to send email');
            }
          }

          // Download PDF after creation
          if (options.downloadPdf) {
            try {
              await downloadPdfMutation.mutateAsync({
                invoiceId,
                filename: `${t('pdfFilenamePrefix')}${invoiceNumber}.pdf`,
              });
            } catch {
              // Continue even if download fails - invoice was created
              console.error('Failed to download PDF');
            }
          }
        }

        toast.success(response.message || t('success.created'));
        router.push(routes.invoice.home);

        // Reset form
        setReset({
          customerId: '',
          fromName: '',
          fromAddress: '',
          fromPhone: '',
          notes: '',
          internalNotes: '',
          paymentTerms: '',
          shipping: 0,
          discount: 0,
          taxes: 19,
          createDate: new Date(),
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
          status: 'DRAFT',
          items: defaultItems,
        });
        setSelectedCustomer(null);
        // Reset to empty - the initialization effect will select company preset
        setSelectedPresetId('');
        setSenderMode('preset');
      }
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message || t('errors.createFailed');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = isEditMode
          ? t('errors.updateFailed')
          : t('errors.createFailed');
      }

      showError(errorMessage, {
        title: t('error'),
        primaryButtonText: tForms('close'),
      });
    }
  };

  // Handle form submission - opens review modal in review mode
  const onSubmit: SubmitHandler<InvoiceFormInput> = async (data) => {
    if (reviewMode && !isEditMode) {
      // Open review modal using stacked modal system
      openModal(
        <ReviewInvoiceModal
          formData={data}
          customer={selectedCustomer}
          senderPreset={selectedPreset}
          senderMode={senderMode}
          onConfirm={async (options: SubmitOptions) => {
            await submitInvoice(data, options);
          }}
        />,
        {
          size: '3xl',
          className: 'max-w-[900px]',
        }
      );
    } else {
      // Direct submission (edit mode or review mode disabled)
      await submitInvoice(data);
    }
  };

  // Handle sender preset selection (MultiSelect returns array)
  const handleSenderPresetChange = (
    values: (string | number)[],
    setValue: UseFormSetValue<InvoiceFormInput>
  ) => {
    const presetId = (values[0] as string) || 'company';
    setSelectedPresetId(presetId);

    if (presetId === 'custom') {
      // Clear fields for manual entry
      setValue('fromName', '', { shouldValidate: true });
      setValue('fromPhone', '', { shouldValidate: true });
      setValue('fromAddress', '', { shouldValidate: true });
    } else {
      // Get preset data and auto-fill hidden fields
      const preset = senderOptions.find((o) => o.id === presetId);
      if (preset) {
        setValue('fromName', preset.sender_name, { shouldValidate: true });
        setValue('fromPhone', preset.phone || '', { shouldValidate: true });
        setValue('fromAddress', preset.address, { shouldValidate: true });
      }
    }
  };

  // Handle bank account selection
  const handleBankAccountChange = (values: (string | number)[]) => {
    const accountId = (values[0] as string) || '';
    setSelectedBankAccountId(accountId);
  };

  // Handle customer selection (MultiSelect returns array)
  const handleCustomerSelect = (
    values: (string | number)[],
    setValue: UseFormSetValue<InvoiceFormInput>
  ) => {
    const customerId = (values[0] as string) || '';
    setValue('customerId', customerId, { shouldValidate: true });
    const customer = customers.find((c) => c.id === customerId);
    setSelectedCustomer(customer || null);
  };

  // Open create customer modal
  const handleCreateCustomer = () => {
    openModal(
      <CreateCustomerModal
        onSuccess={(newCustomer?: Customer) => {
          if (newCustomer) {
            setSelectedCustomer(newCustomer);
          }
        }}
      />,
      {
        size: '3xl',
        className: 'max-w-[800px]',
      }
    );
  };

  const newItems = record?.items
    ? record.items.map((item) => ({
        ...item,
      }))
    : defaultItems;

  // Default due date: 14 days from now
  const defaultDueDate = new Date();
  defaultDueDate.setDate(defaultDueDate.getDate() + 14);

  // Show skeleton while data is loading
  if (isDataLoading) {
    return <CreateInvoiceSkeleton showPreview={showPreview} />;
  }

  return (
    <Form<InvoiceFormInput>
      id={INVOICE_FORM_ID}
      validationSchema={invoiceFormSchema as Schema<InvoiceFormInput>}
      resetValues={reset}
      onSubmit={onSubmit}
      defaultValues={{
        ...record,
        customerId: record?.customerId || '',
        // Use computed defaultSender for initial values - ensures form starts with valid sender info
        fromName: record?.fromName || defaultSender?.sender_name || '',
        fromAddress: record?.fromAddress || defaultSender?.address || '',
        fromPhone: record?.fromPhone || defaultSender?.phone || '',
        // Use invoice defaults for notes/paymentTerms when not editing and no record value exists
        notes:
          record?.notes ||
          (!isEditMode ? invoiceDefaults?.default_customer_notes || '' : ''),
        internalNotes: record?.internalNotes || '',
        paymentTerms:
          record?.paymentTerms ||
          (!isEditMode ? invoiceDefaults?.default_payment_terms || '' : ''),
        createDate: record?.createDate || new Date(),
        dueDate: record?.dueDate || defaultDueDate,
        status: record?.status || 'DRAFT',
        shipping: record?.shipping || 0,
        discount: record?.discount || 0,
        taxes: record?.taxes || 19,
        items: newItems,
      }}
      useFormProps={{ mode: 'all' }}
      className="@container [&_label]:font-medium"
    >
      {({
        register,
        control,
        watch,
        setValue,
        formState: { errors, isValid },
      }) => {
        // Watch all form values for live preview
        const watchedValues = {
          fromName: watch('fromName'),
          fromPhone: watch('fromPhone'),
          fromAddress: watch('fromAddress'),
          customerId: watch('customerId'),
          createDate: watch('createDate'),
          dueDate: watch('dueDate'),
          status: watch('status'),
          items: watch('items'),
          shipping: watch('shipping'),
          discount: watch('discount'),
          taxes: watch('taxes'),
          notes: watch('notes'),
          internalNotes: watch('internalNotes'),
          paymentTerms: watch('paymentTerms'),
        };

        return (
          <>
            <ValidityReporter
              isValid={isValid}
              onValidityChange={onValidityChange}
            />
            <DefaultSenderSync
              defaultSender={defaultSender}
              isEditMode={isEditMode}
              record={record}
              setValue={setValue}
            />

            {/* Limited Edit Mode Alert */}
            {isLimitedEdit && (
              <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
                <div className="flex items-start gap-3">
                  <PiInfoBold className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400" />
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-100">
                      {t('form.limitedEditTitle')}
                    </p>
                    <p className="mt-1 text-sm text-blue-700 dark:text-blue-300">
                      {t('form.limitedEditDescription')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Deleted Customer Warning */}
            {isCustomerDeleted && (
              <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
                <div className="flex items-start gap-3">
                  <PiWarningBold className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
                  <div>
                    <p className="font-medium text-amber-900 dark:text-amber-100">
                      {t('form.customerDeletedTitle')}
                    </p>
                    <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
                      {t('form.customerDeletedDescription')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div
              className={cn(
                'flex h-[calc(100vh-190px)] gap-4 transition-all duration-300',
                // Stack by default, only side-by-side on very wide screens (1600px+)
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
                  <div className="grid grid-cols-1 gap-8 divide-y divide-dashed divide-gray-200 pb-10 @2xl:gap-10 @3xl:gap-12">
                    {/* Sender Section */}
                    <FormBlockWrapper
                      title={t('form.from')}
                      description={t('form.fromDescription')}
                    >
                      {/* Sender Preset Dropdown */}
                      <div className="col-span-2">
                        <MultiSelect
                          label={t('form.senderPreset')}
                          options={senderPresetOptions}
                          value={selectedPresetId ? [selectedPresetId] : []}
                          onChange={(values) =>
                            handleSenderPresetChange(values, setValue)
                          }
                          color="primary"
                          searchable
                        />
                      </div>

                      {/* Sender Preview Card (when preset mode) */}
                      {senderMode === 'preset' && selectedPreset && (
                        <div className="col-span-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
                          <Text className="mb-2 text-xs font-medium uppercase text-gray-500">
                            {t('form.senderPreview')}
                          </Text>
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                              <PiBuildings className="h-5 w-5 text-primary" />
                            </div>
                            <div className="flex-1">
                              <Text className="font-medium text-gray-900">
                                {selectedPreset.sender_name}
                              </Text>
                              {selectedPreset.phone && (
                                <Text className="text-sm text-gray-500">
                                  {selectedPreset.phone}
                                </Text>
                              )}
                              <Text className="mt-1 whitespace-pre-line text-sm text-gray-500">
                                {selectedPreset.address}
                              </Text>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Manual Input Fields (when custom mode) */}
                      {senderMode === 'custom' && (
                        <>
                          <Input
                            color="primary"
                            label={t('form.name')}
                            placeholder={t('form.enterName')}
                            {...register('fromName')}
                            error={errors.fromName?.message}
                          />
                          <Controller
                            name="fromPhone"
                            control={control}
                            render={({ field: { value, onChange } }) => (
                              <PhoneNumber
                                color="primary"
                                label={t('form.phoneNumber')}
                                country="de"
                                value={value}
                                onChange={onChange}
                              />
                            )}
                          />
                          <Textarea
                            color="primary"
                            label={t('form.address')}
                            placeholder={t('form.enterAddress')}
                            {...register('fromAddress')}
                            error={errors.fromAddress?.message}
                            textareaClassName="h-20"
                            className="col-span-2"
                          />
                        </>
                      )}
                    </FormBlockWrapper>

                    {/* Customer Selection Section */}
                    <FormBlockWrapper
                      title={t('form.to')}
                      description={t('form.customerDescription')}
                      className="pt-7 @2xl:pt-9 @3xl:pt-11"
                    >
                      <div className="col-span-2">
                        <div className="mb-4 flex items-end gap-3">
                          <div className="flex-1">
                            <Controller
                              name="customerId"
                              control={control}
                              render={({ field: { value } }) => (
                                <MultiSelect
                                  label={`${t('form.selectCustomer')} *`}
                                  options={customerOptions}
                                  value={value ? [value] : []}
                                  onChange={(values) =>
                                    handleCustomerSelect(values, setValue)
                                  }
                                  color="primary"
                                  searchable
                                  placeholder={t('form.searchCustomer')}
                                  error={errors.customerId?.message}
                                  disabled={isLimitedEdit}
                                />
                              )}
                            />
                          </div>
                          <Button
                            variant="outline"
                            onClick={handleCreateCustomer}
                            className="mb-[2px]"
                            disabled={isLimitedEdit}
                          >
                            <PiUserPlus className="me-1.5 h-4 w-4" />
                            {t('form.newCustomer')}
                          </Button>
                        </div>

                        {/* Selected Customer Preview */}
                        {selectedCustomer && (
                          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <div className="flex items-start gap-3">
                              <div
                                className={cn(
                                  'flex h-10 w-10 items-center justify-center rounded-full',
                                  selectedCustomer.customer_type ===
                                    CustomerType.COMPANY
                                    ? 'bg-blue-100 text-blue-600'
                                    : 'bg-green-100 text-green-600'
                                )}
                              >
                                {selectedCustomer.customer_type ===
                                CustomerType.COMPANY ? (
                                  <PiBuildings className="h-5 w-5" />
                                ) : (
                                  <PiUser className="h-5 w-5" />
                                )}
                              </div>
                              <div className="flex-1">
                                <Text className="font-medium text-gray-900">
                                  {selectedCustomer.name}
                                </Text>
                                {selectedCustomer.email && (
                                  <Text className="text-sm text-gray-500">
                                    {selectedCustomer.email}
                                  </Text>
                                )}
                                {selectedCustomer.address && (
                                  <Text className="mt-1 text-sm text-gray-500">
                                    {selectedCustomer.address}
                                    {selectedCustomer.city &&
                                      `, ${selectedCustomer.city}`}
                                    {selectedCustomer.postcode &&
                                      ` ${selectedCustomer.postcode}`}
                                  </Text>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </FormBlockWrapper>

                    {/* Schedule Section */}
                    <FormBlockWrapper
                      title={t('form.schedule')}
                      description={t('form.scheduleDescription')}
                      className="pt-7 @2xl:pt-9 @3xl:pt-11"
                    >
                      <div className="col-span-2 grid grid-cols-1 items-end gap-5 @lg:grid-cols-2 @5xl:grid-cols-3">
                        <div className="[&>.react-datepicker-wrapper]:w-full">
                          <Controller
                            name="createDate"
                            control={control}
                            render={({ field: { value, onChange } }) => (
                              <DatePicker
                                inputProps={{ label: t('form.dateCreate') }}
                                placeholderText={t('form.selectDate')}
                                selected={value}
                                onChange={(date: Date | null) => {
                                  onChange(date);
                                  // Recalculate due date if a duration is selected
                                  if (date && dueDateDuration !== 'custom') {
                                    const newDueDate = calculateDueDate(
                                      date,
                                      parseInt(dueDateDuration, 10)
                                    );
                                    setValue('dueDate', newDueDate, {
                                      shouldValidate: true,
                                    });
                                  }
                                }}
                              />
                            )}
                          />
                        </div>
                        <div>
                          <SelectDropdown
                            name="dueDateDuration"
                            label={t('form.dueDateLabel')}
                            options={dueDateOptions}
                            value={dueDateDuration}
                            onChange={(value) => {
                              const selectedValue = value as string;
                              setDueDateDuration(selectedValue);
                              if (selectedValue !== 'custom') {
                                const createDate =
                                  watch('createDate') || new Date();
                                const newDueDate = calculateDueDate(
                                  createDate,
                                  parseInt(selectedValue, 10)
                                );
                                setValue('dueDate', newDueDate, {
                                  shouldValidate: true,
                                });
                              }
                            }}
                            returnType="string"
                            variant="bordered"
                          />
                        </div>
                        {dueDateDuration === 'custom' && (
                          <div className="[&>.react-datepicker-wrapper]:w-full">
                            <Controller
                              name="dueDate"
                              control={control}
                              render={({ field: { value, onChange } }) => (
                                <DatePicker
                                  inputProps={{
                                    label: t('form.customDueDate'),
                                    error: errors?.dueDate?.message,
                                  }}
                                  placeholderText={t('form.selectDate')}
                                  selected={value}
                                  onChange={onChange}
                                />
                              )}
                            />
                          </div>
                        )}
                        <Controller
                          name="status"
                          control={control}
                          render={({ field: { onChange, value } }) => (
                            <SelectDropdown
                              name="status"
                              label={t('form.statusLabel')}
                              options={statusOptions}
                              value={value || 'DRAFT'}
                              onChange={(val) => onChange(val as string)}
                              returnType="string"
                              variant="bordered"
                              errorMessage={errors?.status?.message}
                            />
                          )}
                        />
                      </div>
                    </FormBlockWrapper>

                    {/* Notes Section */}
                    <FormBlockWrapper
                      title={t('form.notes')}
                      description={t('form.notesDescription')}
                      className="pt-7 @2xl:pt-9 @3xl:pt-11"
                    >
                      <div className="relative">
                        <Textarea
                          color="primary"
                          label={t('form.customerNotes')}
                          placeholder={t('form.enterNotes')}
                          {...register('notes')}
                          textareaClassName="h-20"
                          maxLength={500}
                        />
                        <span className="absolute bottom-2 right-2 text-xs text-gray-400">
                          {watchedValues.notes?.length || 0}/500
                        </span>
                      </div>
                      <div className="relative">
                        <Textarea
                          color="primary"
                          label={t('form.internalNotes')}
                          placeholder={t('form.enterInternalNotes')}
                          {...register('internalNotes')}
                          textareaClassName="h-20"
                          maxLength={500}
                        />
                        <span className="absolute bottom-2 right-2 text-xs text-gray-400">
                          {watchedValues.internalNotes?.length || 0}/500
                        </span>
                      </div>
                      <div className="relative col-span-2">
                        <Input
                          color="primary"
                          label={t('form.paymentTerms')}
                          placeholder={t('form.enterPaymentTerms')}
                          {...register('paymentTerms')}
                          maxLength={300}
                        />
                        <span className="absolute bottom-2 right-2 text-xs text-gray-400">
                          {watchedValues.paymentTerms?.length || 0}/300
                        </span>
                      </div>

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

                    {/* Line Items Section */}
                    <AddInvoiceItems
                      watch={watch}
                      control={control}
                      register={register}
                      setValue={setValue}
                      errors={errors}
                      t={t}
                      disabled={isLimitedEdit}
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
                    createDate={watchedValues.createDate || new Date()}
                    dueDate={watchedValues.dueDate || new Date()}
                    status={watchedValues.status || 'DRAFT'}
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
