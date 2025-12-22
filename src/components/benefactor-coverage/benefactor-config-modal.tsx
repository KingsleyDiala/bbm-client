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
  Switch,
} from '@heroui/react';
import { Button } from '@/components/ui/button';
import {
  useAddBenefactorConfig,
  useUpdateBenefactorConfig,
} from '@/hooks/api/use-benefactor-coverage';
import {
  TStudentBenefactorConfig,
  CoverageType,
  CreateStudentBenefactorConfigRequest,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { PiInfo } from 'react-icons/pi';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
  benefactors: TBenefactor[];
  editConfig?: TStudentBenefactorConfig | null;
  existingCoverageTotal?: number;
}

const COVERAGE_TYPES: CoverageType[] = [
  CoverageType.FULL,
  CoverageType.PERCENTAGE,
  CoverageType.FIXED_AMOUNT,
  CoverageType.CATEGORY_SPECIFIC,
];

/**
 * BenefactorConfigModal for adding or editing student benefactor coverage configurations.
 */
const BenefactorConfigModal = ({
  isOpen,
  onClose,
  studentId,
  benefactors,
  editConfig,
  existingCoverageTotal = 0,
}: Props): JSX.Element => {
  const t = useTranslations('creditTransactions');
  const addConfig = useAddBenefactorConfig();
  const updateConfig = useUpdateBenefactorConfig();

  const [formData, setFormData] = useState<{
    benefactor_id: string;
    coverage_type: CoverageType;
    coverage_percentage: number | null;
    fixed_amount: number | null;
    max_amount: number | null;
    priority: number;
    valid_from: string;
    valid_until: string;
    is_active: boolean;
  }>({
    benefactor_id: '',
    coverage_type: CoverageType.PERCENTAGE,
    coverage_percentage: 50,
    fixed_amount: null,
    max_amount: null,
    priority: 1,
    valid_from: new Date().toISOString().split('T')[0],
    valid_until: '',
    is_active: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Populate form when editing
  useEffect(() => {
    if (editConfig) {
      setFormData({
        benefactor_id: editConfig.benefactor_id,
        coverage_type: editConfig.coverage_type,
        coverage_percentage: editConfig.coverage_percentage,
        fixed_amount: editConfig.fixed_amount,
        max_amount: editConfig.max_amount,
        priority: editConfig.priority,
        valid_from: editConfig.valid_from.split('T')[0],
        valid_until: editConfig.valid_until?.split('T')[0] || '',
        is_active: editConfig.is_active,
      });
    } else {
      setFormData({
        benefactor_id: benefactors[0]?.id || '',
        coverage_type: CoverageType.PERCENTAGE,
        coverage_percentage: 50,
        fixed_amount: null,
        max_amount: null,
        priority: 1,
        valid_from: new Date().toISOString().split('T')[0],
        valid_until: '',
        is_active: true,
      });
    }
    setErrors({});
  }, [editConfig, isOpen, benefactors]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.benefactor_id) {
      newErrors.benefactor_id = 'Please select a benefactor';
    }

    if (formData.coverage_type === CoverageType.PERCENTAGE) {
      if (
        formData.coverage_percentage === null ||
        formData.coverage_percentage < 0 ||
        formData.coverage_percentage > 100
      ) {
        newErrors.coverage_percentage = 'Percentage must be between 0 and 100';
      }

      // Check if total coverage would exceed 100%
      const newTotal =
        existingCoverageTotal + (formData.coverage_percentage || 0);
      const editingAmount = editConfig?.coverage_percentage || 0;
      if (newTotal - editingAmount > 100) {
        newErrors.coverage_percentage = t(
          'benefactorCoverage.errors.totalExceeds100'
        );
      }
    }

    if (formData.coverage_type === CoverageType.FIXED_AMOUNT) {
      if (formData.fixed_amount === null || formData.fixed_amount <= 0) {
        newErrors.fixed_amount = 'Fixed amount must be positive';
      }
    }

    if (!formData.valid_from) {
      newErrors.valid_from = 'Valid from date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const data: CreateStudentBenefactorConfigRequest = {
      benefactor_id: formData.benefactor_id,
      coverage_type: formData.coverage_type,
      coverage_percentage:
        formData.coverage_type === CoverageType.PERCENTAGE ||
        formData.coverage_type === CoverageType.FULL
          ? formData.coverage_type === CoverageType.FULL
            ? 100
            : formData.coverage_percentage ?? undefined
          : undefined,
      fixed_amount:
        formData.coverage_type === CoverageType.FIXED_AMOUNT
          ? formData.fixed_amount ?? undefined
          : undefined,
      max_amount: formData.max_amount ?? undefined,
      priority: formData.priority,
      valid_from: formData.valid_from,
      valid_until: formData.valid_until || undefined,
      is_active: formData.is_active,
    };

    if (editConfig) {
      updateConfig.mutate(
        { configId: editConfig.id, data, studentId },
        { onSuccess: () => onClose() }
      );
    } else {
      addConfig.mutate({ studentId, data }, { onSuccess: () => onClose() });
    }
  };

  const isLoading = addConfig.isLoading || updateConfig.isLoading;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      backdrop="blur"
      classNames={{
        base: 'bg-white',
        backdrop: 'bg-black/50',
      }}
    >
      <ModalHeader className="border-b border-gray-200 pb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          {editConfig
            ? t('benefactorCoverage.editConfig')
            : t('benefactorCoverage.addConfig')}
        </h3>
      </ModalHeader>

      <ModalBody className="py-4">
        <div className="space-y-4">
          {/* Benefactor Selection */}
          <Select
            label={t('benefactorCoverage.benefactor')}
            placeholder={t('benefactorCoverage.selectBenefactor')}
            selectedKeys={
              formData.benefactor_id ? [formData.benefactor_id] : []
            }
            onChange={(e) =>
              setFormData({ ...formData, benefactor_id: e.target.value })
            }
            isInvalid={!!errors.benefactor_id}
            errorMessage={errors.benefactor_id}
            isDisabled={!!editConfig}
            classNames={{
              trigger: 'bg-gray-50 border border-gray-200',
            }}
          >
            {benefactors.map((b) => (
              <SelectItem key={b.id} textValue={b.name}>
                {b.name}
              </SelectItem>
            ))}
          </Select>

          {/* Coverage Type */}
          <Select
            label="Coverage Type"
            selectedKeys={[formData.coverage_type]}
            onChange={(e) =>
              setFormData({
                ...formData,
                coverage_type: e.target.value as CoverageType,
              })
            }
            classNames={{
              trigger: 'bg-gray-50 border border-gray-200',
            }}
          >
            {COVERAGE_TYPES.map((type) => (
              <SelectItem key={type} textValue={t(`coverageTypes.${type}`)}>
                {t(`coverageTypes.${type}`)}
              </SelectItem>
            ))}
          </Select>

          {/* Coverage Percentage (for PERCENTAGE type) */}
          {formData.coverage_type === CoverageType.PERCENTAGE && (
            <Input
              type="number"
              label={t('benefactorCoverage.coveragePercentage')}
              value={formData.coverage_percentage?.toString() || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  coverage_percentage: parseFloat(e.target.value) || 0,
                })
              }
              min={0}
              max={100}
              step={1}
              endContent={<span className="text-gray-500">%</span>}
              isInvalid={!!errors.coverage_percentage}
              errorMessage={errors.coverage_percentage}
              classNames={{
                inputWrapper: 'bg-gray-50 border border-gray-200',
              }}
            />
          )}

          {/* Fixed Amount (for FIXED_AMOUNT type) */}
          {formData.coverage_type === CoverageType.FIXED_AMOUNT && (
            <Input
              type="number"
              label="Fixed Amount"
              value={formData.fixed_amount?.toString() || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  fixed_amount: parseFloat(e.target.value) || null,
                })
              }
              min={0}
              step={0.01}
              endContent={<span className="text-gray-500">€</span>}
              isInvalid={!!errors.fixed_amount}
              errorMessage={errors.fixed_amount}
              classNames={{
                inputWrapper: 'bg-gray-50 border border-gray-200',
              }}
            />
          )}

          {/* Max Amount (optional cap) */}
          <Input
            type="number"
            label="Maximum Amount (optional)"
            description="Optional cap on total coverage amount"
            value={formData.max_amount?.toString() || ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                max_amount: e.target.value ? parseFloat(e.target.value) : null,
              })
            }
            min={0}
            step={0.01}
            endContent={<span className="text-gray-500">€</span>}
            classNames={{
              inputWrapper: 'bg-gray-50 border border-gray-200',
            }}
          />

          {/* Priority */}
          <div>
            <Input
              type="number"
              label={t('benefactorCoverage.priority')}
              value={formData.priority.toString()}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  priority: parseInt(e.target.value) || 1,
                })
              }
              min={1}
              max={99}
              classNames={{
                inputWrapper: 'bg-gray-50 border border-gray-200',
              }}
            />
            <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
              <PiInfo className="h-3 w-3" />
              {t('benefactorCoverage.priorityDescription')}
            </p>
          </div>

          {/* Valid From / Until */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="date"
              label={t('benefactorCoverage.validFrom')}
              value={formData.valid_from}
              onChange={(e) =>
                setFormData({ ...formData, valid_from: e.target.value })
              }
              isInvalid={!!errors.valid_from}
              errorMessage={errors.valid_from}
              classNames={{
                inputWrapper: 'bg-gray-50 border border-gray-200',
              }}
            />
            <Input
              type="date"
              label={t('benefactorCoverage.validUntil')}
              value={formData.valid_until}
              onChange={(e) =>
                setFormData({ ...formData, valid_until: e.target.value })
              }
              classNames={{
                inputWrapper: 'bg-gray-50 border border-gray-200',
              }}
            />
          </div>

          {/* Active Toggle */}
          <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
            <div>
              <p className="text-sm font-medium text-gray-700">
                {t('benefactorCoverage.isActive')}
              </p>
              <p className="text-xs text-gray-500">
                Enable or disable this coverage configuration
              </p>
            </div>
            <Switch
              isSelected={formData.is_active}
              onValueChange={(value) =>
                setFormData({ ...formData, is_active: value })
              }
            />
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
            : editConfig
            ? t('benefactorCoverage.editConfig')
            : t('benefactorCoverage.addConfig')}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default BenefactorConfigModal;
