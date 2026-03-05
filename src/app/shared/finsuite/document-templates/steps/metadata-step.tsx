'use client';

import React, { useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { CreateDocumentTemplateData } from '@/types/document-templates';
import { DocumentTemplateDependencies } from '@/types/document-templates';
import QuantityInput from '@/components/ui/quantity-input';
import SelectDropdown from '@/components/ui/select-dropdown';
import MultiSelect from '@/components/ui/multi-select';
import { Textarea } from '@/components/ui/textarea';
import SwitchComponent from '@/components/ui/switch-component';
import DateRangePicker from '@/components/ui/date-range-picker';
import { addWeeks, addMonths, addYears, differenceInDays } from 'date-fns';
import { useCommonTranslation } from '@/hooks/use-translation';

interface RetentionPeriodSelectorProps {
  value?: number;
  onChange: (value: number) => void;
  error?: string;
  isDisabled?: boolean;
}

const RetentionPeriodSelector: React.FC<RetentionPeriodSelectorProps> = ({
  value,
  onChange,
  error,
  isDisabled = false,
}) => {
  const { t } = useCommonTranslation();
  const [mode, setMode] = useState<'preset' | 'custom' | 'date'>('preset');
  const [customValue, setCustomValue] = useState<number>(1);
  const [customUnit, setCustomUnit] = useState<
    'days' | 'weeks' | 'months' | 'years'
  >('months');
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date } | null>(
    null
  );

  // Preset options in days
  const presetOptions = [
    {
      value: 30,
      name: t('table.documentTemplates.form.metadata.retentionPresets.30days'),
      label: t('table.documentTemplates.form.metadata.retentionPresets.30days'),
    },
    {
      value: 90,
      name: t('table.documentTemplates.form.metadata.retentionPresets.90days'),
      label: t('table.documentTemplates.form.metadata.retentionPresets.90days'),
    },
    {
      value: 180,
      name: t('table.documentTemplates.form.metadata.retentionPresets.180days'),
      label: t(
        'table.documentTemplates.form.metadata.retentionPresets.180days'
      ),
    },
    {
      value: 365,
      name: t('table.documentTemplates.form.metadata.retentionPresets.1year'),
      label: t('table.documentTemplates.form.metadata.retentionPresets.1year'),
    },
    {
      value: 1095,
      name: t('table.documentTemplates.form.metadata.retentionPresets.3years'),
      label: t('table.documentTemplates.form.metadata.retentionPresets.3years'),
    },
    {
      value: 1825,
      name: t('table.documentTemplates.form.metadata.retentionPresets.5years'),
      label: t('table.documentTemplates.form.metadata.retentionPresets.5years'),
    },
    {
      value: 2555,
      name: t('table.documentTemplates.form.metadata.retentionPresets.7years'),
      label: t('table.documentTemplates.form.metadata.retentionPresets.7years'),
    },
    {
      value: 3650,
      name: t('table.documentTemplates.form.metadata.retentionPresets.10years'),
      label: t(
        'table.documentTemplates.form.metadata.retentionPresets.10years'
      ),
    },
  ];

  const unitOptions = [
    {
      value: 'days',
      name: t('table.documentTemplates.form.metadata.retentionUnits.days'),
      label: t('table.documentTemplates.form.metadata.retentionUnits.days'),
    },
    {
      value: 'weeks',
      name: t('table.documentTemplates.form.metadata.retentionUnits.weeks'),
      label: t('table.documentTemplates.form.metadata.retentionUnits.weeks'),
    },
    {
      value: 'months',
      name: t('table.documentTemplates.form.metadata.retentionUnits.months'),
      label: t('table.documentTemplates.form.metadata.retentionUnits.months'),
    },
    {
      value: 'years',
      name: t('table.documentTemplates.form.metadata.retentionUnits.years'),
      label: t('table.documentTemplates.form.metadata.retentionUnits.years'),
    },
  ];

  const modeOptions = [
    {
      value: 'preset',
      name: t('table.documentTemplates.form.metadata.retentionModes.preset'),
      label: t('table.documentTemplates.form.metadata.retentionModes.preset'),
    },
    {
      value: 'custom',
      name: t('table.documentTemplates.form.metadata.retentionModes.custom'),
      label: t('table.documentTemplates.form.metadata.retentionModes.custom'),
    },
    {
      value: 'date',
      name: t('table.documentTemplates.form.metadata.retentionModes.dateRange'),
      label: t(
        'table.documentTemplates.form.metadata.retentionModes.dateRange'
      ),
    },
  ];

  // Calculate days from custom duration
  const calculateDaysFromCustom = (value: number, unit: string): number => {
    const today = new Date();
    switch (unit) {
      case 'days':
        return value;
      case 'weeks':
        return differenceInDays(addWeeks(today, value), today);
      case 'months':
        return differenceInDays(addMonths(today, value), today);
      case 'years':
        return differenceInDays(addYears(today, value), today);
      default:
        return value;
    }
  };

  // Calculate days from date range
  const calculateDaysFromDateRange = (range: {
    start: Date;
    end: Date;
  }): number => {
    return Math.max(0, differenceInDays(range.end, range.start));
  };

  // Handle mode change
  const handleModeChange = (
    value: string | number | string[] | number[] | null
  ) => {
    const newMode = value as string;
    setMode(newMode as 'preset' | 'custom' | 'date');

    if (newMode === 'preset' && !value) {
      onChange(3650); // Default to 10 years
    } else if (newMode === 'custom') {
      const days = calculateDaysFromCustom(customValue, customUnit);
      onChange(days);
    } else if (newMode === 'date' && dateRange) {
      const days = calculateDaysFromDateRange(dateRange);
      onChange(days);
    }
  };

  // Handle preset selection
  const handlePresetChange = (
    value: string | number | string[] | number[] | null
  ) => {
    const presetValue = value as string;
    const numValue = parseInt(presetValue, 10);
    onChange(numValue);
  };

  // Handle custom duration change
  const handleCustomValueChange = (newValue: number) => {
    setCustomValue(newValue);
    const days = calculateDaysFromCustom(newValue, customUnit);
    onChange(days);
  };

  // Handle custom unit change
  const handleCustomUnitChange = (
    value: string | number | string[] | number[] | null
  ) => {
    const newUnit = value as string;
    setCustomUnit(newUnit as 'days' | 'weeks' | 'months' | 'years');
    const days = calculateDaysFromCustom(customValue, newUnit);
    onChange(days);
  };

  // Handle date range selection
  const handleDateRangeChange = (range: any) => {
    if (range?.start && range?.end) {
      const startDate = new Date(range.start.toDate());
      const endDate = new Date(range.end.toDate());
      const dateRangeObj = { start: startDate, end: endDate };
      setDateRange(dateRangeObj);
      const days = calculateDaysFromDateRange(dateRangeObj);
      onChange(days);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <SelectDropdown
          name="retention_mode"
          options={modeOptions}
          value={mode}
          onChange={handleModeChange}
          label={t(
            'table.documentTemplates.form.metadata.retentionPeriodLabel'
          )}
          placeholder={t(
            'table.documentTemplates.form.metadata.retentionModePlaceholder'
          )}
          returnType="string"
          className="w-full"
          isDisabled={isDisabled}
        />
      </div>

      {mode === 'preset' && (
        <div className="pt-2">
          <SelectDropdown
            name="preset_duration"
            options={presetOptions}
            value={value?.toString()}
            onChange={handlePresetChange}
            label={t(
              'table.documentTemplates.form.metadata.selectDurationLabel'
            )}
            placeholder={t(
              'table.documentTemplates.form.metadata.selectDurationPlaceholder'
            )}
            returnType="string"
            className="w-full"
            isDisabled={isDisabled}
          />
        </div>
      )}

      {mode === 'custom' && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <QuantityInput
              label={t('table.documentTemplates.form.metadata.durationLabel')}
              min={1}
              defaultValue={customValue}
              onChange={handleCustomValueChange}
              name="custom_duration"
              isDisabled={isDisabled}
            />
          </div>
          <div>
            <SelectDropdown
              name="duration_unit"
              options={unitOptions}
              value={customUnit}
              onChange={handleCustomUnitChange}
              label={t('table.documentTemplates.form.metadata.unitLabel')}
              placeholder={t(
                'table.documentTemplates.form.metadata.selectUnitPlaceholder'
              )}
              returnType="string"
              className="w-full"
              isDisabled={isDisabled}
            />
          </div>
        </div>
      )}

      {mode === 'date' && (
        <div>
          <DateRangePicker
            onChange={handleDateRangeChange}
            label={t('table.documentTemplates.form.metadata.dateRangeLabel')}
            errorMessage={error}
            className="w-full"
            aria-label="date-range-picker"
            variant="bordered"
            visibleMonths={2}
            showMonthAndYearPickers
            isDisabled={isDisabled}
          />
        </div>
      )}

      {value && (
        <div className="rounded-md border border-l-4 border-primary bg-gray-50 p-3">
          <p className="text-sm text-gray-600">
            <span className="font-medium">
              {t(
                'table.documentTemplates.form.metadata.retentionPeriodDisplayLabel'
              )}
              :
            </span>{' '}
            {value}{' '}
            {t('table.documentTemplates.form.metadata.retentionPeriodUnit')}
            {value >= 365 && (
              <span className="ml-2 text-gray-500">
                (~{Math.round(value / 365)}{' '}
                {t(
                  value >= 730
                    ? 'table.documentTemplates.form.metadata.retentionPeriodYearsPlural'
                    : 'table.documentTemplates.form.metadata.retentionPeriodYears'
                )}
                )
              </span>
            )}
            {mode === 'date' && dateRange && (
              <span className="ml-2 text-gray-500">
                (from {dateRange.start.toLocaleDateString()} to{' '}
                {dateRange.end.toLocaleDateString()})
              </span>
            )}
          </p>
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
};

interface MetadataStepProps {
  dependencies: DocumentTemplateDependencies;
  className?: string;
  isSubmitting?: boolean;
  isLoading?: boolean;
}

const MetadataStep: React.FC<MetadataStepProps> = ({
  dependencies,
  className,
  isSubmitting = false,
  isLoading = false,
}) => {
  const { t } = useCommonTranslation();
  const {
    control,
    register,
    formState: { errors },
    watch,
    setValue,
  } = useFormContext<CreateDocumentTemplateData>();

  const watchIsRequired = watch('is_required');
  const watchAutoGenerate = watch('auto_generate');
  const watchRequiresSignature = watch('requires_signature');

  // Format options for dropdowns
  const branchOptions = dependencies.branches.map((branch) => ({
    value: branch.id,
    name: branch.name,
    label: branch.name,
  }));

  const classOptions = dependencies.classes.map((classItem) => ({
    value: classItem.id,
    name: classItem.name,
    label: classItem.name,
    category: classItem.category,
  }));

  const priorityOptions = [
    {
      value: 'HIGH',
      name: t('table.documentTemplates.form.metadata.priorities.HIGH'),
      label: t('table.documentTemplates.form.metadata.priorities.HIGH'),
    },
    {
      value: 'MEDIUM',
      name: t('table.documentTemplates.form.metadata.priorities.MEDIUM'),
      label: t('table.documentTemplates.form.metadata.priorities.MEDIUM'),
    },
    {
      value: 'LOW',
      name: t('table.documentTemplates.form.metadata.priorities.LOW'),
      label: t('table.documentTemplates.form.metadata.priorities.LOW'),
    },
  ];

  return (
    <div className={cn('space-y-5', className)}>
      {/* Priority, Branch, and Applicable Classes - Grid Row */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Priority */}
        <div>
          <Controller
            name="priority"
            control={control}
            render={({ field }) => (
              <SelectDropdown
                name="priority"
                options={priorityOptions}
                value={field.value}
                onChange={field.onChange}
                label={t('table.documentTemplates.form.metadata.priorityLabel')}
                placeholder={t(
                  'table.documentTemplates.form.metadata.priorityPlaceholder'
                )}
                errorMessage={errors.priority?.message}
                returnType="string"
                isDisabled={isSubmitting}
              />
            )}
          />
        </div>

        {/* Branch */}
        <div>
          <Controller
            name="branch_ids"
            control={control}
            render={({ field }) => (
              <MultiSelect
                options={branchOptions}
                value={field.value || []}
                onChange={(val) => field.onChange(val)}
                onBlur={field.onBlur}
                label={t('table.documentTemplates.form.metadata.branchesLabel')}
                placeholder={t(
                  'table.documentTemplates.form.metadata.branchesPlaceholder'
                )}
                error={errors.branch_ids?.message}
                multiple
                searchable
                withCheckbox
                withChips
                clearable
                disabled={isSubmitting}
                isLoading={isLoading}
              />
            )}
          />
        </div>

        {/* Applicable Classes */}
        <div className="md:col-span-2 lg:col-span-1">
          <Controller
            name="applicable_classes"
            control={control}
            render={({ field }) => (
              <MultiSelect
                options={classOptions}
                value={field.value || []}
                onChange={(val) => field.onChange(val)}
                onBlur={field.onBlur}
                label={t('table.documentTemplates.form.metadata.classesLabel')}
                placeholder={t(
                  'table.documentTemplates.form.metadata.classesPlaceholder'
                )}
                error={errors.applicable_classes?.message}
                multiple
                searchable
                withCheckbox
                withChips
                withSection
                clearable
                disabled={isSubmitting}
                isLoading={isLoading}
              />
            )}
          />
        </div>
      </div>

      {/* Legal Basis */}
      <div>
        <Textarea
          label={t('table.documentTemplates.form.metadata.legalBasisLabel')}
          placeholder={t(
            'table.documentTemplates.form.metadata.legalBasisPlaceholder'
          )}
          rows={3}
          error={errors.legal_basis?.message}
          className="w-full"
          disabled={isSubmitting}
          {...register('legal_basis')}
        />
      </div>

      {/* Retention Period */}
      <div className="pt-1">
        <Controller
          name="retention_period_days"
          control={control}
          render={({ field }) => (
            <RetentionPeriodSelector
              value={field.value}
              onChange={field.onChange}
              error={errors.retention_period_days?.message}
              isDisabled={isSubmitting}
            />
          )}
        />
      </div>

      {/* Template Variables */}
      <div>
        <TemplateVariablesEditor
          value={watch('template_variables')}
          onChange={(value) => setValue('template_variables', value)}
          error={errors.template_variables?.message as string | undefined}
          isDisabled={isSubmitting}
        />
      </div>

      {/* Toggle Switches */}
      <div className="space-y-4">
        <h4 className="text-base font-medium">
          {t('table.documentTemplates.form.metadata.templateSettingsTitle')}
        </h4>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Is Required Switch */}
          <div className="space-y-2">
            <Controller
              name="is_required"
              control={control}
              render={({ field }) => (
                <SwitchComponent
                  isSelected={field.value || false}
                  onValueChange={field.onChange}
                  isDisabled={isSubmitting}
                >
                  {t('table.documentTemplates.form.metadata.requiredLabel')}
                </SwitchComponent>
              )}
            />
            <p className="text-xs text-gray-500">
              {t('table.documentTemplates.form.metadata.requiredHelp')}
            </p>
            {errors.is_required && (
              <p className="text-sm text-red-500">
                {errors.is_required.message}
              </p>
            )}
          </div>

          {/* Auto Generate Switch */}
          <div className="space-y-2">
            <Controller
              name="auto_generate"
              control={control}
              render={({ field }) => (
                <SwitchComponent
                  isSelected={field.value || false}
                  onValueChange={field.onChange}
                  isDisabled={isSubmitting}
                >
                  {t('table.documentTemplates.form.metadata.autoGenerateLabel')}
                </SwitchComponent>
              )}
            />
            <p className="text-xs text-gray-500">
              {t('table.documentTemplates.form.metadata.autoGenerateHelp')}
            </p>
            {errors.auto_generate && (
              <p className="text-sm text-red-500">
                {errors.auto_generate.message}
              </p>
            )}
          </div>

          {/* Requires Signature Switch */}
          <div className="space-y-2">
            <Controller
              name="requires_signature"
              control={control}
              render={({ field }) => (
                <SwitchComponent
                  isSelected={field.value || false}
                  onValueChange={field.onChange}
                  isDisabled={isSubmitting}
                >
                  {t('table.documentTemplates.form.requiresSignatureLabel')}
                </SwitchComponent>
              )}
            />
            <p className="text-xs text-gray-500">
              {t('table.documentTemplates.form.metadata.requiresSignatureHelp')}
            </p>
            {errors.requires_signature && (
              <p className="text-sm text-red-500">
                {errors.requires_signature.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Status Information */}
      <div className="rounded-lg border border-l-4 border-primary bg-primary-lighter/10 p-4">
        <h4 className="mb-2 text-sm font-medium text-gray-900">
          {t('table.documentTemplates.form.metadata.configurationSummaryTitle')}
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">
              {t('table.documentTemplates.form.metadata.requiredStatusLabel')}:
            </span>{' '}
            <span className="font-medium">
              {watchIsRequired
                ? t('table.documentTemplates.form.metadata.yesLabel')
                : t('table.documentTemplates.form.metadata.noLabel')}
            </span>
          </div>
          <div>
            <span className="text-gray-600">
              {t(
                'table.documentTemplates.form.metadata.autoGenerateStatusLabel'
              )}
              :
            </span>{' '}
            <span className="font-medium">
              {watchAutoGenerate
                ? t('table.documentTemplates.form.metadata.yesLabel')
                : t('table.documentTemplates.form.metadata.noLabel')}
            </span>
          </div>
          <div>
            <span className="text-gray-600">
              {t(
                'table.documentTemplates.form.metadata.requiresSignatureStatusLabel'
              )}
              :
            </span>{' '}
            <span className="font-medium">
              {watchRequiresSignature
                ? t('table.documentTemplates.form.metadata.yesLabel')
                : t('table.documentTemplates.form.metadata.noLabel')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MetadataStep;

// Separate component for Template Variables Editor to avoid hooks in render function
const TemplateVariablesEditor: React.FC<{
  value: any;
  onChange: (value: any) => void;
  error?: string;
  isDisabled?: boolean;
}> = ({ value, onChange, error, isDisabled }) => {
  const { t } = useCommonTranslation();

  const [jsonString, setJsonString] = useState(() => {
    try {
      return typeof value === 'object'
        ? JSON.stringify(value || {}, null, 2)
        : value || '{}';
    } catch {
      return '{}';
    }
  });
  const [jsonError, setJsonError] = useState<string>('');

  const handleJsonChange = (newValue: string) => {
    setJsonString(newValue);
    try {
      const parsed = JSON.parse(newValue || '{}');
      setJsonError('');
      onChange(parsed);
    } catch (parseError) {
      setJsonError('Invalid JSON format');
      // Don't update the field value if JSON is invalid
    }
  };

  return (
    <div>
      <Textarea
        label={t(
          'table.documentTemplates.form.metadata.templateVariablesLabel'
        )}
        placeholder={`{
  "studentName": "John Doe",
  "courseType": "Driving License",
  "date": "2024-01-15"
}`}
        rows={6}
        error={jsonError || error}
        className="w-full font-mono text-sm"
        disabled={isDisabled}
        value={jsonString}
        onChange={(e) => handleJsonChange(e.target.value)}
      />
      <p className="mt-1 text-xs text-gray-500">
        {t('table.documentTemplates.form.metadata.templateVariablesHelp')}
      </p>
    </div>
  );
};
