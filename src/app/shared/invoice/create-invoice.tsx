'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { SubmitHandler, Controller, UseFormSetValue } from 'react-hook-form';
import { AxiosError } from 'axios';
import { PiUserPlus, PiUser, PiBuildings } from 'react-icons/pi';
import { Form } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PhoneNumber } from '@/components/ui/phone-input';
import { DatePicker } from '@/components/ui/datepicker';
import Select from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { FormBlockWrapper, getStatusOptions } from './form-utils';
import { AddInvoiceItems } from './add-invoice-items';
import FormFooter from '@/components/form-footer';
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
} from '@/hooks/api/use-standalone-invoices';
import { Customer, CustomerType } from '@/data/api/helper/standalone/customer-data';
import { routes } from '@/config/routes';
import CreateCustomerModal from './customers/create-customer-modal';
import cn from '@/utils/class-names';

const defaultItems = [
  { productId: '', item: '', description: '', quantity: 1, price: 0, taxRate: 19, discountPercent: 0 },
];

interface CreateInvoiceProps {
  id?: string;
  record?: InvoiceFormInput;
  businessId: string;
}

export default function CreateInvoice({
  id,
  record,
  businessId,
}: CreateInvoiceProps) {
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');
  const router = useRouter();
  const { showSuccess, showError } = useFeedbackModal();
  const { openModal } = useStackedModal();

  const [reset, setReset] = useState({});
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const statusOptions = getStatusOptions(t);
  const isEditMode = !!id;

  // Fetch customers
  const { data: customersData } = useCustomers({
    business_id: businessId,
    limit: 50,
  });
  const customers = customersData?.customers || [];

  // Create/Update mutations
  const createInvoiceMutation = useCreateStandaloneInvoice();
  const updateInvoiceMutation = useUpdateStandaloneInvoice();

  const isLoading = createInvoiceMutation.isPending || updateInvoiceMutation.isPending;

  // Customer options for select
  const customerOptions = useMemo(() => {
    return customers.map((customer) => ({
      value: customer.id,
      name: customer.name,
      label: customer.name,
      customer,
    }));
  }, [customers]);

  // Handle form submission
  const onSubmit: SubmitHandler<InvoiceFormInput> = async (data) => {
    try {
      if (isEditMode && id) {
        // Update existing invoice
        await updateInvoiceMutation.mutateAsync({
          invoiceId: id,
          data: {
            business_id: businessId,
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
          business_id: businessId,
          customer_id: data.customerId,
          issue_date: data.createDate.toISOString(),
          due_date: data.dueDate.toISOString(),
          notes: data.notes,
          internal_notes: data.internalNotes,
          payment_terms: data.paymentTerms,
          line_items: data.items.map((item, index) => ({
            product_id: item.productId || undefined,
            description: `${item.item}${item.description ? `: ${item.description}` : ''}`,
            quantity: item.quantity,
            unit_price: item.price,
            tax_rate: item.taxRate || 19,
            discount_percent: item.discountPercent || 0,
            sort_order: index,
          })),
        });

        showSuccess(response.message || t('success.created'), {
          title: t('createInvoice'),
          primaryButtonText: tForms('close'),
          onPrimaryClick: () => {
            router.push(routes.invoice.home);
          },
        });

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
      }
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage = error.response?.data?.message || t('errors.createFailed');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = isEditMode ? t('errors.updateFailed') : t('errors.createFailed');
      }

      showError(errorMessage, {
        title: t('error'),
        primaryButtonText: tForms('close'),
      });
    }
  };

  // Handle customer selection
  const handleCustomerSelect = (
    customerId: string,
    setValue: UseFormSetValue<InvoiceFormInput>
  ) => {
    setValue('customerId', customerId);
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

  return (
    <Form<InvoiceFormInput>
      validationSchema={invoiceFormSchema as Schema<InvoiceFormInput>}
      resetValues={reset}
      onSubmit={onSubmit}
      useFormProps={{
        defaultValues: {
          ...record,
          customerId: record?.customerId || '',
          fromName: record?.fromName || '',
          fromAddress: record?.fromAddress || '',
          fromPhone: record?.fromPhone || '',
          notes: record?.notes || '',
          internalNotes: record?.internalNotes || '',
          paymentTerms: record?.paymentTerms || '',
          createDate: record?.createDate || new Date(),
          dueDate: record?.dueDate || defaultDueDate,
          status: record?.status || 'DRAFT',
          shipping: record?.shipping || 0,
          discount: record?.discount || 0,
          taxes: record?.taxes || 19,
          items: newItems,
        },
      }}
      className="flex flex-grow flex-col @container [&_label]:font-medium"
    >
      {({ register, control, watch, setValue, formState: { errors } }) => (
        <>
          <div className="flex-grow pb-10">
            <div className="grid grid-cols-1 gap-8 divide-y divide-dashed divide-gray-200 @2xl:gap-10 @3xl:gap-12">
              {/* Sender Section */}
              <FormBlockWrapper
                title={t('form.from')}
                description={t('form.fromDescription')}
              >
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
                          <Select
                            label={`${t('form.selectCustomer')} *`}
                            options={customerOptions}
                            value={value || ''}
                            onChange={(val: string) => handleCustomerSelect(val, setValue)}
                            color="primary"
                            placeholder={t('form.searchCustomer')}
                            error={errors.customerId?.message}
                            getOptionValue={(option) => option.value}
                            displayValue={(selected: string) => {
                              const customer = customers.find((c) => c.id === selected);
                              return customer?.name || '';
                            }}
                          />
                        )}
                      />
                    </div>
                    <Button
                      variant="outline"
                      onClick={handleCreateCustomer}
                      className="mb-[2px]"
                    >
                      <PiUserPlus className="me-1.5 h-4 w-4" />
                      {t('form.newCustomer')}
                    </Button>
                  </div>

                  {/* Selected Customer Preview */}
                  {selectedCustomer && (
                    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-full',
                          selectedCustomer.customer_type === CustomerType.COMPANY
                            ? 'bg-blue-100 text-blue-600'
                            : 'bg-green-100 text-green-600'
                        )}>
                          {selectedCustomer.customer_type === CustomerType.COMPANY ? (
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
                              {selectedCustomer.city && `, ${selectedCustomer.city}`}
                              {selectedCustomer.postcode && ` ${selectedCustomer.postcode}`}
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
                <div className="col-span-2 grid grid-cols-1 items-baseline gap-5 @lg:grid-cols-2 @5xl:grid-cols-3">
                  <div className="[&>.react-datepicker-wrapper]:w-full">
                    <Controller
                      name="createDate"
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <DatePicker
                          inputProps={{ label: t('form.dateCreate') }}
                          placeholderText={t('form.selectDate')}
                          selected={value}
                          onChange={onChange}
                        />
                      )}
                    />
                  </div>
                  <div className="[&>.react-datepicker-wrapper]:w-full">
                    <Controller
                      name="dueDate"
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <DatePicker
                          inputProps={{
                            label: t('dueDate'),
                            error: errors?.dueDate?.message,
                          }}
                          placeholderText={t('form.selectDate')}
                          selected={value}
                          onChange={onChange}
                        />
                      )}
                    />
                  </div>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field: { name, onChange, value } }) => (
                      <Select
                        options={statusOptions}
                        value={value || 'DRAFT'}
                        onChange={onChange}
                        color="primary"
                        name={name}
                        label={t('form.statusLabel')}
                        error={errors?.status?.message}
                        getOptionValue={(option) => option.value}
                        displayValue={(selected: string) =>
                          statusOptions.find(
                            (option) => option.value === selected
                          )?.label ?? selected
                        }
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
                <Textarea
                  color="primary"
                  label={t('form.customerNotes')}
                  placeholder={t('form.enterNotes')}
                  {...register('notes')}
                  textareaClassName="h-20"
                />
                <Textarea
                  color="primary"
                  label={t('form.internalNotes')}
                  placeholder={t('form.enterInternalNotes')}
                  {...register('internalNotes')}
                  textareaClassName="h-20"
                />
                <Input
                  color="primary"
                  label={t('form.paymentTerms')}
                  placeholder={t('form.enterPaymentTerms')}
                  {...register('paymentTerms')}
                  className="col-span-2"
                />
              </FormBlockWrapper>

              {/* Line Items Section */}
              <AddInvoiceItems
                watch={watch}
                control={control}
                register={register}
                setValue={setValue}
                errors={errors}
                t={t}
                businessId={businessId}
              />
            </div>
          </div>

          <FormFooter
            isLoading={isLoading}
            submitBtnText={isEditMode ? t('form.updateInvoice') : t('createInvoice')}
          />
        </>
      )}
    </Form>
  );
}
