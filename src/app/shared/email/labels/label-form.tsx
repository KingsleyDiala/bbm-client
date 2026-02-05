'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { Button, Input } from 'rizzui';
import cn from '@/utils/class-names';
import { LabelColorPicker } from './label-color-picker';
import { LabelDot } from './label-dot';
import { LABEL_COLORS } from '../types';

// Default color
const DEFAULT_COLOR = LABEL_COLORS[0].value;

export interface LabelFormValues {
  name: string;
  color: string;
}

export interface LabelFormProps {
  /** Initial values for editing */
  initialValues?: Partial<LabelFormValues>;
  /** Callback when form is submitted */
  onSubmit: (values: LabelFormValues) => void;
  /** Callback when form is cancelled */
  onCancel: () => void;
  /** Whether the form is submitting */
  isSubmitting?: boolean;
  /** Text for submit button */
  submitLabel?: string;
  /** Additional class names */
  className?: string;
}

// Create validation schema with translations
function createLabelSchema(t: (key: string) => string) {
  return z.object({
    name: z
      .string()
      .min(1, t('validation.nameRequired'))
      .max(50, t('validation.nameTooLong')),
    color: z.string().min(1),
  });
}

/**
 * LabelForm - Form for creating or editing email labels
 *
 * @example
 * <LabelForm
 *   onSubmit={(values) => createLabel.mutate(values)}
 *   onCancel={closeModal}
 *   isSubmitting={createLabel.isPending}
 *   submitLabel={t('common.create')}
 * />
 */
export function LabelForm({
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel,
  className,
}: LabelFormProps) {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');

  const labelSchema = createLabelSchema(t);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<LabelFormValues>({
    resolver: zodResolver(labelSchema),
    defaultValues: {
      name: initialValues?.name || '',
      color: initialValues?.color || DEFAULT_COLOR,
    },
  });

  const nameValue = watch('name');
  const colorValue = watch('color');

  const handleColorChange = (color: string) => {
    setValue('color', color);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={cn('space-y-6', className)}
    >
      {/* Name Input */}
      <div>
        <Input
          color="primary"
          {...register('name')}
          label={t('labels.name')}
          placeholder={t('labels.namePlaceholder')}
          error={errors.name?.message}
        />
      </div>

      {/* Color Picker */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {t('labels.color')}
        </label>
        <LabelColorPicker value={colorValue} onChange={handleColorChange} />
      </div>

      {/* Preview */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {t('labels.preview')}
        </label>
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
          <LabelDot color={colorValue} size="md" />
          <span className="text-sm text-gray-700">
            {nameValue || t('labels.previewDefault')}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          {tCommon('cancel')}
        </Button>
        <Button color="primary" type="submit" isLoading={isSubmitting}>
          {submitLabel || tCommon('save')}
        </Button>
      </div>
    </form>
  );
}

export default LabelForm;
