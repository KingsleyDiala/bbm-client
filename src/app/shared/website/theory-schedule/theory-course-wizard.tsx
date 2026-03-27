'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Button, Switch, Title, ActionIcon, Text } from 'rizzui';
import {
  PiXBold,
  PiCaretLeft,
  PiCaretRight,
  PiBuildings,
  PiCalendarBlank,
  PiBooks,
  PiCheckCircle,
} from 'react-icons/pi';
import {
  websiteApi,
  TWebsiteTheoryCourse,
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

const CLASS_CATEGORY_SESSIONS: Record<string, number> = {
  B: 14,
  A: 16,
  'C/CE': 18,
  'D/D1': 22,
  Mofa: 6,
  L: 14,
  T: 18,
};

const CLASS_CATEGORIES = Object.keys(CLASS_CATEGORY_SESSIONS);

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

enum WizardStep {
  CourseInfo = 0,
  Schedule = 1,
  TopicsCycle = 2,
  Review = 3,
}

const STEPS = [
  { id: WizardStep.CourseInfo, key: 'courseInfo', icon: PiBuildings },
  { id: WizardStep.Schedule, key: 'schedule', icon: PiCalendarBlank },
  { id: WizardStep.TopicsCycle, key: 'topicsCycle', icon: PiBooks },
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
  try {
    return parse(time, 'HH:mm', new Date());
  } catch {
    return null;
  }
}

function dateToTimeString(date: Date | null): string {
  if (!date) return '';
  return format(date, 'HH:mm');
}

function dateStringToDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  try {
    return parseISO(dateStr);
  } catch {
    return null;
  }
}

function dateToDateString(date: Date | null): string {
  if (!date) return '';
  return format(date, 'yyyy-MM-dd');
}

// ============================================================
// Component
// ============================================================

interface TheoryCourseWizardProps {
  course?: TWebsiteTheoryCourse;
  onClose: () => void;
  onSuccess: () => void;
}

export default function TheoryCourseWizard({
  course,
  onClose,
  onSuccess,
}: TheoryCourseWizardProps) {
  const t = useTranslations('website');
  const isEditing = !!course;

  // Ensure portal target exists for DatePicker poppers
  useEffect(() => {
    if (!document.getElementById('datepicker-portal')) {
      const el = document.createElement('div');
      el.id = 'datepicker-portal';
      document.body.appendChild(el);
    }
  }, []);

  const [currentStep, setCurrentStep] = useState<WizardStep>(
    WizardStep.CourseInfo
  );
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [repeatMode, setRepeatMode] = useState<'none' | 'weekly' | 'biweekly' | 'custom'>(() => {
    if (!course) return 'weekly';
    if (course.repeat_interval_weeks === 0) return 'none';
    if (course.repeat_interval_weeks === 1) return 'weekly';
    if (course.repeat_interval_weeks === 2) return 'biweekly';
    return 'custom';
  });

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

  const courseSchema = useMemo(
    () =>
      z
        .object({
          branch_id: z.string().min(1, t('common.validation.required', { field: t('theorySchedule.regular.fields.branch') })),
          class_category: z.string().min(1, t('common.validation.required', { field: t('theorySchedule.regular.fields.classCategory') })),
          instructor: z.string().optional().nullable(),
          days_of_week: z.array(z.number().int().min(0).max(6)).min(1, t('common.validation.required', { field: t('theorySchedule.regular.fields.daysOfWeek') })),
          start_time: z.string().min(1, t('common.validation.required', { field: t('theorySchedule.regular.fields.startTime') })).regex(TIME_PATTERN, 'HH:MM'),
          end_time: z.string().min(1, t('common.validation.required', { field: t('theorySchedule.regular.fields.endTime') })).regex(TIME_PATTERN, 'HH:MM'),
          repeat_interval_weeks: z.number().int().min(0).max(12),
          cycle_start_date: z.string().min(1, t('common.validation.required', { field: t('theorySchedule.regular.fields.cycleStartDate') })),
          cycle_start_topic: z.number().int().min(1).max(22),
          sessions_per_cycle: z.number().int().min(1).max(30),
          topics_per_session: z.number().int().min(1).max(6),
          is_active: z.boolean().optional(),
        })
        .refine(
          (data) => {
            if (data.start_time && data.end_time) return data.start_time < data.end_time;
            return true;
          },
          { path: ['end_time'], message: 'End time must be after start time' }
        ),
    [t]
  );

  type FormValues = z.infer<typeof courseSchema>;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    trigger,
    formState: { errors, isValid, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(courseSchema),
    mode: 'onChange',
    defaultValues: {
      branch_id: course?.branch_id || '',
      class_category: course?.class_category || 'B',
      instructor: course?.instructor || '',
      days_of_week: course?.days_of_week || [],
      start_time: course?.start_time || '',
      end_time: course?.end_time || '',
      repeat_interval_weeks: course?.repeat_interval_weeks ?? 1,
      cycle_start_date: course?.cycle_start_date || '',
      cycle_start_topic: course?.cycle_start_topic ?? 1,
      sessions_per_cycle: course?.sessions_per_cycle ?? 14,
      topics_per_session: course?.topics_per_session ?? 2,
      is_active: course?.is_active ?? true,
    },
  });

  const formValues = watch();
  const selectedDays = watch('days_of_week');
  const classCategory = watch('class_category');

  // Auto-suggest sessions_per_cycle when class category changes
  useEffect(() => {
    if (classCategory && !isEditing) {
      const suggested = CLASS_CATEGORY_SESSIONS[classCategory];
      if (suggested) {
        setValue('sessions_per_cycle', suggested, { shouldValidate: true });
      }
    }
  }, [classCategory, setValue, isEditing]);

  // Sync repeat_interval_weeks from repeatMode
  useEffect(() => {
    if (repeatMode === 'none') setValue('repeat_interval_weeks', 0, { shouldValidate: true, shouldDirty: true });
    else if (repeatMode === 'weekly') setValue('repeat_interval_weeks', 1, { shouldValidate: true, shouldDirty: true });
    else if (repeatMode === 'biweekly') setValue('repeat_interval_weeks', 2, { shouldValidate: true, shouldDirty: true });
  }, [repeatMode, setValue]);

  // ---- Day toggle ----

  const toggleDay = (day: number) => {
    const current = selectedDays || [];
    if (current.includes(day)) {
      setValue('days_of_week', current.filter((d) => d !== day), { shouldValidate: true, shouldDirty: true });
    } else {
      setValue('days_of_week', [...current, day], { shouldValidate: true, shouldDirty: true });
    }
  };

  // ---- Step validation ----

  const isStepComplete = useCallback(
    (step: WizardStep): boolean => {
      switch (step) {
        case WizardStep.CourseInfo:
          return !!(formValues.branch_id?.trim() && formValues.class_category?.trim());
        case WizardStep.Schedule:
          return !!(
            formValues.days_of_week?.length > 0 &&
            formValues.start_time?.trim() &&
            formValues.end_time?.trim() &&
            formValues.repeat_interval_weeks >= 0
          );
        case WizardStep.TopicsCycle:
          return !!(
            formValues.cycle_start_date?.trim() &&
            formValues.cycle_start_topic >= 1 &&
            formValues.sessions_per_cycle >= 1 &&
            formValues.topics_per_session >= 1
          );
        case WizardStep.Review:
          return true;
      }
    },
    [formValues]
  );

  const validateCurrentStep = useCallback(async (): Promise<boolean> => {
    const stepFields: Record<WizardStep, (keyof FormValues)[]> = {
      [WizardStep.CourseInfo]: ['branch_id', 'class_category'],
      [WizardStep.Schedule]: ['days_of_week', 'start_time', 'end_time', 'repeat_interval_weeks'],
      [WizardStep.TopicsCycle]: ['cycle_start_date', 'cycle_start_topic', 'sessions_per_cycle', 'topics_per_session'],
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
      const payload = { ...values, instructor: values.instructor || null };
      if (isEditing) return websiteApi.updateTheoryCourse(course.id, payload);
      return websiteApi.createTheoryCourse(payload);
    },
    onSuccess: (response) => {
      toast.success(
        response.data.message ||
          (isEditing
            ? t('theorySchedule.regular.toast.updated')
            : t('theorySchedule.regular.toast.created'))
      );
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.saveError'));
    },
  });

  const onSubmit = () => {
    handleSubmit((data) => {
      mutation.mutate(data);
    })();
  };

  // ---- Helper to get branch name by id ----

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
          {isEditing
            ? t('theorySchedule.regular.editCourse')
            : t('theorySchedule.regular.addCourse')}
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
                  {isCompleted ? (
                    <PiCheckCircle className="h-5 w-5" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>
                <span
                  className={cn(
                    'text-xs font-medium',
                    isActive || isCompleted ? 'text-primary' : 'text-gray-400'
                  )}
                >
                  {t(`theorySchedule.regular.steps.${step.key}` as any)}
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
                        label={t('theorySchedule.regular.fields.branch')}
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
                      <div>
                        <SelectDropdown
                          name="class_category"
                          label={t('theorySchedule.regular.fields.classCategory')}
                          options={classCategoryOptions}
                          value={field.value}
                          onChange={(val) => field.onChange(val as string)}
                          onBlur={field.onBlur}
                          returnType="string"
                          errorMessage={errors.class_category?.message}
                          isRequired
                        />
                        <Text className="mt-1 text-xs text-gray-500">
                          {t('theorySchedule.regular.fields.classCategoryHelp')}
                        </Text>
                      </div>
                    )}
                  />

                  <Controller
                    name="instructor"
                    control={control}
                    render={({ field }) => (
                      <SelectDropdown
                        name="instructor"
                        label={t('theorySchedule.regular.fields.instructor')}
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

                  <Switch
                    color="primary"
                    label={t('theorySchedule.regular.fields.active')}
                    checked={watch('is_active')}
                    onChange={(e) =>
                      setValue('is_active', (e.target as HTMLInputElement).checked, { shouldDirty: true })
                    }
                  />
                </>
              )}

              {/* ---- Step 2: Schedule ---- */}
              {currentStep === WizardStep.Schedule && (
                <>
                  <div>
                    <Text className="mb-2 text-sm font-medium text-gray-900">
                      {t('theorySchedule.regular.fields.daysOfWeek')}{' '}
                      <span className="text-red-500">*</span>
                    </Text>
                    <div className="flex flex-wrap gap-2">
                      {ALL_DAYS.map((day) => {
                        const isSelected = selectedDays?.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleDay(day)}
                            className={cn(
                              'inline-flex h-10 min-w-[48px] items-center justify-center rounded-full px-4 text-sm font-medium transition-all duration-200',
                              isSelected
                                ? 'bg-primary text-gray-0 shadow-sm ring-2 ring-primary/30'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            )}
                          >
                            {t(`theorySchedule.days.${day}` as any)}
                          </button>
                        );
                      })}
                    </div>
                    {errors.days_of_week?.message && (
                      <Text className="mt-1 text-xs text-red-500">
                        {errors.days_of_week.message}
                      </Text>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Controller
                      name="start_time"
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
                          placeholderText="18:00"
                          inputProps={{ label: `${t('theorySchedule.regular.fields.startTime')} *` }}
                          error={errors.start_time?.message}
                          portalId="datepicker-portal"
                        />
                      )}
                    />
                    <Controller
                      name="end_time"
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
                          placeholderText="19:30"
                          inputProps={{ label: `${t('theorySchedule.regular.fields.endTime')} *` }}
                          error={errors.end_time?.message}
                          portalId="datepicker-portal"
                        />
                      )}
                    />
                  </div>

                  <div>
                    <Text className="mb-2 text-sm font-medium text-gray-900">
                      {t('theorySchedule.regular.fields.repeatInterval')}{' '}
                      <span className="text-red-500">*</span>
                    </Text>
                    <div className="flex flex-wrap gap-2">
                      {(['none', 'weekly', 'biweekly', 'custom'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setRepeatMode(mode)}
                          className={cn(
                            'inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-medium transition-all duration-200',
                            repeatMode === mode
                              ? 'bg-primary text-gray-0 shadow-sm ring-2 ring-primary/30'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          )}
                        >
                          {t(`theorySchedule.regular.fields.${{ none: 'repeatNone', weekly: 'repeatWeekly', biweekly: 'repeatBiWeekly', custom: 'repeatCustom' }[mode]}` as any)}
                        </button>
                      ))}
                    </div>
                    {repeatMode === 'custom' && (
                      <div className="mt-3 max-w-[200px]">
                        <Input
                          color="primary"
                          label={`${t('theorySchedule.regular.fields.customWeeks')} *`}
                          type="number"
                          min={1}
                          max={12}
                          {...register('repeat_interval_weeks', { valueAsNumber: true })}
                          error={errors.repeat_interval_weeks?.message}
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* ---- Step 3: Topics & Cycle ---- */}
              {currentStep === WizardStep.TopicsCycle && (
                <>
                  <Controller
                    name="cycle_start_date"
                    control={control}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <div>
                        <DatePicker
                          selected={dateStringToDate(value)}
                          onChange={(date) => onChange(dateToDateString(date as Date | null))}
                          onBlur={onBlur}
                          dateFormat="dd.MM.yyyy"
                          placeholderText="TT.MM.JJJJ"
                          inputProps={{ label: `${t('theorySchedule.regular.fields.cycleStartDate')} *` }}
                          error={errors.cycle_start_date?.message}
                          portalId="datepicker-portal"
                        />
                        <Text className="mt-1 text-xs text-gray-500">
                          {t('theorySchedule.regular.fields.cycleStartDateHelp')}
                        </Text>
                      </div>
                    )}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Input
                        color="primary"
                        label={`${t('theorySchedule.regular.fields.cycleStartTopic')} *`}
                        type="number"
                        min={1}
                        max={formValues.sessions_per_cycle || 22}
                        {...register('cycle_start_topic', { valueAsNumber: true })}
                        error={errors.cycle_start_topic?.message}
                      />
                      <Text className="mt-1 text-xs text-gray-500">
                        {t('theorySchedule.regular.fields.cycleStartTopicHelp')}
                      </Text>
                    </div>
                    <Input
                      color="primary"
                      label={`${t('theorySchedule.regular.fields.sessionsPerCycle')} *`}
                      type="number"
                      min={1}
                      max={30}
                      {...register('sessions_per_cycle', { valueAsNumber: true })}
                      error={errors.sessions_per_cycle?.message}
                    />
                  </div>

                  <div className="max-w-[200px]">
                    <Input
                      color="primary"
                      label={`${t('theorySchedule.regular.fields.topicsPerSession')} *`}
                      type="number"
                      min={1}
                      max={6}
                      {...register('topics_per_session', { valueAsNumber: true })}
                      error={errors.topics_per_session?.message}
                    />
                    <Text className="mt-1 text-xs text-gray-500">
                      {t('theorySchedule.regular.fields.topicsPerSessionHelp')}
                    </Text>
                  </div>
                </>
              )}

              {/* ---- Step 4: Review ---- */}
              {currentStep === WizardStep.Review && (
                <div className="flex flex-col gap-5">
                  {/* Course Info */}
                  <ReviewSection
                    title={t('theorySchedule.regular.review.courseInfo')}
                    onEdit={() => goToStep(WizardStep.CourseInfo)}
                    editLabel={t('common.actions.edit')}
                  >
                    <ReviewRow label={t('theorySchedule.regular.fields.branch')} value={getBranchName(formValues.branch_id)} />
                    <ReviewRow label={t('theorySchedule.regular.fields.classCategory')} value={t(`theorySchedule.regular.classCategories.${formValues.class_category}` as any)} />
                    <ReviewRow label={t('theorySchedule.regular.fields.instructor')} value={formValues.instructor || t('theorySchedule.regular.review.notSet')} muted={!formValues.instructor} />
                    <ReviewRow label={t('theorySchedule.regular.fields.active')} value={formValues.is_active ? t('common.boolean.yes') : t('common.boolean.no')} />
                  </ReviewSection>

                  {/* Schedule */}
                  <ReviewSection
                    title={t('theorySchedule.regular.review.schedule')}
                    onEdit={() => goToStep(WizardStep.Schedule)}
                    editLabel={t('common.actions.edit')}
                  >
                    <ReviewRow
                      label={t('theorySchedule.regular.fields.daysOfWeek')}
                      value={
                        formValues.days_of_week
                          ?.slice()
                          .sort((a, b) => a - b)
                          .map((d) => t(`theorySchedule.daysLong.${d}` as any))
                          .join(', ') || '--'
                      }
                    />
                    <ReviewRow label={t('theorySchedule.regular.fields.timeHeader')} value={`${formValues.start_time} - ${formValues.end_time}`} />
                    <ReviewRow
                      label={t('theorySchedule.regular.fields.repeatInterval')}
                      value={
                        formValues.repeat_interval_weeks === 0
                          ? t('theorySchedule.regular.fields.repeatNone')
                          : formValues.repeat_interval_weeks === 1
                            ? t('theorySchedule.regular.fields.repeatWeekly')
                            : formValues.repeat_interval_weeks === 2
                              ? t('theorySchedule.regular.fields.repeatBiWeekly')
                              : t('theorySchedule.regular.fields.repeatEveryWeeks', { count: formValues.repeat_interval_weeks })
                      }
                    />
                  </ReviewSection>

                  {/* Topics & Cycle */}
                  <ReviewSection
                    title={t('theorySchedule.regular.review.topicsCycle')}
                    onEdit={() => goToStep(WizardStep.TopicsCycle)}
                    editLabel={t('common.actions.edit')}
                  >
                    <ReviewRow label={t('theorySchedule.regular.fields.cycleStartDate')} value={formValues.cycle_start_date ? format(parseISO(formValues.cycle_start_date), 'dd.MM.yyyy') : '--'} />
                    <ReviewRow label={t('theorySchedule.regular.fields.cycleStartTopic')} value={`${formValues.cycle_start_topic}`} />
                    <ReviewRow label={t('theorySchedule.regular.fields.sessionsPerCycle')} value={`${formValues.sessions_per_cycle}`} />
                    <ReviewRow label={t('theorySchedule.regular.fields.topicsPerSession')} value={`${formValues.topics_per_session}`} />
                  </ReviewSection>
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
  title,
  onEdit,
  editLabel,
  children,
}: {
  title: string;
  onEdit: () => void;
  editLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <Text className="text-sm font-semibold text-gray-900">{title}</Text>
        <button
          type="button"
          onClick={onEdit}
          className="text-xs font-medium text-primary hover:underline"
        >
          {editLabel}
        </button>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function ReviewRow({
  label,
  value,
  muted = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className={cn('font-medium', muted ? 'text-gray-400' : 'text-gray-900')}>
        {value}
      </span>
    </div>
  );
}
