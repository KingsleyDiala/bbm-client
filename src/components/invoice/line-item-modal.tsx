'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Input,
  Select,
  SelectItem,
} from '@heroui/react';
import { Button } from '@/components/ui/button';
import {
  useAddLineItem,
  useUpdateLineItem,
} from '@/hooks/api/use-invoice-line-items';
import {
  TInvoiceLineItem,
  CoverageCategory,
  CreateInvoiceLineItemRequest,
} from '@/data/api/helper/fahrschule/credit-transaction-data';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  invoiceId: string;
  studentId?: string;
  editItem?: TInvoiceLineItem | null;
}

const LINE_ITEM_CATEGORIES: CoverageCategory[] = [
  CoverageCategory.THEORY,
  CoverageCategory.PRACTICE,
  CoverageCategory.SPECIAL_TRIP,
  CoverageCategory.EXAM,
  CoverageCategory.FEE,
  CoverageCategory.MATERIAL,
  CoverageCategory.ALL,
];

/**
 * LineItemModal for adding or editing invoice line items.
 */
const LineItemModal = ({
  isOpen,
  onClose,
  invoiceId,
  studentId,
  editItem,
}: Props): JSX.Element => {
  const t = useTranslations('creditTransactions');
  const addLineItem = useAddLineItem();
  const updateLineItem = useUpdateLineItem();

  const [formData, setFormData] = useState<{
    category: CoverageCategory;
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate: number;
    discount_amount: number;
  }>({
    category: CoverageCategory.PRACTICE,
    description: '',
    quantity: 1,
    unit_price: 0,
    tax_rate: 0.19,
    discount_amount: 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Populate form when editing
  useEffect(() => {
    if (editItem) {
      setFormData({
        category: editItem.category,
        description: editItem.description,
        quantity: editItem.quantity,
        unit_price: editItem.unit_price,
        tax_rate: editItem.tax_rate,
        discount_amount: editItem.discount_amount ?? 0,
      });
    } else {
      setFormData({
        category: CoverageCategory.PRACTICE,
        description: '',
        quantity: 1,
        unit_price: 0,
        tax_rate: 0.19,
        discount_amount: 0,
      });
    }
    setErrors({});
  }, [editItem, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (formData.quantity < 1) {
      newErrors.quantity = 'Quantity must be at least 1';
    }
    if (formData.unit_price <= 0) {
      newErrors.unit_price = 'Unit price must be positive';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const data: CreateInvoiceLineItemRequest = {
      category: formData.category,
      description: formData.description,
      quantity: formData.quantity,
      unit_price: formData.unit_price,
      tax_rate: formData.tax_rate,
      discount_amount: formData.discount_amount,
    };

    if (editItem) {
      updateLineItem.mutate(
        { lineItemId: editItem.id, data, invoiceId, studentId },
        { onSuccess: () => onClose() }
      );
    } else {
      addLineItem.mutate(
        { invoiceId, data, studentId },
        { onSuccess: () => onClose() }
      );
    }
  };

  const isLoading = addLineItem.isPending || updateLineItem.isPending;

  // Calculate preview
  const subtotal = formData.quantity * formData.unit_price;
  const discountValue = formData.discount_amount;
  const afterDiscount = subtotal - discountValue;
  const taxAmount = afterDiscount * formData.tax_rate;
  const total = afterDiscount + taxAmount;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      backdrop="blur"
      classNames={{
        base: 'bg-gray-0',
        backdrop: 'bg-gray-1000/50',
      }}
    >
      <ModalHeader className="border-b border-gray-200 pb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          {editItem ? t('lineItems.editItem') : t('lineItems.addItem')}
        </h3>
      </ModalHeader>

      <ModalBody className="py-4">
        <div className="space-y-4">
          {/* Category */}
          <Select
            label={t('lineItems.category')}
            selectedKeys={[formData.category]}
            onChange={(e) =>
              setFormData({
                ...formData,
                category: e.target.value as CoverageCategory,
              })
            }
            classNames={{
              trigger: 'bg-gray-50 border border-gray-200',
            }}
          >
            {LINE_ITEM_CATEGORIES.map((cat) => (
              <SelectItem
                key={cat}
                textValue={t(`lineItems.categories.${cat}`)}
              >
                {t(`lineItems.categories.${cat}`)}
              </SelectItem>
            ))}
          </Select>

          {/* Description */}
          <Input
            label={t('lineItems.itemDescription')}
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            isInvalid={!!errors.description}
            errorMessage={errors.description}
            classNames={{
              inputWrapper: 'bg-gray-50 border border-gray-200',
            }}
          />

          {/* Quantity and Unit Price */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="number"
              label={t('lineItems.quantity')}
              value={formData.quantity.toString()}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  quantity: parseInt(e.target.value) || 1,
                })
              }
              min={1}
              isInvalid={!!errors.quantity}
              errorMessage={errors.quantity}
              classNames={{
                inputWrapper: 'bg-gray-50 border border-gray-200',
              }}
            />
            <Input
              type="number"
              label={t('lineItems.unitPrice')}
              value={formData.unit_price.toString()}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  unit_price: parseFloat(e.target.value) || 0,
                })
              }
              min={0}
              step={0.01}
              endContent={<span className="text-gray-500">€</span>}
              isInvalid={!!errors.unit_price}
              errorMessage={errors.unit_price}
              classNames={{
                inputWrapper: 'bg-gray-50 border border-gray-200',
              }}
            />
          </div>

          {/* Tax Rate */}
          <Select
            label={t('lineItems.taxRate')}
            selectedKeys={[formData.tax_rate.toString()]}
            onChange={(e) =>
              setFormData({ ...formData, tax_rate: parseFloat(e.target.value) })
            }
            classNames={{
              trigger: 'bg-gray-50 border border-gray-200',
            }}
          >
            <SelectItem key="0" textValue="0%">
              0%
            </SelectItem>
            <SelectItem key="0.07" textValue="7%">
              7%
            </SelectItem>
            <SelectItem key="0.19" textValue="19%">
              19%
            </SelectItem>
          </Select>

          {/* Discount */}
          <Input
            type="number"
            label={t('lineItems.discount')}
            value={formData.discount_amount.toString()}
            onChange={(e) =>
              setFormData({
                ...formData,
                discount_amount: parseFloat(e.target.value) || 0,
              })
            }
            min={0}
            step={0.01}
            endContent={<span className="text-gray-500">€</span>}
            classNames={{
              inputWrapper: 'bg-gray-50 border border-gray-200',
            }}
          />

          {/* Preview */}
          <div className="rounded-lg bg-gray-100 p-4">
            <h4 className="mb-2 text-sm font-medium text-gray-700">Preview</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="text-gray-800">{subtotal.toFixed(2)} €</span>
              </div>
              {discountValue > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount:</span>
                  <span>-{discountValue.toFixed(2)} €</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">
                  Tax ({(formData.tax_rate * 100).toFixed(0)}%):
                </span>
                <span className="text-gray-800">{taxAmount.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between border-t border-gray-300 pt-1 font-semibold">
                <span className="text-gray-800">
                  {t('lineItems.lineTotal')}:
                </span>
                <span className="text-gray-900">{total.toFixed(2)} €</span>
              </div>
            </div>
          </div>
        </div>
      </ModalBody>

      <ModalFooter className="border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading
            ? 'Saving...'
            : editItem
            ? t('lineItems.editItem')
            : t('lineItems.addItem')}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default LineItemModal;
