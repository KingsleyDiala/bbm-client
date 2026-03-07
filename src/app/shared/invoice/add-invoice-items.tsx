'use client';

import { useState, useMemo } from 'react';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import {
  useFieldArray,
  Controller,
  UseFormWatch,
  UseFormRegister,
  Control,
  FieldErrors,
  UseFormSetValue,
} from 'react-hook-form';
import { useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ActionIcon } from '@/components/ui/action-icon';
import MultiSelect from '@/components/ui/multi-select';
import { calculateTotalPrice } from '@/utils/calculate-total-price';
import {
  PiMinusBold,
  PiPlusBold,
  PiTrashBold,
  PiPackage,
} from 'react-icons/pi';
import { FormBlockWrapper } from './form-utils';
import { useProducts } from '@/hooks/api/use-products';
import { useStackedModal } from '../modal-views/modal-stack';
import CreateProductModal from './products/create-product-modal';
import { Product } from '@/data/api/helper/standalone/product-data';
import { InvoiceFormInput } from '@/utils/validators/create-invoice.schema';
import { formatCurrency } from '@/utils/format-currency';

// quantity component for invoice
function QuantityInput({
  name,
  error,
  onChange,
  defaultValue,
  label,
  decrementTitle,
  incrementTitle,
  disabled = false,
}: {
  name?: string;
  error?: string;
  onChange?: (value: number) => void;
  defaultValue?: number;
  label: string;
  decrementTitle: string;
  incrementTitle: string;
  disabled?: boolean;
}) {
  const [value, setValue] = useState(defaultValue ?? 1);

  function handleIncrement() {
    const newValue = value + 1;
    setValue(newValue);
    onChange && onChange(newValue);
  }

  function handleDecrement() {
    const newValue = value > 1 ? value - 1 : 1;
    setValue(newValue);
    onChange && onChange(newValue);
  }

  function handleOnChange(inputValue: number) {
    setValue(Number(inputValue));
    onChange && onChange(inputValue);
  }

  useEffect(() => {
    setValue(defaultValue ?? 1);
    onChange && onChange(defaultValue ?? 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Input
      color="primary"
      label={label}
      type="number"
      min={1}
      name={name}
      value={value}
      placeholder="1"
      onChange={(e) => handleOnChange(Number(e.target.value))}
      disabled={disabled}
      suffix={
        <>
          <ActionIcon
            title={decrementTitle}
            size="sm"
            variant="outline"
            className="scale-90 shadow-sm"
            onClick={() => handleDecrement()}
            disabled={disabled}
          >
            <PiMinusBold className="h-3.5 w-3.5" strokeWidth={2} />
          </ActionIcon>
          <ActionIcon
            title={incrementTitle}
            size="sm"
            variant="outline"
            className="scale-90 shadow-sm"
            onClick={() => handleIncrement()}
            disabled={disabled}
          >
            <PiPlusBold className="h-3.5 w-3.5" strokeWidth={2} />
          </ActionIcon>
        </>
      }
      suffixClassName="flex gap-1 items-center -me-2"
      error={error}
    />
  );
}

interface AddInvoiceItemsProps {
  watch: UseFormWatch<InvoiceFormInput>;
  register: UseFormRegister<InvoiceFormInput>;
  control: Control<InvoiceFormInput>;
  setValue: UseFormSetValue<InvoiceFormInput>;
  errors: FieldErrors<InvoiceFormInput>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: (key: string, params?: any) => string;
  /** When true, line items cannot be modified (for SENT/OVERDUE invoices) */
  disabled?: boolean;
}

// multiple invoice items generate component
export function AddInvoiceItems({
  watch,
  register,
  control,
  setValue,
  errors,
  t,
  disabled = false,
}: AddInvoiceItemsProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const { openModal } = useStackedModal();

  // Fetch products
  const { data: productsData } = useProducts({
    limit: 50,
  });
  const products = productsData?.products || [];

  // Product options for select
  const productOptions = useMemo(() => {
    return [
      {
        value: '',
        name: t('form.manualEntry'),
        label: t('form.manualEntry'),
        product: null,
      },
      ...products.map((product) => ({
        value: product.id,
        name: product.name,
        label: `${product.name}${product.sku ? ` (${product.sku})` : ''}`,
        product,
      })),
    ];
  }, [products, t]);

  const shippingCost = watch('shipping') as number;
  const discount = watch('discount') as number;
  const taxes = watch('taxes') as number;

  function calculateSubTotal(): number {
    let subTotal = 0;
    fields.forEach((_, index) => {
      const itemPrice = watch(`items.${index}.price`) as number;
      const itemQuantity = watch(`items.${index}.quantity`) as number;
      subTotal += (itemPrice || 0) * (itemQuantity || 1);
    });
    return subTotal as number;
  }

  // Handle product selection
  const handleProductSelect = (index: number, values: (string | number)[]) => {
    const productId = (values[0] as string) || '';
    setValue(`items.${index}.productId`, productId, { shouldValidate: true });

    if (productId) {
      const product = products.find((p) => p.id === productId);
      if (product) {
        setValue(`items.${index}.item`, product.name, { shouldValidate: true });
        setValue(`items.${index}.description`, product.description || '', {
          shouldValidate: true,
        });
        setValue(`items.${index}.price`, product.unit_price || 0, {
          shouldValidate: true,
        });
        // Product stores tax_rate as decimal (0.19), form uses percentage (19)
        const productTaxPercent = product.tax_rate
          ? Math.round(product.tax_rate * 100)
          : 19;
        setValue(`items.${index}.taxRate`, productTaxPercent, {
          shouldValidate: true,
        });
      }
    }
  };

  // Open create product modal
  const handleCreateProduct = (index: number) => {
    openModal(
      <CreateProductModal
        onSuccess={(newProduct?: Product) => {
          if (newProduct) {
            // Auto-select the new product
            setValue(`items.${index}.productId`, newProduct.id, {
              shouldValidate: true,
            });
            setValue(`items.${index}.item`, newProduct.name, {
              shouldValidate: true,
            });
            setValue(
              `items.${index}.description`,
              newProduct.description || '',
              { shouldValidate: true }
            );
            setValue(`items.${index}.price`, newProduct.unit_price || 0, {
              shouldValidate: true,
            });
            // Product stores tax_rate as decimal (0.19), form uses percentage (19)
            const newProductTaxPercent = newProduct.tax_rate
              ? Math.round(newProduct.tax_rate * 100)
              : 19;
            setValue(`items.${index}.taxRate`, newProductTaxPercent, {
              shouldValidate: true,
            });
          }
        }}
      />,
      {
        size: '4xl',
        className: 'max-w-[820px]',
      }
    );
  };

  return (
    <FormBlockWrapper
      title={t('form.itemDetails')}
      description={t('form.itemDescription')}
      className="pt-7 @2xl:pt-9 @3xl:pt-11"
    >
      <div className="col-span-2 @container">
        {fields.map((field: any, index) => {
          const priceValue = watch(
            `items.${index}.price`,
            field.price ?? 0
          ) as number;

          const quantityValue = watch(
            `items.${index}.quantity`,
            field.quantity ?? 1
          ) as number;

          return (
            <div
              key={field.id}
              className="mb-8 grid grid-cols-1 items-start rounded-lg border border-gray-200 p-4 shadow @md:p-5 @xl:p-6"
            >
              {/* Product Selector Row */}
              <div className="mb-4 flex items-end gap-3">
                <div className="flex-1">
                  <Controller
                    name={`items.${index}.productId`}
                    control={control}
                    render={({ field: { value } }) => (
                      <MultiSelect
                        label={t('form.selectProduct')}
                        options={productOptions}
                        value={value ? [value] : []}
                        onChange={(values) =>
                          handleProductSelect(index, values)
                        }
                        color="primary"
                        placeholder={t('form.searchProduct')}
                        searchable
                        disabled={disabled}
                      />
                    )}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleCreateProduct(index)}
                  className="mb-[2px]"
                  disabled={disabled}
                >
                  <PiPackage className="me-1.5 h-4 w-4" />
                  {t('form.newProduct')}
                </Button>
              </div>

              <div className="grid w-full items-start gap-3 @md:grid-cols-2 @lg:gap-4 @xl:grid-cols-3 @2xl:gap-5 @4xl:grid-cols-4">
                <Input
                  color="primary"
                  label={t('form.item')}
                  placeholder={t('form.enterItemName')}
                  {...register(`items.${index}.item`)}
                  defaultValue={field.item}
                  error={errors?.items?.[index]?.item?.message}
                  className="@md:col-span-2 @xl:col-span-3 @2xl:col-span-1 @4xl:col-span-2"
                  disabled={disabled}
                />
                <Controller
                  name={`items.${index}.quantity`}
                  control={control}
                  render={({ field: { name, onChange, value } }) => (
                    <QuantityInput
                      name={name}
                      onChange={(value) => onChange(value)}
                      defaultValue={field.quantity ?? value}
                      error={errors?.items?.[index]?.quantity?.message}
                      label={t('form.quantity')}
                      decrementTitle={t('form.decrement')}
                      incrementTitle={t('form.increment')}
                      disabled={disabled}
                    />
                  )}
                />
                <div className="flex items-start @xl:col-span-2 @2xl:col-span-1">
                  <Input
                    color="primary"
                    label={t('form.price')}
                    type="number"
                    step="0.01"
                    prefix={'€'}
                    placeholder="0.00"
                    {...register(`items.${index}.price`)}
                    defaultValue={field.price}
                    error={errors?.items?.[index]?.price?.message}
                    className="w-full"
                    disabled={disabled}
                  />

                  <div className="ms-3 mt-9 flex items-start text-sm">
                    <Text className="me-1 text-gray-500">{t('total')}:</Text>
                    <Text as="b" className="font-medium">
                      {formatCurrency((priceValue || 0) * (quantityValue || 1))}
                    </Text>
                  </div>
                </div>
                <Textarea
                  color="primary"
                  label={t('form.description')}
                  placeholder={t('form.enterItemDescription')}
                  {...register(`items.${index}.description`)}
                  defaultValue={field.description}
                  error={errors?.items?.[index]?.description?.message}
                  className="row-start-3 @md:col-span-2 @xl:col-span-3 @xl:row-start-2 @4xl:col-span-4"
                  textareaClassName="h-20"
                  disabled={disabled}
                />
              </div>
              <Button
                type="button"
                variant="text"
                color="danger"
                onClick={() => remove(index)}
                className="-mx-2 -mb-1 ms-auto mt-5 h-auto px-2 py-1 font-semibold"
                disabled={disabled || fields.length === 1}
              >
                <PiTrashBold className="me-1 h-[18px] w-[18px]" />{' '}
                {t('form.remove')}
              </Button>
            </div>
          );
        })}

        <div className="flex w-full flex-col items-start justify-between @4xl:flex-row @4xl:pt-6">
          <Button
            type="button"
            onClick={() =>
              append({
                productId: '',
                item: '',
                description: '',
                quantity: 1,
                price: 0,
                taxRate: 19,
                discountPercent: 0,
              })
            }
            variant="flat"
            className="-mt-2 mb-7 w-full @4xl:mb-0 @4xl:mt-0 @4xl:w-auto"
            disabled={disabled}
          >
            <PiPlusBold className="me-1.5 h-4 w-4" /> {t('form.addItem')}
          </Button>

          <div className="grid w-full gap-2 @4xl:w-auto">
            <div className="grid grid-cols-3 gap-3 @lg:gap-4">
              <Input
                color="primary"
                type="number"
                step="0.01"
                label={t('shipping')}
                prefix={'€'}
                placeholder="0.00"
                {...register('shipping')}
                error={errors.shipping?.message}
                disabled={disabled}
              />
              <Input
                color="primary"
                type="number"
                step="0.01"
                label={t('discount')}
                prefix={'€'}
                placeholder="0.00"
                {...register('discount')}
                error={errors.discount?.message}
                disabled={disabled}
              />
              <Input
                color="primary"
                type="number"
                step="0.01"
                label={t('taxes')}
                suffix={'%'}
                placeholder="19"
                {...register('taxes')}
                error={errors.taxes?.message}
                disabled={disabled}
              />
            </div>

            <div className="ms-auto mt-6 grid w-full gap-3.5 text-sm text-gray-600 @xl:max-w-xs">
              <Text className="flex items-center justify-between">
                {t('subtotal')}:{' '}
                <Text as="span" className="font-medium text-gray-700">
                  {formatCurrency(calculateSubTotal())}
                </Text>
              </Text>
              {shippingCost > 0 && (
                <Text className="flex items-center justify-between">
                  {t('shipping')}:{' '}
                  <Text as="span" className="font-medium text-red">
                    {formatCurrency(shippingCost)}
                  </Text>
                </Text>
              )}
              {discount > 0 && (
                <Text className="flex items-center justify-between">
                  {t('discount')}:{' '}
                  <Text as="span" className="font-medium text-gray-700">
                    {formatCurrency(discount)}
                  </Text>
                </Text>
              )}
              <Text className="flex items-center justify-between">
                {t('taxes')}:{' '}
                <Text as="span" className="font-medium text-red">
                  {taxes ? `${taxes}%` : '--'}
                </Text>
              </Text>
              <Text className="flex items-center justify-between text-base font-semibold text-gray-900">
                {t('total')}:{' '}
                <Text as="span">
                  {formatCurrency(
                    calculateTotalPrice(
                      calculateSubTotal(),
                      shippingCost || 0,
                      discount || 0,
                      taxes || 0
                    ) ?? 0
                  )}
                </Text>
              </Text>
            </div>
          </div>
        </div>
      </div>
    </FormBlockWrapper>
  );
}
