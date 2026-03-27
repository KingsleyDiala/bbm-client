'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Text, Title } from '@/components/ui/text';
import { ActionIcon } from '@/components/ui/action-icon';
import { PhoneNumber } from '@/components/ui/phone-input';
import {
  PiXBold,
  PiCaretLeft,
  PiCaretRight,
  PiBuildings,
  PiMapPin,
  PiClock,
  PiCheckCircle,
} from 'react-icons/pi';
import {
  createAddBranchSchema,
  type addBranchInput,
} from '@/utils/validators/branch-schema';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import useCountriesStore from 'store/countries-store';
import { useMutation, useQuery } from '@tanstack/react-query';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import compareObjects from '@/utils/compare-objects';
import SwitchComponent from '@/components/ui/switch-component';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { externalAPI } from '@/utils/api';
import { QUERY_KEYS } from '@/config/query-config';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { generateTimes } from '@/utils/times';
import { getSelectOptions } from '@/utils/format-select-options';
import type { TBranchOpeningDay } from '@/data/api/helper/fahrschule/branch';
import { PiPlus, PiTrash } from 'react-icons/pi';

const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  { ssr: false, loading: () => <SelectLoader /> }
);

// ============================================================
// Constants
// ============================================================

enum WizardStep {
  BasicInfo = 0,
  Address = 1,
  OpeningHours = 2,
  Review = 3,
}

const STEPS = [
  { id: WizardStep.BasicInfo, key: 'basicInfo', icon: PiBuildings },
  { id: WizardStep.Address, key: 'address', icon: PiMapPin },
  { id: WizardStep.OpeningHours, key: 'openingHours', icon: PiClock },
  { id: WizardStep.Review, key: 'review', icon: PiCheckCircle },
] as const;

const DAY_KEYS = [0, 1, 2, 3, 4, 5, 6] as const;

const DEFAULT_OPENING_HOURS: TBranchOpeningDay[] = DAY_KEYS.map((day) => ({
  day,
  is_open: day < 5, // Mon-Fri open by default
  slots: [{ open: '09:00', close: '18:00' }],
  by_appointment: false,
}));

const slideVariants = {
  enter: (dir: 'forward' | 'backward') => ({ x: dir === 'forward' ? 80 : -80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: 'forward' | 'backward') => ({ x: dir === 'forward' ? -80 : 80, opacity: 0 }),
};

// ============================================================
// Component
// ============================================================

interface ICreateUpdateBranchForm {
  branch?: TBranch;
  onClose?: VoidFunction;
}

export default function CreateUpdateBranchForm({ branch, onClose }: ICreateUpdateBranchForm) {
  const store = useBranchStore();
  const countryStore = useCountriesStore();
  const router = useRouter();
  const t = useTranslations('forms');
  const { showError } = useFeedbackModal();
  const isEditing = !!branch;

  const [currentStep, setCurrentStep] = useState<WizardStep>(WizardStep.BasicInfo);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [hoursChanged, setHoursChanged] = useState(false);

  // ---- Countries ----

  const countriesQuery = useQuery({
    queryKey: [QUERY_KEYS.COUNTRIES],
    queryFn: () => externalAPI.getCountries(),
  });

  useEffect(() => {
    if (countriesQuery.data) countryStore.setCountries(countriesQuery.data as any);
  }, [countriesQuery.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const countryOptions = useMemo(() => {
    if (!countryStore.countries?.length) return [];
    return countryStore.countries
      .map((c: any) => ({
        value: c.translations?.deu?.common || c.name?.common,
        name: c.translations?.deu?.common || c.name?.common,
        description: c.translations?.deu?.official || c.name?.official,
        avatar: c.flags?.png,
      }))
      .filter((item: any) => item.name)
      .sort((a: any, b: any) => (a.name ?? '').localeCompare(b.name ?? ''));
  }, [countryStore.countries]);

  // ---- Schema + Form ----

  const schema = useMemo(() => createAddBranchSchema((key: string, params?: any) => t(key as any, params)), [t]);

  const {
    register,
    handleSubmit,
    control,
    watch,
    trigger,
    setValue,
    formState: { errors, isValid, isDirty },
  } = useForm<addBranchInput>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      name: branch?.name || '',
      phone: branch?.phone || '',
      email: branch?.email || '',
      owner_name: branch?.owner_name || '',
      address: branch?.address || '',
      postcode: branch?.postcode || '',
      city: branch?.city || '',
      country: branch?.country || 'Deutschland',
      latitude: branch?.latitude ?? null,
      longitude: branch?.longitude ?? null,
      is_main: branch?.is_main || false,
      opening_hours_weekday: branch?.opening_hours_weekday || '',
      opening_hours_saturday: branch?.opening_hours_saturday || '',
      opening_hours_sunday: branch?.opening_hours_sunday || '',
      opening_hours: (branch?.opening_hours as TBranchOpeningDay[] | null) || DEFAULT_OPENING_HOURS,
      is_active: branch?.is_active || false,
    },
  });

  const formValues = watch();

  // ---- Step validation ----

  const isStepComplete = useCallback(
    (step: WizardStep): boolean => {
      switch (step) {
        case WizardStep.BasicInfo:
          return !!formValues.name?.trim() && !errors.name && !errors.phone && !errors.email && !errors.owner_name;
        case WizardStep.Address:
          return !!(formValues.address?.trim() && formValues.postcode?.trim() && formValues.city?.trim() && formValues.country?.trim()) && !errors.address && !errors.postcode && !errors.city && !errors.country && !errors.latitude && !errors.longitude;
        case WizardStep.OpeningHours:
          return true;
        case WizardStep.Review:
          return true;
      }
    },
    [formValues, errors]
  );

  const validateCurrentStep = useCallback(async (): Promise<boolean> => {
    const stepFields: Record<WizardStep, (keyof addBranchInput)[]> = {
      [WizardStep.BasicInfo]: ['name', 'phone', 'email', 'owner_name'],
      [WizardStep.Address]: ['address', 'postcode', 'city', 'country'],
      [WizardStep.OpeningHours]: [],
      [WizardStep.Review]: [],
    };
    return trigger(stepFields[currentStep]);
  }, [currentStep, trigger]);

  const handleNext = useCallback(async () => {
    const valid = await validateCurrentStep();
    if (!valid) return;
    if (currentStep < WizardStep.Review) {
      setDirection('forward');
      setCurrentStep((prev) => (prev + 1) as WizardStep);
    }
  }, [currentStep, validateCurrentStep]);

  const handleBack = useCallback(() => {
    if (currentStep > WizardStep.BasicInfo) {
      setDirection('backward');
      setCurrentStep((prev) => (prev - 1) as WizardStep);
    }
  }, [currentStep]);

  const goToStep = useCallback(
    (step: WizardStep) => {
      if (step < currentStep) {
        setDirection('backward');
        setCurrentStep(step);
      }
    },
    [currentStep]
  );

  // ---- Mutations ----

  const createMutation = useMutation({ mutationFn: branchApi.create });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TBranch> }) => branchApi.update(id, data),
  });

  const onSubmit = () => {
    handleSubmit(async (data) => {
      try {
        if (!isEditing) {
          const res = await createMutation.mutateAsync(data);
          store.addBranch(res.data);
          onClose ? onClose() : router.push(routes.fsManager.masterData.branches.index);
          toast.success(t('branch.success.created'));
        } else {
          const update = compareObjects(branch, data);
          const res = await updateMutation.mutateAsync({ id: branch.id, data: update });
          store.updateBranch(res?.data);
          onClose ? onClose() : router.push(routes.fsManager.masterData.branches.index);
          toast.success(t('branch.success.updated'));
        }
      } catch {
        showError(t('branch.errors.updateFailed'), { title: t('error') });
      }
    })();
  };

  const handleClose = () => {
    onClose ? onClose() : router.push(routes.fsManager.masterData.branches.index);
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  // ============================================================
  // Render
  // ============================================================

  return (
    <div className="flex max-h-[85vh] flex-col">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <Title as="h3">{isEditing ? t('branch.title.edit') : t('branch.title.create')}</Title>
        <ActionIcon variant="outline" onClick={handleClose}>
          <PiXBold className="h-4 w-4" />
        </ActionIcon>
      </div>

      {/* Step Indicators */}
      <div className="relative mb-6">
        <div className="absolute left-0 top-5 h-0.5 w-full bg-gray-200">
          <div className="h-full bg-primary transition-all duration-500" style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }} />
        </div>
        <div className="relative flex justify-between">
          {STEPS.map((step) => {
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            const Icon = step.icon;
            return (
              <button key={step.id} type="button" onClick={() => isCompleted && goToStep(step.id)} disabled={!isCompleted && !isActive} className="flex flex-col items-center gap-1">
                <div className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all',
                  (isActive || isCompleted) && 'border-primary bg-primary text-gray-0',
                  !isActive && !isCompleted && 'border-gray-300 bg-gray-50 text-gray-400'
                )}>
                  {isCompleted ? <PiCheckCircle className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                </div>
                <span className={cn('text-xs font-medium', (isActive || isCompleted) ? 'text-primary' : 'text-gray-400')}>
                  {t(`branch.steps.${step.key}` as any)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <form onSubmit={(e) => e.preventDefault()} className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto pb-4">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="flex flex-col gap-4"
            >
              {/* ---- Step 1: Basic Info ---- */}
              {currentStep === WizardStep.BasicInfo && (
                <>
                  <Input color="primary" label={`${t('branch.labels.name')} *`} placeholder={t('branch.placeholders.name')} {...register('name')} error={errors?.name?.message} />
                  <Input color="primary" label={t('branch.labels.ownerName')} placeholder={t('branch.placeholders.ownerName')} {...register('owner_name')} error={errors?.owner_name?.message} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Controller
                      name="phone"
                      control={control}
                      render={({ field: { onChange, value } }) => (
                        <PhoneNumber
                          color="primary"
                          label={t('branch.labels.phone')}
                          placeholder={t('branch.placeholders.phone')}
                          country="de"
                          value={value || ''}
                          onChange={onChange}
                          enableSearch
                          error={errors?.phone?.message}
                        />
                      )}
                    />
                    <Input color="primary" type="email" label={t('branch.labels.email')} placeholder={t('branch.placeholders.email')} {...register('email')} error={errors?.email?.message} />
                  </div>
                  <div className="flex items-center gap-6 pt-2">
                    <Controller name="is_main" control={control} render={({ field: { value, onChange, onBlur } }) => (
                      <SwitchComponent name="is_main" value={value} onChange={onChange} onBlur={onBlur} defaultSelected={value}>
                        {t('branch.labels.isMain')}
                      </SwitchComponent>
                    )} />
                    <Controller name="is_active" control={control} render={({ field: { value, onChange, onBlur } }) => (
                      <SwitchComponent name="is_active" value={value} onChange={onChange} onBlur={onBlur} defaultSelected={value}>
                        {t('branch.labels.active')}
                      </SwitchComponent>
                    )} />
                  </div>
                </>
              )}

              {/* ---- Step 2: Address ---- */}
              {currentStep === WizardStep.Address && (
                <>
                  <Input color="primary" label={`${t('branch.labels.street')} *`} placeholder={t('branch.placeholders.address')} {...register('address')} error={errors?.address?.message} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input color="primary" label={`${t('branch.labels.postalCode')} *`} placeholder={t('branch.placeholders.postalCode')} {...register('postcode')} error={errors?.postcode?.message} />
                    <Input color="primary" label={`${t('branch.labels.city')} *`} placeholder={t('branch.placeholders.city')} {...register('city')} error={errors?.city?.message} />
                  </div>
                  <Controller
                    control={control}
                    name="country"
                    render={({ field: { onChange, value, onBlur } }) => (
                      <MultiSelect
                        searchable
                        color="primary"
                        options={countryOptions}
                        value={value ? [value] : []}
                        onChange={(vals: any) => onChange((vals[0] as string) || '')}
                        onBlur={onBlur}
                        label={`${t('branch.labels.country')} *`}
                        placeholder={t('branch.placeholders.country')}
                        error={errors?.country?.message as string}
                        disablePortal
                      />
                    )}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input color="primary" type="number" step="any" label={t('branch.labels.latitude')} placeholder={t('branch.placeholders.latitude')} {...register('latitude')} error={errors?.latitude?.message} />
                    <Input color="primary" type="number" step="any" label={t('branch.labels.longitude')} placeholder={t('branch.placeholders.longitude')} {...register('longitude')} error={errors?.longitude?.message} />
                  </div>
                </>
              )}

              {/* ---- Step 3: Opening Hours ---- */}
              {currentStep === WizardStep.OpeningHours && (
                <OpeningHoursStep
                  control={control}
                  watch={watch}
                  setValue={setValue}
                  t={t}
                  onChanged={() => setHoursChanged(true)}
                />
              )}

              {/* ---- Step 4: Review ---- */}
              {currentStep === WizardStep.Review && (
                <>
                  <ReviewSection title={t('branch.review.basicInfo')} onEdit={() => goToStep(WizardStep.BasicInfo)}>
                    <ReviewRow label={t('branch.labels.name')} value={formValues.name || '--'} />
                    <ReviewRow label={t('branch.labels.ownerName')} value={formValues.owner_name || t('branch.review.notSet')} muted={!formValues.owner_name} />
                    <ReviewRow label={t('branch.labels.phone')} value={formValues.phone || t('branch.review.notSet')} muted={!formValues.phone} />
                    <ReviewRow label={t('branch.labels.email')} value={formValues.email || t('branch.review.notSet')} muted={!formValues.email} />
                    <ReviewRow label={t('branch.labels.isMain')} value={formValues.is_main ? '✓' : '–'} />
                    <ReviewRow label={t('branch.labels.active')} value={formValues.is_active ? '✓' : '–'} />
                  </ReviewSection>

                  <ReviewSection title={t('branch.review.address')} onEdit={() => goToStep(WizardStep.Address)}>
                    <ReviewRow label={t('branch.labels.street')} value={formValues.address || '--'} />
                    <ReviewRow label={t('branch.labels.postalCode')} value={`${formValues.postcode || '--'}, ${formValues.city || '--'}`} />
                    <ReviewRow label={t('branch.labels.country')} value={formValues.country || '--'} />
                    {(formValues.latitude || formValues.longitude) && (
                      <ReviewRow label="Koordinaten" value={`${formValues.latitude ?? '--'}, ${formValues.longitude ?? '--'}`} />
                    )}
                  </ReviewSection>

                  <ReviewSection title={t('branch.review.openingHours')} onEdit={() => goToStep(WizardStep.OpeningHours)}>
                    {(formValues.opening_hours as TBranchOpeningDay[] | undefined)?.filter((d) => d.is_open).map((d) => (
                      <ReviewRow
                        key={d.day}
                        label={t(`branch.days.${d.day}` as any)}
                        value={d.by_appointment ? t('branch.openingHours.byAppointment') : d.slots.map((s) => `${s.open} – ${s.close}`).join(', ')}
                      />
                    ))}
                    {!(formValues.opening_hours as TBranchOpeningDay[] | undefined)?.some((d) => d.is_open) && (
                      <ReviewRow label="" value={t('branch.review.notSet')} muted />
                    )}
                  </ReviewSection>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Footer */}
        <div className="flex items-center justify-between border-t border-gray-200 pt-4 mt-4">
          <div>
            {currentStep === WizardStep.BasicInfo ? (
              <Button type="button" variant="outline" onClick={handleClose}>{t('branch.buttons.cancel')}</Button>
            ) : (
              <Button type="button" variant="outline" onClick={handleBack}>
                <PiCaretLeft className="me-1 h-4 w-4" />
                {t('branch.buttons.back')}
              </Button>
            )}
          </div>

          <Text className="text-sm text-gray-500">{currentStep + 1} / {STEPS.length}</Text>

          <div>
            {currentStep < WizardStep.Review ? (
              <Button type="button" color="primary" onClick={handleNext} disabled={!isStepComplete(currentStep)}>
                {t('branch.buttons.next')}
                <PiCaretRight className="ms-1 h-4 w-4" />
              </Button>
            ) : (
              <Button type="button" color="primary" onClick={onSubmit} isLoading={isPending} disabled={!isValid || (isEditing && !isDirty && !hoursChanged) || isPending}>
                {isEditing ? t('branch.buttons.save') : t('branch.buttons.create')}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

// ============================================================
// Review Sub-components
// ============================================================

function ReviewSection({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  const t = useTranslations('forms');
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <Text className="text-sm font-semibold text-gray-900">{title}</Text>
        <button type="button" onClick={onEdit} className="text-xs font-medium text-primary hover:underline">
          {t('branch.buttons.edit')}
        </button>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function ReviewRow({ label, value, muted = false }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className={cn('font-medium', muted ? 'text-gray-400' : 'text-gray-900')}>{value}</span>
    </div>
  );
}

// ============================================================
// Opening Hours Step
// ============================================================

const TIME_OPTIONS = getSelectOptions(
  generateTimes(30, '06:00', '24:00'),
  'value',
  'value'
);

function OpeningHoursStep({
  control,
  watch,
  setValue,
  t,
  onChanged,
}: {
  control: any;
  watch: any;
  setValue: any;
  t: any;
  onChanged: () => void;
}) {
  const openingHours: TBranchOpeningDay[] = watch('opening_hours') || DEFAULT_OPENING_HOURS;

  const updateDay = (dayIndex: number, updates: Partial<TBranchOpeningDay>) => {
    const updated = openingHours.map((d) => {
      if (d.day !== dayIndex) return d;
      const merged = { ...d, ...updates };
      if (updates.is_open === false) {
        merged.slots = [{ open: '09:00', close: '18:00' }];
        merged.by_appointment = false;
      }
      return merged;
    });
    setValue('opening_hours', updated, { shouldDirty: true, shouldValidate: true });
    onChanged();
  };

  const updateSlot = (dayIndex: number, slotIndex: number, field: 'open' | 'close', value: string) => {
    const updated = openingHours.map((d) => {
      if (d.day !== dayIndex) return d;
      const newSlots = [...d.slots];
      newSlots[slotIndex] = { ...newSlots[slotIndex], [field]: value };
      return { ...d, slots: newSlots };
    });
    setValue('opening_hours', updated, { shouldDirty: true, shouldValidate: true });
    onChanged();
  };

  const addSlot = (dayIndex: number) => {
    const updated = openingHours.map((d) => {
      if (d.day !== dayIndex) return d;
      return { ...d, slots: [...d.slots, { open: '14:00', close: '18:00' }] };
    });
    setValue('opening_hours', updated, { shouldDirty: true, shouldValidate: true });
    onChanged();
  };

  const removeSlot = (dayIndex: number, slotIndex: number) => {
    const updated = openingHours.map((d) => {
      if (d.day !== dayIndex) return d;
      return { ...d, slots: d.slots.filter((_, i) => i !== slotIndex) };
    });
    setValue('opening_hours', updated, { shouldDirty: true, shouldValidate: true });
    onChanged();
  };

  return (
    <div className="flex flex-col gap-3">
      <Text className="text-sm text-gray-500">{t('branch.openingHours.description')}</Text>
      {openingHours.map((day) => {
        const dayLabel = t(`branch.days.${day.day}` as any);
        return (
          <div
            key={day.day}
            className={cn(
              'rounded-lg border p-3 transition-colors',
              day.is_open ? 'border-gray-200 bg-gray-0' : 'border-gray-100 bg-gray-50'
            )}
          >
            {/* Day header: toggle + name + by appointment */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <SwitchComponent
                  name={`opening-${day.day}`}
                  value={day.is_open}
                  defaultSelected={day.is_open}
                  onChange={(val: boolean) => updateDay(day.day, { is_open: val, by_appointment: false })}
                />
                <Text className={cn('text-sm font-medium', day.is_open ? 'text-gray-900' : 'text-gray-400')}>
                  {dayLabel}
                </Text>
              </div>
              {day.is_open && (
                <CheckboxComponent
                  checked={day.by_appointment || false}
                  onChange={(val: boolean) => updateDay(day.day, { by_appointment: val })}
                  visibleLabel={t('branch.openingHours.byAppointment')}
                  size="sm"
                />
              )}
            </div>

            {/* Time slots */}
            {day.is_open && !day.by_appointment && (
              <div className="mt-3 flex flex-col gap-2">
                {day.slots.map((slot, slotIdx) => (
                  <div key={slotIdx} className="flex items-center gap-2">
                    <div className="flex flex-1 items-center gap-2">
                      <SelectDropdown
                        name={`day-${day.day}-slot-${slotIdx}-open`}
                        value={slot.open}
                        onChange={(val: string) => updateSlot(day.day, slotIdx, 'open', val)}
                        options={TIME_OPTIONS}
                        placeholder={t('branch.openingHours.from')}
                        returnType="string"
                        className="flex-1"
                      />
                      <span className="text-xs text-gray-400">–</span>
                      <SelectDropdown
                        name={`day-${day.day}-slot-${slotIdx}-close`}
                        value={slot.close}
                        onChange={(val: string) => updateSlot(day.day, slotIdx, 'close', val)}
                        options={TIME_OPTIONS}
                        placeholder={t('branch.openingHours.to')}
                        returnType="string"
                        className="flex-1"
                      />
                    </div>
                    {day.slots.length > 1 && (
                      <ActionIcon size="sm" variant="outline" color="danger" onClick={() => removeSlot(day.day, slotIdx)}>
                        <PiTrash className="h-3.5 w-3.5" />
                      </ActionIcon>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addSlot(day.day)}
                  className="mt-1 flex items-center gap-1 self-start text-xs font-medium text-primary hover:underline"
                >
                  <PiPlus className="h-3 w-3" />
                  {t('branch.openingHours.addSlot')}
                </button>
              </div>
            )}

            {/* By appointment label */}
            {day.is_open && day.by_appointment && (
              <Text className="mt-2 text-xs italic text-gray-400">{t('branch.openingHours.byAppointmentHint')}</Text>
            )}
          </div>
        );
      })}
    </div>
  );
}
