'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { ActionIcon } from '@/components/ui/action-icon';
import { Button, Input } from 'rizzui';
import { PiX } from 'react-icons/pi';
import { useCreateEmailLabel } from '@/hooks/api/use-email-labels';

// Color keys for translation lookup
const labelColorKeys = [
  { key: 'blue', value: 'bg-blue-500' },
  { key: 'green', value: 'bg-green-500' },
  { key: 'red', value: 'bg-red-500' },
  { key: 'yellow', value: 'bg-yellow-500' },
  { key: 'purple', value: 'bg-purple-500' },
  { key: 'pink', value: 'bg-pink-500' },
  { key: 'orange', value: 'bg-orange-500' },
  { key: 'teal', value: 'bg-teal-500' },
  { key: 'indigo', value: 'bg-indigo-500' },
  { key: 'gray', value: 'bg-gray-500' },
] as const;

type LabelColorValue = (typeof labelColorKeys)[number]['value'];

type LabelFormData = z.infer<ReturnType<typeof createLabelSchema>>;

// Create validation schema with translations
function createLabelSchema(t: (key: string) => string) {
  return z.object({
    name: z
      .string()
      .min(1, t('validation.nameRequired'))
      .max(50, t('validation.nameTooLong')),
  });
}

interface AddLabelModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export function AddLabelModal({ onClose, onSuccess }: AddLabelModalProps) {
  const t = useTranslations('email');
  const [selectedColor, setSelectedColor] = useState<LabelColorValue>(
    labelColorKeys[0].value
  );
  const createLabel = useCreateEmailLabel();

  const labelSchema = createLabelSchema(t);

  // Build label colors with translated names
  const labelColors = useMemo(
    () =>
      labelColorKeys.map((color) => ({
        name: t(`labels.colors.${color.key}`),
        value: color.value,
      })),
    [t]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<LabelFormData>({
    resolver: zodResolver(labelSchema),
    defaultValues: {
      name: '',
    },
  });

  const nameValue = watch('name');

  const onSubmit = async (data: LabelFormData) => {
    try {
      await createLabel.mutateAsync({
        name: data.name,
        color: selectedColor,
      });
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Error creating label:', error);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          {t('labels.createLabel')}
        </h2>
        <ActionIcon
          variant="text"
          size="sm"
          onClick={onClose}
          title={t('common.close')}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
          <div className="flex flex-wrap gap-2">
            {labelColors.map((color) => (
              <button
                key={color.value}
                type="button"
                onClick={() => setSelectedColor(color.value)}
                className={cn(
                  'h-8 w-8 rounded-full transition-all',
                  color.value,
                  selectedColor === color.value
                    ? 'ring-2 ring-primary ring-offset-2'
                    : 'hover:scale-110'
                )}
                title={color.name}
              />
            ))}
          </div>
        </div>

        {/* Preview */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            {t('labels.preview')}
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
            <span className={cn('h-3 w-3 rounded-full', selectedColor)} />
            <span className="text-sm text-gray-700">
              {nameValue || t('labels.previewDefault')}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            color="primary"
            type="submit"
            isLoading={createLabel.isPending}
          >
            {t('common.create')}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AddLabelModal;
