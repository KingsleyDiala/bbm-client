'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Textarea, Button, Switch, Title, ActionIcon, Text } from 'rizzui';
import {
  PiXBold,
  PiCaretLeft,
  PiCaretRight,
  PiBuildings,
  PiCalendarBlank,
  PiCheckCircle,
} from 'react-icons/pi';
import {
  websiteApi,
  TWebsiteKompaktkurs,
} from '@/data/api/helper/fahrschule/website';
import { branchesData } from '@/data/api/helper/fahrschule/branch';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import SelectDropdown from '@/components/ui/select-dropdown';
import { DatePicker } from '@/components/ui/datepicker';
import { useTranslations } from 'next-intl';
import { format, parse, parseISO } from 'date-fns';
import cn from '@/utils/class-names';

// ============================================================
// Constants
// ============================================================

const CLASS_CATEGORIES = ['B', 'A', 'C/CE', 'D/D1', 'Mofa', 'L', 'T'];
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const KOMPAKTKURS_DAYS = 7; // 14 topics / 2 per day

enum WizardStep {
  CourseInfo = 0,
  Schedule = 1,
  Review = 2,
}

const STEPS = [
  { id: WizardStep.CourseInfo, key: 'courseInfo', icon: PiBuildings },
  { id: WizardStep.Schedule, key: 'schedule', icon: PiCalendarBlank },
  { id: WizardStep.Review, key: 'review', icon: PiCheckCircle },
] as const;

const slideVariants = {
  enter: (dir: 'forward' | 'backward') => ({
    x: dir === 'forward' ? 80 : -80,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (dir: 'forward' | 'backward') => ({
    x: dir === 'forward' ? -80 : 80,
    opacity: 0,
  }),
};

// ============================================================
// Helpers
// ============================================================

function timeStringToDate(time: string): Date | null {
  if (!time) return null;
  try { return parse(time, 'HH:mm', new Date()); } catch { return null; }
}
function dateToTimeString(date: Date | null): string {
  if (!date) return '';
  return format(date, 'HH:mm');
}
function dateStringToDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  try { return parseISO(dateStr); } catch { return null; }
}
function dateToDateString(date: Date | null): string {
  if (!date) return '';
  return format(date, 'yyyy-MM-dd');
}
function deriveEndDate(startDate: string): string {
  try {
    const start = parseISO(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + KOMPAKTKURS_DAYS - 1);
    return format(end, 'yyyy-MM-dd');
  } catch { return ''; }
}
function formatDateDisplay(dateStr: string): string {
  try { return format(parseISO(dateStr), 'dd.MM.yyyy'); } catch { return '--'; }
}

// ============================================================
// Component
// ============================================================

interface KompaktkursWizardProps {
  kompaktkurs?: TWebsiteKompaktkurs;
  onClose: () => void;
  onSuccess: () => void;
}

export default function KompaktkursWizard({
  kompaktkurs,
  onClose,
  onSuccess,
}: KompaktkursWizardProps) {
  const t = useTranslations('website');
  const isEditing = !!kompaktkurs;

  const [currentStep, setCurrentStep] = useState<WizardStep>(WizardStep.CourseInfo);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');

  // Portal for DatePicker
  useEffect(() => {
    if (!document.getElementById('datepicker-portal')) {
      const el = document.createElement('div');
      el.id = 'datepicker-portal';
      document.body.appendChild(el);
    }
  }, []);

  // ---- Data fetching ----

  const { data: branchesResponse, isLoading: branchesLoading } = useQuery({
    queryKey: ['branches-list'],
    queryFn: () => branchesData.getAll(),
  });

  const branches = useMemo(() => {
    const data = branchesResponse?.data;
    if (!data) return [];
    const list = Array.isArray(data) ? data : (data as any).data ?? [];
    return list.map(
      (b: { id: string; name: string; address?: string; city?: string; postcode?: string }) => ({
        name: b.name,
        value: b.id,
        description: [b.address, b.postcode, b.city].filter(Boolean).join(', '),
      })
    );
  }, [branchesResponse]);

  const { data: instructorsResponse, isLoading: instructorsLoading } = useQuery({
    queryKey: ['instructors-list'],
    queryFn: () => instructorApi.getAll(),
  });

  const instructorOptions = useMemo(() => {
    const data = instructorsResponse?.data;
    if (!data) return [];
    const list = Array.isArray(data) ? data : (data as any).data ?? [];
    return list
      .filter((i: any) => i.status === 'ACTIVE')
      .map(
      (i: { first_name: string; last_name: string; email: string; image?: { url?: string } }) => {
        const fullName = `${i.first_name} ${i.last_name}`;
        return { name: fullName, value: fullName, email: i.email, url: i.image?.url };
      }
    );
  }, [instructorsResponse]);

  const classCategoryOptions = useMemo(
    () =>
      CLASS_CATEGORIES.map((cat) => ({
        name: t(`theorySchedule.regular.classCategories.${cat}` as any),
        value: cat,
      })),
    [t]
  );

  // ---- Schema ----

  const schema = useMemo(
    () =>
      z
        .object({
          branch_id: z.string().min(1, t('common.validation.required', { field: t('theorySchedule.kompakt.fields.branch') })),
          class_category: z.string().min(1),
          name: z.string().min(1, t('common.validation.required', { field: t('theorySchedule.kompakt.fields.name') })),
          instructor: z.string().optional().nullable(),
          start_date: z.string().min(1, t('common.validation.required', { field: t('theorySchedule.kompakt.fields.startDate') })),
          end_date: z.string(),
          session1_start: z.string().min(1).regex(TIME_PATTERN, 'HH:MM'),
          session1_end: z.string().min(1).regex(TIME_PATTERN, 'HH:MM'),
          session2_start: z.string().min(1).regex(TIME_PATTERN, 'HH:MM'),
          session2_end: z.string().min(1).regex(TIME_PATTERN, 'HH:MM'),
          notes: z.string().optional().nullable(),
          is_active: z.boolean().optional(),
        })
        .refine((d) => !d.session1_start || !d.session1_end || d.session1_start < d.session1_end, {
          path: ['session1_end'], message: t('theorySchedule.kompakt.validation.endAfterStart'),
        })
        .refine((d) => !d.session2_start || !d.session2_end || d.session2_start < d.session2_end, {
          path: ['session2_end'], message: t('theorySchedule.kompakt.validation.endAfterStart'),
        })
        .refine((d) => !d.session1_end || !d.session2_start || d.session1_end <= d.session2_start, {
          path: ['session2_start'], message: t('theorySchedule.kompakt.validation.sessionsOverlap'),
        }),
    [t]
  );

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    trigger,
    formState: { errors, isValid, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      branch_id: kompaktkurs?.branch_id || '',
      class_category: kompaktkurs?.class_category || 'B',
      name: kompaktkurs?.name || '',
      instructor: kompaktkurs?.instructor || '',
      start_date: kompaktkurs?.start_date || '',
      end_date: kompaktkurs?.end_date || '',
      session1_start: kompaktkurs?.session1_start || '',
      session1_end: kompaktkurs?.session1_end || '',
      session2_start: kompaktkurs?.session2_start || '',
      session2_end: kompaktkurs?.session2_end || '',
      notes: kompaktkurs?.notes || '',
      is_active: kompaktkurs?.is_active ?? true,
    },
  });

  const formValues = watch();

  // Auto-derive end_date
  const startDate = watch('start_date');
  useEffect(() => {
    if (startDate) {
      setValue('end_date', deriveEndDate(startDate), { shouldValidate: true, shouldDirty: true });
    }
  }, [startDate, setValue]);

  // ---- Step validation ----

  const isStepComplete = useCallback(
    (step: WizardStep): boolean => {
      switch (step) {
        case WizardStep.CourseInfo:
          return !!(formValues.branch_id?.trim() && formValues.class_category?.trim() && formValues.name?.trim());
        case WizardStep.Schedule:
          return !!(
            formValues.start_date?.trim() &&
            formValues.session1_start?.trim() &&
            formValues.session1_end?.trim() &&
            formValues.session2_start?.trim() &&
            formValues.session2_end?.trim()
          );
        case WizardStep.Review:
          return true;
      }
    },
    [formValues]
  );

  const validateCurrentStep = useCallback(async (): Promise<boolean> => {
    const stepFields: Record<WizardStep, (keyof FormValues)[]> = {
      [WizardStep.CourseInfo]: ['branch_id', 'class_category', 'name'],
      [WizardStep.Schedule]: ['start_date', 'session1_start', 'session1_end', 'session2_start', 'session2_end'],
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
    if (currentStep > WizardStep.CourseInfo) {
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

  // ---- Mutation ----

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = { ...values, instructor: values.instructor || null, notes: values.notes || null };
      if (isEditing) return websiteApi.updateKompaktkurs(kompaktkurs.id, payload);
      return websiteApi.createKompaktkurs(payload);
    },
    onSuccess: (response) => {
      toast.success(
        response.data.message ||
          (isEditing ? t('theorySchedule.kompakt.toast.updated') : t('theorySchedule.kompakt.toast.created'))
      );
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.saveError'));
    },
  });

  const onSubmit = () => {
    handleSubmit((data) => { mutation.mutate(data); })();
  };

  // ---- Helpers ----

  const getBranchName = useCallback(
    (id: string) => branches.find((b: any) => b.value === id)?.name || id,
    [branches]
  );

  // ============================================================
  // Render
  // ============================================================

  return (
    <div className="flex max-h-[85vh] flex-col">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <Title as="h3">
          {isEditing ? t('theorySchedule.kompakt.editKurs') : t('theorySchedule.kompakt.addKurs')}
        </Title>
        <ActionIcon variant="outline" onClick={onClose}>
          <PiXBold className="h-4 w-4" />
        </ActionIcon>
      </div>

      {/* Step Indicators */}
      <div className="relative mb-6">
        <div className="absolute left-0 top-5 h-0.5 w-full bg-gray-200">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
          />
        </div>
        <div className="relative flex justify-between">
          {STEPS.map((step) => {
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            const Icon = step.icon;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => isCompleted && goToStep(step.id)}
                disabled={!isCompleted && !isActive}
                className="flex flex-col items-center gap-1"
              >
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all',
                    isActive && 'border-primary bg-primary text-gray-0',
                    isCompleted && 'border-primary bg-primary text-gray-0',
                    !isActive && !isCompleted && 'border-gray-300 bg-gray-50 text-gray-400'
                  )}
                >
                  {isCompleted ? <PiCheckCircle className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                </div>
                <span className={cn('text-xs font-medium', isActive || isCompleted ? 'text-primary' : 'text-gray-400')}>
                  {t(`theorySchedule.kompakt.steps.${step.key}` as any)}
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
              {/* ---- Step 1: Course Info ---- */}
              {currentStep === WizardStep.CourseInfo && (
                <>
                  <Controller
                    name="branch_id"
                    control={control}
                    render={({ field }) => (
                      <SelectDropdown
                        name="branch_id"
                        label={t('theorySchedule.kompakt.fields.branch')}
                        options={branches}
                        value={field.value}
                        onChange={(val) => field.onChange(val as string)}
                        onBlur={field.onBlur}
                        returnType="string"
                        errorMessage={errors.branch_id?.message}
                        isLoading={branchesLoading}
                        isRequired
                      />
                    )}
                  />

                  <Controller
                    name="class_category"
                    control={control}
                    render={({ field }) => (
                      <SelectDropdown
                        name="class_category"
                        label={t('theorySchedule.kompakt.fields.classCategory')}
                        options={classCategoryOptions}
                        value={field.value}
                        onChange={(val) => field.onChange(val as string)}
                        onBlur={field.onBlur}
                        returnType="string"
                        errorMessage={errors.class_category?.message}
                        isRequired
                      />
                    )}
                  />

                  <Input
                    color="primary"
                    label={`${t('theorySchedule.kompakt.fields.name')} *`}
                    placeholder={t('theorySchedule.kompakt.fields.namePlaceholder')}
                    {...register('name')}
                    error={errors.name?.message}
                  />

                  <Controller
                    name="instructor"
                    control={control}
                    render={({ field }) => (
                      <SelectDropdown
                        name="instructor"
                        label={t('theorySchedule.kompakt.fields.instructor')}
                        options={instructorOptions}
                        value={field.value || ''}
                        onChange={(val) => field.onChange(val as string)}
                        onBlur={field.onBlur}
                        returnType="string"
                        isLoading={instructorsLoading}
                        userSelect
                      />
                    )}
                  />
                </>
              )}

              {/* ---- Step 2: Schedule ---- */}
              {currentStep === WizardStep.Schedule && (
                <>
                  <Controller
                    name="start_date"
                    control={control}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <div>
                        <DatePicker
                          selected={dateStringToDate(value)}
                          onChange={(date) => onChange(dateToDateString(date as Date | null))}
                          onBlur={onBlur}
                          dateFormat="dd.MM.yyyy"
                          placeholderText="TT.MM.JJJJ"
                          inputProps={{ label: `${t('theorySchedule.kompakt.fields.startDate')} *` }}
                          error={errors.start_date?.message}
                          portalId="datepicker-portal"
                        />
                        {value && (
                          <Text className="mt-1.5 text-xs text-gray-500">
                            {t('theorySchedule.kompakt.fields.endDate')}:{' '}
                            <span className="font-medium text-gray-700">
                              {formatDateDisplay(deriveEndDate(value))}
                            </span>
                            {' '}({KOMPAKTKURS_DAYS} {t('theorySchedule.kompakt.fields.days')})
                          </Text>
                        )}
                      </div>
                    )}
                  />

                  <Text className="text-sm font-medium text-gray-900">
                    {t('theorySchedule.kompakt.fields.session1Header')}{' '}
                    <span className="text-red-500">*</span>
                  </Text>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Controller
                      name="session1_start"
                      control={control}
                      render={({ field: { value, onChange, onBlur } }) => (
                        <DatePicker
                          selected={timeStringToDate(value)}
                          onChange={(date) => onChange(dateToTimeString(date as Date | null))}
                          onBlur={onBlur}
                          showTimeSelect
                          showTimeSelectOnly
                          timeIntervals={15}
                          dateFormat="HH:mm 'Uhr'"
                          placeholderText="09:00"
                          inputProps={{ label: t('theorySchedule.kompakt.fields.session1Start') }}
                          error={errors.session1_start?.message}
                          portalId="datepicker-portal"
                        />
                      )}
                    />
                    <Controller
                      name="session1_end"
                      control={control}
                      render={({ field: { value, onChange, onBlur } }) => (
                        <DatePicker
                          selected={timeStringToDate(value)}
                          onChange={(date) => onChange(dateToTimeString(date as Date | null))}
                          onBlur={onBlur}
                          showTimeSelect
                          showTimeSelectOnly
                          timeIntervals={15}
                          dateFormat="HH:mm 'Uhr'"
                          placeholderText="11:30"
                          inputProps={{ label: t('theorySchedule.kompakt.fields.session1End') }}
                          error={errors.session1_end?.message}
                          portalId="datepicker-portal"
                        />
                      )}
                    />
                  </div>

                  <Text className="text-sm font-medium text-gray-900">
                    {t('theorySchedule.kompakt.fields.session2Header')}{' '}
                    <span className="text-red-500">*</span>
                  </Text>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Controller
                      name="session2_start"
                      control={control}
                      render={({ field: { value, onChange, onBlur } }) => (
                        <DatePicker
                          selected={timeStringToDate(value)}
                          onChange={(date) => onChange(dateToTimeString(date as Date | null))}
                          onBlur={onBlur}
                          showTimeSelect
                          showTimeSelectOnly
                          timeIntervals={15}
                          dateFormat="HH:mm 'Uhr'"
                          placeholderText="13:00"
                          inputProps={{ label: t('theorySchedule.kompakt.fields.session2Start') }}
                          error={errors.session2_start?.message}
                          portalId="datepicker-portal"
                        />
                      )}
                    />
                    <Controller
                      name="session2_end"
                      control={control}
                      render={({ field: { value, onChange, onBlur } }) => (
                        <DatePicker
                          selected={timeStringToDate(value)}
                          onChange={(date) => onChange(dateToTimeString(date as Date | null))}
                          onBlur={onBlur}
                          showTimeSelect
                          showTimeSelectOnly
                          timeIntervals={15}
                          dateFormat="HH:mm 'Uhr'"
                          placeholderText="15:30"
                          inputProps={{ label: t('theorySchedule.kompakt.fields.session2End') }}
                          error={errors.session2_end?.message}
                          portalId="datepicker-portal"
                        />
                      )}
                    />
                  </div>
                </>
              )}

              {/* ---- Step 3: Review ---- */}
              {currentStep === WizardStep.Review && (
                <div className="flex flex-col gap-5">
                  {/* Course Info */}
                  <ReviewSection
                    title={t('theorySchedule.kompakt.review.courseInfo')}
                    onEdit={() => goToStep(WizardStep.CourseInfo)}
                    editLabel={t('common.actions.edit')}
                  >
                    <ReviewRow label={t('theorySchedule.kompakt.fields.branch')} value={getBranchName(formValues.branch_id)} />
                    <ReviewRow label={t('theorySchedule.kompakt.fields.classCategory')} value={t(`theorySchedule.regular.classCategories.${formValues.class_category}` as any)} />
                    <ReviewRow label={t('theorySchedule.kompakt.fields.name')} value={formValues.name || '--'} />
                    <ReviewRow label={t('theorySchedule.kompakt.fields.instructor')} value={formValues.instructor || t('theorySchedule.kompakt.review.notSet')} muted={!formValues.instructor} />
                  </ReviewSection>

                  {/* Schedule */}
                  <ReviewSection
                    title={t('theorySchedule.kompakt.review.schedule')}
                    onEdit={() => goToStep(WizardStep.Schedule)}
                    editLabel={t('common.actions.edit')}
                  >
                    <ReviewRow
                      label={t('theorySchedule.kompakt.fields.startDate')}
                      value={formValues.start_date ? formatDateDisplay(formValues.start_date) : '--'}
                    />
                    <ReviewRow
                      label={t('theorySchedule.kompakt.fields.endDate')}
                      value={formValues.end_date ? `${formatDateDisplay(formValues.end_date)} (${KOMPAKTKURS_DAYS} ${t('theorySchedule.kompakt.fields.days')})` : '--'}
                    />
                    <ReviewRow
                      label={t('theorySchedule.kompakt.fields.session1Header')}
                      value={`${formValues.session1_start || '--'} – ${formValues.session1_end || '--'}`}
                    />
                    <ReviewRow
                      label={t('theorySchedule.kompakt.fields.session2Header')}
                      value={`${formValues.session2_start || '--'} – ${formValues.session2_end || '--'}`}
                    />
                  </ReviewSection>

                  {/* Notes & Active */}
                  <div className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4">
                    <Textarea
                      color="primary"
                      label={t('theorySchedule.kompakt.fields.notes')}
                      placeholder={t('theorySchedule.kompakt.fields.notesPlaceholder')}
                      rows={3}
                      {...register('notes')}
                    />
                    <Switch
                      color="primary"
                      label={t('theorySchedule.kompakt.fields.active')}
                      checked={watch('is_active')}
                      onChange={(e) =>
                        setValue('is_active', (e.target as HTMLInputElement).checked, { shouldDirty: true })
                      }
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Footer */}
        <div className="flex items-center justify-between border-t border-gray-200 pt-4 mt-4">
          <div>
            {currentStep === WizardStep.CourseInfo ? (
              <Button type="button" variant="outline" onClick={onClose}>
                {t('common.actions.cancel')}
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={handleBack}>
                <PiCaretLeft className="me-1 h-4 w-4" />
                {t('common.actions.back')}
              </Button>
            )}
          </div>

          <Text className="text-sm text-gray-500">
            {currentStep + 1} / {STEPS.length}
          </Text>

          <div>
            {currentStep < WizardStep.Review ? (
              <Button
                type="button"
                color="primary"
                onClick={handleNext}
                disabled={!isStepComplete(currentStep)}
              >
                {t('common.actions.next')}
                <PiCaretRight className="ms-1 h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="button"
                color="primary"
                onClick={onSubmit}
                isLoading={mutation.isPending}
                disabled={!isValid || (isEditing && !isDirty) || mutation.isPending}
              >
                {isEditing ? t('common.actions.save') : t('common.actions.create')}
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

function ReviewSection({
  title, onEdit, editLabel, children,
}: { title: string; onEdit: () => void; editLabel: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <Text className="text-sm font-semibold text-gray-900">{title}</Text>
        <button type="button" onClick={onEdit} className="text-xs font-medium text-primary hover:underline">
          {editLabel}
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
