'use client';

import { useMemo, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Textarea, Button, Switch, Title, ActionIcon } from 'rizzui';
import { PiXBold } from 'react-icons/pi';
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

interface KompaktkursFormProps {
  kompaktkurs?: TWebsiteKompaktkurs;
  onClose: () => void;
  onSuccess: () => void;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export default function KompaktkursForm({
  kompaktkurs,
  onClose,
  onSuccess,
}: KompaktkursFormProps) {
  const t = useTranslations('website');
  const isEditing = !!kompaktkurs;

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

  const kompaktkursSchema = useMemo(
    () =>
      z
        .object({
          branch_id: z.string().min(
            1,
            t('common.validation.required', {
              field: t('theorySchedule.kompakt.fields.branch'),
            })
          ),
          name: z.string().min(
            1,
            t('common.validation.required', {
              field: t('theorySchedule.kompakt.fields.name'),
            })
          ),
          start_date: z.string().min(
            1,
            t('common.validation.required', {
              field: t('theorySchedule.kompakt.fields.startDate'),
            })
          ),
          end_date: z.string(),
          session1_start: z
            .string()
            .min(
              1,
              t('common.validation.required', {
                field: t('theorySchedule.kompakt.fields.session1Start'),
              })
            )
            .regex(TIME_PATTERN, 'HH:MM'),
          session1_end: z
            .string()
            .min(
              1,
              t('common.validation.required', {
                field: t('theorySchedule.kompakt.fields.session1End'),
              })
            )
            .regex(TIME_PATTERN, 'HH:MM'),
          session2_start: z
            .string()
            .min(
              1,
              t('common.validation.required', {
                field: t('theorySchedule.kompakt.fields.session2Start'),
              })
            )
            .regex(TIME_PATTERN, 'HH:MM'),
          session2_end: z
            .string()
            .min(
              1,
              t('common.validation.required', {
                field: t('theorySchedule.kompakt.fields.session2End'),
              })
            )
            .regex(TIME_PATTERN, 'HH:MM'),
          instructor: z.string().optional().nullable(),
          notes: z.string().optional().nullable(),
          is_active: z.boolean().optional(),
        })
        .refine(
          (data) => {
            if (data.session1_start && data.session1_end) {
              return data.session1_start < data.session1_end;
            }
            return true;
          },
          {
            path: ['session1_end'],
            message: 'End time must be after start time',
          }
        )
        .refine(
          (data) => {
            if (data.session2_start && data.session2_end) {
              return data.session2_start < data.session2_end;
            }
            return true;
          },
          {
            path: ['session2_end'],
            message: 'End time must be after start time',
          }
        ),
    [t]
  );

  type FormValues = z.infer<typeof kompaktkursSchema>;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors, isValid, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(kompaktkursSchema),
    mode: 'onChange',
    defaultValues: {
      branch_id: kompaktkurs?.branch_id || '',
      name: kompaktkurs?.name || '',
      start_date: kompaktkurs?.start_date || '',
      end_date: kompaktkurs?.end_date || '',
      session1_start: kompaktkurs?.session1_start || '',
      session1_end: kompaktkurs?.session1_end || '',
      session2_start: kompaktkurs?.session2_start || '',
      session2_end: kompaktkurs?.session2_end || '',
      instructor: kompaktkurs?.instructor || '',
      notes: kompaktkurs?.notes || '',
      is_active: kompaktkurs?.is_active ?? true,
    },
  });

  const startDate = watch('start_date');

  // Auto-derive end_date: 14 topics / 2 per day = 7 days → start + 6
  useEffect(() => {
    if (startDate) {
      try {
        const start = parseISO(startDate);
        const end = new Date(start);
        end.setDate(end.getDate() + 6);
        setValue('end_date', format(end, 'yyyy-MM-dd'), { shouldValidate: true, shouldDirty: true });
      } catch {
        // invalid date, ignore
      }
    }
  }, [startDate, setValue]);

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = {
        ...values,
        instructor: values.instructor || null,
        notes: values.notes || null,
      };

      if (isEditing) {
        return websiteApi.updateKompaktkurs(kompaktkurs.id, payload);
      }
      return websiteApi.createKompaktkurs(payload);
    },
    onSuccess: (response) => {
      toast.success(
        response.data.message ||
          (isEditing
            ? t('theorySchedule.kompakt.toast.updated')
            : t('theorySchedule.kompakt.toast.created'))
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
            ? t('theorySchedule.kompakt.editKurs')
            : t('theorySchedule.kompakt.addKurs')}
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

        <Input
          color="primary"
          label={`${t('theorySchedule.kompakt.fields.name')} *`}
          placeholder={t('theorySchedule.kompakt.fields.namePlaceholder')}
          {...register('name')}
          error={errors.name?.message}
        />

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
                inputProps={{
                  label: `${t('theorySchedule.kompakt.fields.startDate')} *`,
                }}
                error={errors.start_date?.message}
              />
              {value && (
                <p className="mt-1.5 text-xs text-gray-500">
                  {t('theorySchedule.kompakt.fields.endDate')}:{' '}
                  <span className="font-medium text-gray-700">
                    {(() => {
                      try {
                        const end = new Date(parseISO(value));
                        end.setDate(end.getDate() + 6);
                        return format(end, 'dd.MM.yyyy');
                      } catch {
                        return '--';
                      }
                    })()}
                  </span>
                  {' '}(7 {t('theorySchedule.kompakt.fields.days')})
                </p>
              )}
            </div>
          )}
        />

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
                inputProps={{
                  label: `${t('theorySchedule.kompakt.fields.session1Start')} *`,
                }}
                error={errors.session1_start?.message}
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
                inputProps={{
                  label: `${t('theorySchedule.kompakt.fields.session1End')} *`,
                }}
                error={errors.session1_end?.message}
              />
            )}
          />
        </div>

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
                inputProps={{
                  label: `${t('theorySchedule.kompakt.fields.session2Start')} *`,
                }}
                error={errors.session2_start?.message}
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
                inputProps={{
                  label: `${t('theorySchedule.kompakt.fields.session2End')} *`,
                }}
                error={errors.session2_end?.message}
              />
            )}
          />
        </div>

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
