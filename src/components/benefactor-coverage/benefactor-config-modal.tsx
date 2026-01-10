'use client';

import React, { useMemo, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Select from '@/components/ui/select-dropdown';
import { DatePicker } from '@/components/ui/datepicker';
import MoneyInput from '@/components/ui/money-input';
import {
  useAddBenefactorConfig,
  useUpdateBenefactorConfig,
} from '@/hooks/api/use-benefactor-coverage';
import {
  TStudentBenefactorConfig,
  CoverageType,
  CreateStudentBenefactorConfigRequest,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import {
  createBenefactorConfigSchema,
  BenefactorConfigInput,
} from '@/utils/validators/benefactor-config-schema';
import { PiInfo, PiWarning } from 'react-icons/pi';
import SwitchComponent from '../ui/switch-component';

// Simple benefactor type that works with both full TBenefactor and student's BenefactorType
interface SimpleBenefactor {
  id: string;
  name: string;
}

interface Props {
  studentId: string;
  benefactors: SimpleBenefactor[];
  editConfig?: TStudentBenefactorConfig | null;
  existingConfigs?: TStudentBenefactorConfig[];
  existingCoverageTotal?: number;
  onClose?: VoidFunction;
}

const COVERAGE_TYPES: CoverageType[] = [
  CoverageType.FULL,
  CoverageType.PERCENTAGE,
  CoverageType.FIXED_AMOUNT,
  CoverageType.CATEGORY_SPECIFIC,
];

/**
 * BenefactorConfigForm for adding or editing student benefactor coverage configurations.
 * Uses react-hook-form with Zod validation.
 */
const BenefactorConfigForm = ({
  studentId,
  benefactors,
  editConfig,
  existingConfigs = [],
  existingCoverageTotal = 0,
  onClose,
}: Props): JSX.Element => {
  const t = useTranslations('creditTransactions');
  const tForms = useTranslations('forms');
  const addConfig = useAddBenefactorConfig();
  const updateConfig = useUpdateBenefactorConfig();

  const isEdit = !!editConfig;

  // Helper to get benefactor name by ID
  const getBenefactorName = (benefactorId: string) => {
    return benefactors.find((b) => b.id === benefactorId)?.name || benefactorId;
  };

  // Benefactor options for searchable select
  // Only show benefactors that are NOT already assigned to this student
  // (unless we're editing that specific config - then show the current benefactor)
  const benefactorOptions = useMemo(() => {
    const configuredBenefactorIds = new Set(
      existingConfigs
        .filter((config) => config.id !== editConfig?.id) // Exclude current config when editing
        .map((config) => config.benefactor_id)
    );

    return benefactors
      .filter((b) => !configuredBenefactorIds.has(b.id))
      .map((b) => ({
        value: b.id,
        name: b.name,
        label: b.name,
      }));
  }, [benefactors, existingConfigs, editConfig?.id]);

  // Get first available benefactor for default value
  const firstAvailableBenefactor = useMemo(() => {
    if (isEdit) return editConfig?.benefactor_id ?? '';
    return benefactorOptions[0]?.value || '';
  }, [isEdit, editConfig?.benefactor_id, benefactorOptions]);

  // Coverage type options for select
  const coverageTypeOptions = useMemo(() => {
    return COVERAGE_TYPES.map((type) => ({
      value: type,
      name: t(`coverageTypes.${type}`),
      label: t(`coverageTypes.${type}`),
    }));
  }, [t]);

  // Calculate coverage total EXCLUDING the config being edited
  // This prevents double-counting when validating
  const coverageTotalExcludingCurrent = useMemo(() => {
    if (!isEdit) return existingCoverageTotal;

    // Subtract the editing config's percentage from the total
    const editingPercentage =
      editConfig?.coverage_type === 'FULL'
        ? 100
        : editConfig?.coverage_type === 'PERCENTAGE'
          ? editConfig?.coverage_percentage || 0
          : 0;

    return Math.max(0, existingCoverageTotal - editingPercentage);
  }, [existingCoverageTotal, editConfig, isEdit]);

  // Translation function for validation schema
  const getValidationMessage = (key: string, params?: any) => {
    return t(`benefactorCoverage.errors.${key}` as any, params);
  };

  // Create schema with context - use the adjusted total that excludes current config
  const validationSchema = useMemo(
    () =>
      createBenefactorConfigSchema(getValidationMessage, {
        existingCoverageTotal: coverageTotalExcludingCurrent,
        editingCoveragePercentage: 0, // Already excluded from total above
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [coverageTotalExcludingCurrent]
  );

  // Default values for the form - ensure is_active is explicitly boolean
  const defaultValues: BenefactorConfigInput = useMemo(
    () => ({
      benefactor_id: editConfig?.benefactor_id ?? firstAvailableBenefactor,
      coverage_type: editConfig?.coverage_type ?? CoverageType.PERCENTAGE,
      coverage_percentage: editConfig?.coverage_percentage ?? 50,
      fixed_amount: editConfig?.fixed_amount ?? null,
      max_amount: editConfig?.max_amount ?? null,
      priority: editConfig?.priority ?? 1,
      valid_from: editConfig?.valid_from
        ? new Date(editConfig.valid_from)
        : new Date(),
      valid_until: editConfig?.valid_until
        ? new Date(editConfig.valid_until)
        : null,
      // Ensure is_active is explicitly a boolean
      is_active:
        editConfig?.is_active !== undefined ? editConfig.is_active : true,
    }),
    [editConfig, firstAvailableBenefactor]
  );

  // Initialize useForm with zodResolver
  const {
    control,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isValid, isSubmitting, isDirty, dirtyFields },
  } = useForm<BenefactorConfigInput>({
    resolver: zodResolver(validationSchema),
    defaultValues,
    mode: 'onChange',
  });

  // Trigger validation on mount to enable button if form is valid
  useEffect(() => {
    trigger();
  }, [trigger]);

  const onSubmit: SubmitHandler<BenefactorConfigInput> = async (formData) => {
    if (editConfig) {
      // For updates, only send changed fields
      const changedData: Partial<CreateStudentBenefactorConfigRequest> = {};

      // Check each field and only include if changed
      if (dirtyFields.coverage_type) {
        changedData.coverage_type = formData.coverage_type;
      }

      if (dirtyFields.coverage_percentage) {
        changedData.coverage_percentage =
          formData.coverage_type === CoverageType.PERCENTAGE
            ? formData.coverage_percentage ?? undefined
            : formData.coverage_type === CoverageType.FULL
              ? 100
              : undefined;
      }

      if (dirtyFields.fixed_amount) {
        changedData.fixed_amount =
          formData.coverage_type === CoverageType.FIXED_AMOUNT
            ? formData.fixed_amount ?? undefined
            : undefined;
      }

      if (dirtyFields.max_amount) {
        changedData.max_amount = formData.max_amount ?? undefined;
      }

      if (dirtyFields.priority) {
        changedData.priority = formData.priority;
      }

      if (dirtyFields.valid_from) {
        changedData.valid_from = formData.valid_from
          ? formData.valid_from.toISOString()
          : undefined;
      }

      if (dirtyFields.valid_until) {
        changedData.valid_until = formData.valid_until
          ? formData.valid_until.toISOString()
          : undefined;
      }

      if (dirtyFields.is_active) {
        changedData.is_active = formData.is_active;
      }

      // If coverage_type changed, include related fields
      if (dirtyFields.coverage_type) {
        if (
          formData.coverage_type === CoverageType.PERCENTAGE ||
          formData.coverage_type === CoverageType.FULL
        ) {
          changedData.coverage_percentage =
            formData.coverage_type === CoverageType.FULL
              ? 100
              : formData.coverage_percentage ?? undefined;
        }
        if (formData.coverage_type === CoverageType.FIXED_AMOUNT) {
          changedData.fixed_amount = formData.fixed_amount ?? undefined;
        }
      }

      // Only update if there are changes
      if (Object.keys(changedData).length > 0) {
        updateConfig.mutate(
          { configId: editConfig.id, data: changedData, studentId },
          { onSuccess: () => onClose?.() }
        );
      } else {
        onClose?.();
      }
    } else {
      // For create, send all fields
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
        valid_from: formData.valid_from
          ? formData.valid_from.toISOString()
          : '',
        valid_until: formData.valid_until
          ? formData.valid_until.toISOString()
          : undefined,
        is_active: formData.is_active,
      };

      addConfig.mutate({ studentId, data }, { onSuccess: () => onClose?.() });
    }
  };

  const isLoading = addConfig.isPending || updateConfig.isPending;

  // Watch form values for conditional rendering
  const coverageType = watch('coverage_type');
  const validFrom = watch('valid_from');
  const priority = watch('priority');

  // Check if the selected priority conflicts with existing configs
  const priorityConflict = existingConfigs.find(
    (config) => config.priority === priority && config.id !== editConfig?.id
  );

  // Get list of configs that will be shifted if saving with conflicting priority
  const configsToShift = priorityConflict
    ? existingConfigs
        .filter(
          (config) =>
            config.priority >= priority && config.id !== editConfig?.id
        )
        .sort((a, b) => a.priority - b.priority)
    : [];

  // Button is disabled if: loading, submitting, not valid, or (editing and no changes)
  const isButtonDisabled =
    isLoading || isSubmitting || !isValid || (isEdit && !isDirty);

  return (
    <div className="m-auto w-full max-w-xl">
      <Title as="h3" className="mb-6 text-lg">
        {editConfig
          ? t('benefactorCoverage.editConfig')
          : t('benefactorCoverage.addConfig')}
      </Title>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-5 text-gray-700">
          {/* Benefactor Selection */}
          <Controller
            control={control}
            name="benefactor_id"
            render={({ field: { onChange, value, onBlur } }) => (
              <Select
                name="benefactor_id"
                label={t('benefactorCoverage.benefactor') + ' *'}
                placeholder={t('benefactorCoverage.selectBenefactor')}
                options={benefactorOptions}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                returnType="string"
                isDisabled={isEdit}
                errorMessage={errors?.benefactor_id?.message as string}
              />
            )}
          />

          {/* Coverage Type */}
          <Controller
            control={control}
            name="coverage_type"
            render={({ field: { onChange, value, onBlur } }) => (
              <Select
                name="coverage_type"
                label={t('benefactorCoverage.coverageType') + ' *'}
                options={coverageTypeOptions}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                returnType="string"
                errorMessage={errors?.coverage_type?.message as string}
              />
            )}
          />

          {/* Coverage Percentage (for PERCENTAGE type) */}
          {coverageType === CoverageType.PERCENTAGE && (
            <Controller
              control={control}
              name="coverage_percentage"
              render={({ field: { onChange, value } }) => (
                <Input
                  color="primary"
                  type="number"
                  label={t('benefactorCoverage.coveragePercentage') + ' *'}
                  value={value?.toString() ?? ''}
                  onChange={(e) => {
                    const inputValue = e.target.value;
                    const numValue = parseFloat(inputValue);
                    onChange(
                      inputValue === '' || isNaN(numValue) ? null : numValue
                    );
                  }}
                  onFocus={(e) => e.target.select()}
                  min={1}
                  max={100}
                  step={1}
                  suffix={<span className="text-gray-500">%</span>}
                  error={errors?.coverage_percentage?.message as string}
                />
              )}
            />
          )}

          {/* Fixed Amount (for FIXED_AMOUNT type) */}
          {coverageType === CoverageType.FIXED_AMOUNT && (
            <Controller
              control={control}
              name="fixed_amount"
              render={({ field: { onChange, value } }) => (
                <MoneyInput
                  label={t('benefactorCoverage.fixedAmount')}
                  isRequired
                  value={value ?? 0}
                  onValueChange={(val) => onChange(val ?? null)}
                  minValue={0}
                  errorMessage={errors?.fixed_amount?.message as string}
                />
              )}
            />
          )}

          {/* Max Amount (optional cap) */}
          <Controller
            control={control}
            name="max_amount"
            render={({ field: { onChange, value } }) => (
              <MoneyInput
                label={t('benefactorCoverage.maxAmount')}
                value={value ?? 0}
                onValueChange={(val) => onChange(val ?? null)}
                minValue={0}
                description={t('benefactorCoverage.maxAmountDescription')}
              />
            )}
          />

          {/* Priority */}
          <div>
            <Controller
              control={control}
              name="priority"
              render={({ field: { onChange, value } }) => (
                <Input
                  color="primary"
                  type="number"
                  label={t('benefactorCoverage.priority') + ' *'}
                  value={value?.toString() ?? '1'}
                  onChange={(e) => {
                    const numValue = parseInt(e.target.value, 10);
                    onChange(isNaN(numValue) || numValue < 1 ? 1 : numValue);
                  }}
                  onFocus={(e) => e.target.select()}
                  min={1}
                  step={1}
                  error={errors?.priority?.message as string}
                />
              )}
            />
            <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
              <PiInfo className="h-3 w-3" />
              {t('benefactorCoverage.priorityDescription')}
            </p>

            {/* Priority Conflict Warning */}
            {priorityConflict && (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
                <div className="flex items-start gap-2">
                  <PiWarning className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
                  <div className="text-sm">
                    <p className="font-medium text-amber-800">
                      {t('benefactorCoverage.priorityConflict.title')}
                    </p>
                    <p className="mt-1 text-amber-700">
                      {t('benefactorCoverage.priorityConflict.description', {
                        benefactor: getBenefactorName(
                          priorityConflict.benefactor_id
                        ),
                        priority: priority,
                      })}
                    </p>
                    {configsToShift.length > 0 && (
                      <div className="mt-2">
                        <p className="text-amber-700">
                          {t('benefactorCoverage.priorityConflict.willShift')}
                        </p>
                        <ul className="mt-1 list-inside list-disc text-amber-600">
                          {configsToShift.map((config) => (
                            <li key={config.id}>
                              {getBenefactorName(config.benefactor_id)}:{' '}
                              {config.priority} → {config.priority + 1}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Valid From / Until */}
          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={control}
              name="valid_from"
              render={({ field: { onChange, value, onBlur } }) => (
                <DatePicker
                  label={t('benefactorCoverage.validFrom') + ' *'}
                  selected={value}
                  onChange={(date) => onChange(date as Date | null)}
                  onBlur={onBlur}
                  dateFormat="dd.MM.yyyy"
                  minDate={isEdit ? undefined : new Date()}
                  error={errors?.valid_from?.message as string}
                />
              )}
            />
            <Controller
              control={control}
              name="valid_until"
              render={({ field: { onChange, value, onBlur } }) => (
                <DatePicker
                  label={t('benefactorCoverage.validUntil')}
                  selected={value}
                  onChange={(date) => onChange(date as Date | null)}
                  onBlur={onBlur}
                  dateFormat="dd.MM.yyyy"
                  minDate={validFrom || new Date()}
                  isClearable
                  error={errors?.valid_until?.message as string}
                />
              )}
            />
          </div>

          {/* Active Toggle */}
          <Controller
            control={control}
            name="is_active"
            render={({ field: { onChange, value } }) => (
              <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    {t('benefactorCoverage.isActive')}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t('benefactorCoverage.isActiveDescription')}
                  </p>
                </div>
                <SwitchComponent
                  color="primary"
                  isSelected={Boolean(value)}
                  onValueChange={(checked) => onChange(checked)}
                />
              </div>
            )}
          />
        </div>

        {/* Footer Buttons */}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            {tForms('buttons.cancel')}
          </Button>
          <Button
            type="submit"
            color="primary"
            isLoading={isLoading}
            disabled={isButtonDisabled}
          >
            {isLoading
              ? t('benefactorCoverage.saving')
              : editConfig
                ? t('benefactorCoverage.save')
                : t('benefactorCoverage.addConfig')}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default BenefactorConfigForm;
