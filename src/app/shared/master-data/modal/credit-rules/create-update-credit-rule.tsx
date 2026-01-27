'use client';

import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Text, Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import {
  CreditRuleInput,
  createCreditRuleSchema,
  CREDIT_TYPES,
  TRAINING_TYPES,
} from '@/utils/validators/credit-rule-schema';
import useCreditRuleStore from 'store/fs-manager/master-data/credit-rule-store';
import { useMutation } from '@tanstack/react-query';
import { TCreditRule } from '@/data/api/helper/fahrschule/credit-rule';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import creditRuleApi from '@/data/api/fs-manager/stammdaten/credit-rule-api';
import compareObjects from '@/utils/compare-objects';
import SwitchComponent from '@/components/ui/switch-component';
import Select from '@/components/ui/select-dropdown';
import MultiSelect from '@/components/ui/multi-select';
import QuantityInput from '@/components/ui/quantity-input';
import { useSafeBack } from '@/hooks/use-safe-back';
import { useTranslations } from 'next-intl';

interface CreateUpdateCreditRuleModalViewProps {
  creditRule?: TCreditRule;
  classes: TClass[];
  onClose?: VoidFunction;
}

export default function CreateUpdateCreditRuleModalView(
  props: CreateUpdateCreditRuleModalViewProps
) {
  const [reset] = useState({});
  const store = useCreditRuleStore();
  const router = useRouter();
  const safeBack = useSafeBack();
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');

  const defaultValues: CreditRuleInput = {
    source_class_id: props.creditRule?.source_class_id ?? '',
    target_class_id: props.creditRule?.target_class_id ?? '',
    training_type: props.creditRule?.training_type ?? 'THEORY',
    credit_type: props.creditRule?.credit_type ?? 'REDUCE_HOURS',
    credit_value: props.creditRule?.credit_value ?? null,
    min_months_held: props.creditRule?.min_months_held ?? null,
    is_active:
      props.creditRule?.is_active === undefined
        ? true
        : props.creditRule?.is_active,
  };

  // Mutations for create and update
  const createMutation = useMutation({ mutationFn: creditRuleApi.create });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TCreditRule> }) =>
      creditRuleApi.update(id, data),
  });

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const onSubmit: SubmitHandler<CreditRuleInput> = async (data) => {
    // Clean up data - remove credit_value for WAIVE type
    const payload = {
      ...data,
      credit_value: data.credit_type === 'WAIVE' ? null : data.credit_value,
    };

    if (!props.creditRule) {
      // Create new rule
      try {
        const res = await createMutation.mutateAsync(payload);
        store.addCreditRule(res.data.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.masterData.creditRules.index);
        toast.success(
          <Text as="b" className="font-semibold">
            {t('creditRules.create.success')}
          </Text>
        );
      } catch (error: any) {
        // Prioritize backend error message
        const errorMessage =
          error?.response?.data?.message || t('creditRules.create.error');
        toast.error(
          <Text as="b" className="font-semibold">
            {errorMessage}
          </Text>
        );
      }
    } else {
      // Update existing rule
      try {
        const compare = compareObjects(defaultValues, payload);
        const res = await updateMutation.mutateAsync({
          id: props.creditRule.id,
          data: compare,
        });
        store.updateCreditRule(res.data.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.masterData.creditRules.index);
        toast.success(
          <Text as="b" className="font-semibold">
            {t('creditRules.update.success')}
          </Text>
        );
      } catch (error: any) {
        // Prioritize backend error message
        const errorMessage =
          error?.response?.data?.message || t('creditRules.update.error');
        toast.error(
          <Text as="b" className="font-semibold">
            {errorMessage}
          </Text>
        );
      }
    }
  };

  // Class options for dropdowns with categories (only active classes)
  const classOptions = useMemo(
    () =>
      props.classes
        .filter((c) => c.is_active)
        .map((c) => ({
          value: c.id,
          name: c.name,
          label: c.name,
          category: c.category || tCommon('uncategorized'),
        })),
    [props.classes, tCommon]
  );

  // Credit type to translation key mapping
  const creditTypeKeyMap: Record<string, string> = {
    REDUCE_HOURS: 'reduceHours',
    REDUCE_PERCENT: 'reducePercent',
    WAIVE: 'waive',
  };

  // Training type to translation key mapping
  const trainingTypeKeyMap: Record<string, string> = {
    THEORY: 'theory',
    PRACTICAL: 'practical',
    SIMULATOR: 'simulator',
    SPECIAL_HIGHWAY: 'specialHighway',
    SPECIAL_RURAL: 'specialRural',
    SPECIAL_NIGHT: 'specialNight',
    BASIC_DRIVING_TASK: 'basicDrivingTask',
    PRACTICE_TYPE1: 'practiceType1',
    PRACTICE_TYPE2: 'practiceType2',
    MANUAL_TRANSMISSION: 'manualTransmission',
    MANUAL_COMPETENCY: 'manualCompetency',
    OBSERVATION: 'observation',
    PRACTICAL_EXERCISE: 'practicalExercise',
  };

  // Credit type options with localized labels
  const creditTypeOptions = useMemo(
    () =>
      CREDIT_TYPES.map((type) => ({
        value: type,
        name: t(`creditRules.creditTypes.${creditTypeKeyMap[type]}`),
        label: t(`creditRules.creditTypes.${creditTypeKeyMap[type]}`),
      })),
    [t]
  );

  // Training type options with localized labels
  const trainingTypeOptions = useMemo(
    () =>
      TRAINING_TYPES.map((type) => ({
        value: type,
        name: t(`creditRules.trainingTypes.${trainingTypeKeyMap[type]}`),
        label: t(`creditRules.trainingTypes.${trainingTypeKeyMap[type]}`),
      })),
    [t]
  );

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        {props.creditRule
          ? t('creditRules.editTitle')
          : t('creditRules.createTitle')}
      </Title>
      <Form<CreditRuleInput>
        validationSchema={createCreditRuleSchema(t)}
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        useFormProps={{ mode: 'all' }}
      >
        {({ control, watch, formState: { errors, isValid } }) => {
          const creditType = watch('credit_type');
          const watchedValues = watch();

          // Check if form has actual changes by comparing with default values
          const hasActualChanges =
            watchedValues.source_class_id !== defaultValues.source_class_id ||
            watchedValues.target_class_id !== defaultValues.target_class_id ||
            watchedValues.training_type !== defaultValues.training_type ||
            watchedValues.credit_type !== defaultValues.credit_type ||
            watchedValues.credit_value !== defaultValues.credit_value ||
            watchedValues.min_months_held !== defaultValues.min_months_held ||
            watchedValues.is_active !== defaultValues.is_active;

          const isFormEnabled = hasActualChanges && isValid;
          const showCreditValue =
            creditType === 'REDUCE_HOURS' || creditType === 'REDUCE_PERCENT';

          return (
            <>
              <div className="flex flex-col gap-5 text-gray-700">
                {/* Source Class */}
                <Controller
                  control={control}
                  name="source_class_id"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <MultiSelect
                      label={t('creditRules.fields.sourceClass') + ' *'}
                      placeholder={t(
                        'creditRules.fields.sourceClassPlaceholder'
                      )}
                      options={classOptions}
                      value={value ? [value] : []}
                      onChange={(values) => onChange(values[0] || '')}
                      onBlur={onBlur}
                      multiple={false}
                      withSection
                      searchable
                      disablePortal
                      error={errors?.source_class_id?.message as string}
                    />
                  )}
                />

                {/* Target Class */}
                <Controller
                  control={control}
                  name="target_class_id"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <MultiSelect
                      label={t('creditRules.fields.targetClass') + ' *'}
                      placeholder={t(
                        'creditRules.fields.targetClassPlaceholder'
                      )}
                      options={classOptions}
                      value={value ? [value] : []}
                      onChange={(values) => onChange(values[0] || '')}
                      onBlur={onBlur}
                      multiple={false}
                      withSection
                      searchable
                      disablePortal
                      error={errors?.target_class_id?.message as string}
                    />
                  )}
                />

                {/* Training Type */}
                <Controller
                  control={control}
                  name="training_type"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <Select
                      name="training_type"
                      label={t('creditRules.fields.trainingType') + ' *'}
                      placeholder={t(
                        'creditRules.fields.trainingTypePlaceholder'
                      )}
                      options={trainingTypeOptions}
                      selectedKeys={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      value={value}
                      returnType="string"
                      errorMessage={errors?.training_type?.message as string}
                    />
                  )}
                />

                {/* Credit Type */}
                <Controller
                  control={control}
                  name="credit_type"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <Select
                      name="credit_type"
                      label={t('creditRules.fields.creditType') + ' *'}
                      placeholder={t(
                        'creditRules.fields.creditTypePlaceholder'
                      )}
                      options={creditTypeOptions}
                      selectedKeys={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      value={value}
                      returnType="string"
                      errorMessage={errors?.credit_type?.message as string}
                    />
                  )}
                />

                {/* Credit Value - only shown for REDUCE_HOURS and REDUCE_PERCENT */}
                {showCreditValue && (
                  <Controller
                    control={control}
                    name="credit_value"
                    render={({ field: { onChange, value, onBlur } }) => (
                      <QuantityInput
                        name="credit_value"
                        label={
                          creditType === 'REDUCE_PERCENT'
                            ? t('creditRules.fields.creditValuePercent') + ' *'
                            : t('creditRules.fields.creditValueHours') + ' *'
                        }
                        defaultValue={value ?? 0}
                        onChange={(val) => onChange(val)}
                        onBlur={onBlur}
                        min={0}
                        minDecrement={0}
                        incrementBy={creditType === 'REDUCE_PERCENT' ? 5 : 1}
                        error={errors?.credit_value?.message}
                      />
                    )}
                  />
                )}

                {/* Min Months Held */}
                <Controller
                  control={control}
                  name="min_months_held"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <QuantityInput
                      name="min_months_held"
                      label={t('creditRules.fields.minMonthsHeld')}
                      defaultValue={value ?? 0}
                      onChange={(val) => onChange(val === 0 ? null : val)}
                      onBlur={onBlur}
                      min={0}
                      minDecrement={0}
                      incrementBy={1}
                      error={errors?.min_months_held?.message}
                    />
                  )}
                />

                {/* Is Active - Only show on update */}
                {props.creditRule && (
                  <Controller
                    name="is_active"
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <SwitchComponent
                        name="is_active"
                        isSelected={value}
                        onValueChange={onChange}
                        defaultSelected={value}
                      >
                        {t('creditRules.fields.isActive')}
                      </SwitchComponent>
                    )}
                  />
                )}
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <Button
                  className="w-auto"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => (props.onClose ? props.onClose() : safeBack())}
                >
                  {tCommon('actions.cancel')}
                </Button>
                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  disabled={!isFormEnabled || isSubmitting}
                  color="primary"
                  className={cn(`w-auto`)}
                >
                  {tCommon('actions.save')}
                </Button>
              </div>
            </>
          );
        }}
      </Form>
    </div>
  );
}
