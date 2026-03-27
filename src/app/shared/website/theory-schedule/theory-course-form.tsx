'use client';

import { useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Button, Switch, Title, ActionIcon, Text } from 'rizzui';
import { PiXBold } from 'react-icons/pi';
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

/** Convert "HH:mm" string to a Date for the time picker */
function timeStringToDate(time: string): Date | null {
  if (!time) return null;
  try {
    return parse(time, 'HH:mm', new Date());
  } catch {
    return null;
  }
}

/** Convert Date from the time picker to "HH:mm" string */
function dateToTimeString(date: Date | null): string {
  if (!date) return '';
  return format(date, 'HH:mm');
}

/** Convert "yyyy-MM-dd" string to Date for the date picker */
function dateStringToDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  try {
    return parseISO(dateStr);
  } catch {
    return null;
  }
}

/** Convert Date from the date picker to "yyyy-MM-dd" string */
function dateToDateString(date: Date | null): string {
  if (!date) return '';
  return format(date, 'yyyy-MM-dd');
}

interface TheoryCourseFormProps {
  course?: TWebsiteTheoryCourse;
  onClose: () => void;
  onSuccess: () => void;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export default function TheoryCourseForm({
  course,
  onClose,
  onSuccess,
}: TheoryCourseFormProps) {
  const t = useTranslations('website');
  const isEditing = !!course;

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

  const { data: instructorsResponse, isLoading: instructorsLoading } = useQuery(
    {
      queryKey: ['instructors-list'],
      queryFn: () => instructorApi.getAll(),
    }
  );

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

  const courseSchema = useMemo(
    () =>
      z
        .object({
          branch_id: z.string().min(
            1,
            t('common.validation.required', {
              field: t('theorySchedule.regular.fields.branch'),
            })
          ),
          days_of_week: z.array(z.number().int().min(0).max(6)).min(
            1,
            t('common.validation.required', {
              field: t('theorySchedule.regular.fields.daysOfWeek'),
            })
          ),
          start_time: z
            .string()
            .min(
              1,
              t('common.validation.required', {
                field: t('theorySchedule.regular.fields.startTime'),
              })
            )
            .regex(TIME_PATTERN, 'HH:MM'),
          end_time: z
            .string()
            .min(
              1,
              t('common.validation.required', {
                field: t('theorySchedule.regular.fields.endTime'),
              })
            )
            .regex(TIME_PATTERN, 'HH:MM'),
          cycle_start_date: z.string().min(
            1,
            t('common.validation.required', {
              field: t('theorySchedule.regular.fields.cycleStartDate'),
            })
          ),
          cycle_start_topic: z.number().int().min(1).max(14),
          sessions_per_cycle: z.number().int().min(1),
          instructor: z.string().optional().nullable(),
          is_active: z.boolean().optional(),
        })
        .refine(
          (data) => {
            if (data.start_time && data.end_time) {
              return data.start_time < data.end_time;
            }
            return true;
          },
          {
            path: ['end_time'],
            message: 'End time must be after start time',
          }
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
    formState: { errors, isValid, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(courseSchema),
    mode: 'onChange',
    defaultValues: {
      branch_id: course?.branch_id || '',
      days_of_week: course?.days_of_week || [],
      start_time: course?.start_time || '',
      end_time: course?.end_time || '',
      cycle_start_date: course?.cycle_start_date || '',
      cycle_start_topic: course?.cycle_start_topic ?? 1,
      sessions_per_cycle: course?.sessions_per_cycle ?? 14,
      instructor: course?.instructor || '',
      is_active: course?.is_active ?? true,
    },
  });

  const selectedDays = watch('days_of_week');

  const toggleDay = (day: number) => {
    const current = selectedDays || [];
    if (current.includes(day)) {
      setValue(
        'days_of_week',
        current.filter((d) => d !== day),
        { shouldValidate: true, shouldDirty: true }
      );
    } else {
      setValue('days_of_week', [...current, day], {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = {
        ...values,
        instructor: values.instructor || null,
      };

      if (isEditing) {
        return websiteApi.updateTheoryCourse(course.id, payload);
      }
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

  return (
    <div className="flex max-h-[85vh] flex-col">
      <div className="mb-6 flex items-center justify-between">
        <Title as="h3">
          {isEditing
            ? t('theorySchedule.regular.editCourse')
            : t('theorySchedule.regular.addCourse')}
        </Title>
        <ActionIcon variant="outline" onClick={onClose}>
          <PiXBold className="h-4 w-4" />
        </ActionIcon>
      </div>

      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="flex flex-1 flex-col gap-4 overflow-y-auto"
      >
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
                  className={`inline-flex h-10 min-w-[48px] items-center justify-center rounded-full px-4 text-sm font-medium transition-all duration-200 ${
                    isSelected
                      ? 'bg-primary text-gray-0 shadow-sm ring-2 ring-primary/30'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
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
                onChange={(date) =>
                  onChange(dateToTimeString(date as Date | null))
                }
                onBlur={onBlur}
                showTimeSelect
                showTimeSelectOnly
                timeIntervals={15}
                dateFormat="HH:mm 'Uhr'"
                placeholderText="18:00"
                inputProps={{
                  label: `${t('theorySchedule.regular.fields.startTime')} *`,
                }}
                error={errors.start_time?.message}
              />
            )}
          />
          <Controller
            name="end_time"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <DatePicker
                selected={timeStringToDate(value)}
                onChange={(date) =>
                  onChange(dateToTimeString(date as Date | null))
                }
                onBlur={onBlur}
                showTimeSelect
                showTimeSelectOnly
                timeIntervals={15}
                dateFormat="HH:mm 'Uhr'"
                placeholderText="19:30"
                inputProps={{
                  label: `${t('theorySchedule.regular.fields.endTime')} *`,
                }}
                error={errors.end_time?.message}
              />
            )}
          />
        </div>

        <div>
          <Controller
            name="cycle_start_date"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <DatePicker
                selected={dateStringToDate(value)}
                onChange={(date) =>
                  onChange(dateToDateString(date as Date | null))
                }
                onBlur={onBlur}
                dateFormat="dd.MM.yyyy"
                placeholderText="TT.MM.JJJJ"
                inputProps={{
                  label: `${t('theorySchedule.regular.fields.cycleStartDate')} *`,
                }}
                error={errors.cycle_start_date?.message}
              />
            )}
          />
          <Text className="mt-1 text-xs text-gray-500">
            {t('theorySchedule.regular.fields.cycleStartDateHelp')}
          </Text>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Input
              color="primary"
              label={`${t('theorySchedule.regular.fields.cycleStartTopic')} *`}
              type="number"
              min={1}
              max={14}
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
            {...register('sessions_per_cycle', { valueAsNumber: true })}
            error={errors.sessions_per_cycle?.message}
          />
        </div>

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
            setValue('is_active', (e.target as HTMLInputElement).checked, {
              shouldDirty: true,
            })
          }
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            {t('common.actions.cancel')}
          </Button>
          <Button
            type="submit"
            color="primary"
            isLoading={mutation.isPending}
            disabled={!isValid || (isEditing && !isDirty) || mutation.isPending}
          >
            {isEditing ? t('common.actions.save') : t('common.actions.create')}
          </Button>
        </div>
      </form>
    </div>
  );
}
