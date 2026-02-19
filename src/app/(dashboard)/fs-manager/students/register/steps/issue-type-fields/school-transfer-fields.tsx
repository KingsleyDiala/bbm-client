'use client';

import { Controller, useFormContext, useFieldArray } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/datepicker';
import type { FormsTranslationFn } from '@/types/i18n';
import type { FullRegistrationSchemaType } from '../../types';
import { PiInfo } from 'react-icons/pi';
import type { TClass } from '@/data/api/helper/fahrschule/class';

interface SchoolTransferFieldsProps {
  t: FormsTranslationFn;
  selectedClasses: string[];
  availableClasses: TClass[];
}

export default function SchoolTransferFields({
  t,
  selectedClasses,
  availableClasses,
}: SchoolTransferFieldsProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext<FullRegistrationSchemaType>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'training.transfer_training_imports',
  });

  const trainingTypes = ['THEORY', 'PRACTICAL', 'SPECIAL_HIGHWAY', 'SPECIAL_RURAL', 'SPECIAL_NIGHT', 'SIMULATOR'];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          name="training.previous_school_name"
          control={control}
          render={({ field }) => (
            <Input
              label={t('studentRegistration.labels.previousSchoolName')}
              placeholder={t(
                'studentRegistration.labels.previousSchoolName'
              )}
              {...field}
              error={
                (errors as any)?.training?.previous_school_name?.message
              }
              required
            />
          )}
        />

        <Controller
          name="training.previous_school_city"
          control={control}
          render={({ field }) => (
            <Input
              label={t('studentRegistration.labels.previousSchoolCity')}
              placeholder={t(
                'studentRegistration.labels.previousSchoolCity'
              )}
              {...field}
            />
          )}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          name="training.transfer_certificate_date"
          control={control}
          render={({ field: { onChange, value } }) => (
            <DatePicker
              label={t(
                'studentRegistration.labels.transferCertificateDate'
              )}
              selected={value ? new Date(value) : null}
              onChange={(date: Date | null) =>
                onChange(date?.toISOString() || '')
              }
              placeholderText="DD.MM.YYYY"
            />
          )}
        />

        <Controller
          name="training.previous_application_ref"
          control={control}
          render={({ field }) => (
            <Input
              label={t(
                'studentRegistration.labels.previousApplicationRef'
              )}
              placeholder={t(
                'studentRegistration.labels.previousApplicationRef'
              )}
              {...field}
            />
          )}
        />
      </div>

      {/* Transfer Training Hours Import Table */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-medium text-gray-900">
            {t('studentRegistration.labels.transferTrainingHours')}
          </h4>
          <PiInfo className="h-4 w-4 text-gray-500" />
        </div>

        <div className="rounded-lg border border-gray-200 bg-blue-50 p-3 text-sm text-blue-700">
          <PiInfo className="mb-1 inline h-4 w-4" />{' '}
          {t('studentRegistration.info.transferHoursInfo')}
        </div>

        {fields.map((field, index) => (
          <div
            key={field.id}
            className="grid grid-cols-12 items-end gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3"
          >
            <div className="col-span-4">
              <label className="mb-1 block text-xs text-gray-600">
                {t('studentRegistration.labels.classes')}
              </label>
              <Controller
                name={`training.transfer_training_imports.${index}.class_id`}
                control={control}
                render={({ field: f }) => (
                  <select
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                    {...f}
                  >
                    <option value="">--</option>
                    {availableClasses
                      .filter((c) => selectedClasses.includes(c.id))
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                )}
              />
            </div>
            <div className="col-span-4">
              <label className="mb-1 block text-xs text-gray-600">
                {t('studentRegistration.labels.trainingType')}
              </label>
              <Controller
                name={`training.transfer_training_imports.${index}.training_type`}
                control={control}
                render={({ field: f }) => (
                  <select
                    className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                    {...f}
                  >
                    <option value="">--</option>
                    {trainingTypes.map((tt) => (
                      <option key={tt} value={tt}>
                        {tt}
                      </option>
                    ))}
                  </select>
                )}
              />
            </div>
            <div className="col-span-3">
              <Controller
                name={`training.transfer_training_imports.${index}.hours_completed`}
                control={control}
                render={({ field: f }) => (
                  <Input
                    label={t(
                      'studentRegistration.labels.hoursCompleted'
                    )}
                    type="number"
                    min={0}
                    {...f}
                    onChange={(e) => f.onChange(Number(e.target.value))}
                  />
                )}
              />
            </div>
            <div className="col-span-1">
              <button
                type="button"
                onClick={() => remove(index)}
                className="rounded p-1.5 text-red-500 hover:bg-red-50"
              >
                &times;
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            append({
              class_id: '',
              training_type: '',
              hours_completed: 0,
            })
          }
          className="rounded-md border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-600 hover:border-gray-400 hover:bg-gray-50"
        >
          + {t('studentRegistration.labels.transferTrainingHours')}
        </button>
      </div>
    </div>
  );
}
