'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import SwitchComponent from '@/components/ui/switch-component';
import { ActionIcon } from '@/components/ui/action-icon';
import { Title } from '@/components/ui/text';
import { TRetentionConfig } from '@/data/api/helper/retention';
import { useUpdateRetentionConfig } from '@/hooks/api/use-retention';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { PiInfo, PiXBold } from 'react-icons/pi';
import { Tooltip } from 'rizzui';

interface EditConfigModalProps {
  config: TRetentionConfig;
}

export default function EditConfigModal({ config }: EditConfigModalProps) {
  const t = useTranslations('retention');
  const { closeModal } = useStackedModal();
  const updateConfig = useUpdateRetentionConfig();

  // Create validation schema dynamically based on min_retention_days
  const formSchema = z.object({
    soft_delete_days: z
      .number()
      .min(1, t('validation.softDeleteDaysMin'))
      .max(3650, t('validation.softDeleteDaysMax'))
      .refine(
        (val) => val >= config.min_retention_days,
        t('validation.softDeleteDaysBelowMin')
      ),
    allow_hard_delete: z.boolean(),
    requires_anonymization: z.boolean(),
    legal_basis: z.string().optional(),
  });

  type FormValues = z.infer<typeof formSchema>;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      soft_delete_days: config.soft_delete_days,
      allow_hard_delete: config.allow_hard_delete,
      requires_anonymization: config.requires_anonymization,
      legal_basis: config.legal_basis || '',
    },
  });

  // Reset form when config changes
  useEffect(() => {
    reset({
      soft_delete_days: config.soft_delete_days,
      allow_hard_delete: config.allow_hard_delete,
      requires_anonymization: config.requires_anonymization,
      legal_basis: config.legal_basis || '',
    });
  }, [config, reset]);

  const onSubmit = async (data: FormValues) => {
    try {
      await updateConfig.mutateAsync({
        entityName: config.entity_name,
        data: {
          soft_delete_days: data.soft_delete_days,
          allow_hard_delete: data.allow_hard_delete,
          requires_anonymization: data.requires_anonymization,
        },
      });
      closeModal();
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const entityDisplayName =
    t(`entities.${config.entity_name}`) || config.display_name;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex h-full min-h-0 flex-col"
    >
      {/* Fixed Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 pb-4">
        <div>
          <Title as="h4" className="font-semibold">
            {t('editConfig.title')}
          </Title>
          <p className="mt-1 text-sm text-gray-500">
            {t('editConfig.subtitle', { entity: entityDisplayName })}
          </p>
        </div>
        <ActionIcon size="sm" variant="text" onClick={closeModal}>
          <PiXBold className="h-auto w-5" />
        </ActionIcon>
      </div>

      {/* Scrollable Body */}
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto py-4">
        {/* Soft Delete Days */}
        <div>
          <div className="flex items-center gap-2">
            <label className="block text-sm font-medium text-gray-700">
              {t('editConfig.softDeleteDays')}
            </label>
            <Tooltip
              content={() => t('tooltips.softDeleteDays')}
              placement="top"
              className="z-[9999]"
            >
              <ActionIcon
                variant="text"
                size="sm"
                className="h-5 w-5 cursor-help text-gray-400"
              >
                <PiInfo className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          </div>
          <Controller
            name="soft_delete_days"
            control={control}
            render={({ field }) => (
              <Input
                color="primary"
                type="number"
                min={config.min_retention_days || 1}
                max={3650}
                {...field}
                onChange={(e) => field.onChange(parseInt(e.target.value, 10))}
                className="mt-1"
                error={errors.soft_delete_days?.message}
              />
            )}
          />
          <p className="mt-1 text-xs text-gray-500">
            {t('editConfig.softDeleteDaysHelp')}
          </p>
          {errors.soft_delete_days && (
            <p className="mt-1 text-xs text-red-500">
              {errors.soft_delete_days.message}
            </p>
          )}
        </div>

        {/* Min Retention Days (read-only info) */}
        {config.min_retention_days > 0 && (
          <div className="rounded-lg bg-amber-50 p-4">
            <div className="flex items-center gap-2">
              <PiInfo className="h-5 w-5 text-amber-600" />
              <span className="text-sm font-medium text-amber-800">
                {t('editConfig.minRetentionDays')}:{' '}
                {t('editConfig.minRetentionDaysValue', {
                  count: config.min_retention_days,
                })}
              </span>
            </div>
            <p className="mt-1 text-xs text-amber-700">
              {t('editConfig.minRetentionDaysHelp')}
            </p>
            {config.legal_basis && (
              <p className="mt-2 text-xs text-amber-600">
                {t('editConfig.legalBasis')}: {config.legal_basis}
              </p>
            )}
          </div>
        )}

        {/* Allow Hard Delete */}
        <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">
                {t('editConfig.allowHardDelete')}
              </span>
              <Tooltip
                content={() => t('tooltips.allowHardDelete')}
                placement="top"
                className="z-[9999]"
              >
                <ActionIcon
                  variant="text"
                  size="sm"
                  className="h-5 w-5 cursor-help text-gray-400"
                >
                  <PiInfo className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {t('editConfig.allowHardDeleteHelp')}
            </p>
          </div>
          <Controller
            name="allow_hard_delete"
            control={control}
            render={({ field }) => (
              <SwitchComponent
                isSelected={field.value}
                onValueChange={field.onChange}
              />
            )}
          />
        </div>

        {/* Requires Anonymization */}
        <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">
                {t('editConfig.requiresAnonymization')}
              </span>
              <Tooltip
                content={() => t('tooltips.requiresAnonymization')}
                placement="top"
                className="z-[9999]"
              >
                <ActionIcon
                  variant="text"
                  size="sm"
                  className="h-5 w-5 cursor-help text-gray-400"
                >
                  <PiInfo className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {t('editConfig.requiresAnonymizationHelp')}
            </p>
          </div>
          <Controller
            name="requires_anonymization"
            control={control}
            render={({ field }) => (
              <SwitchComponent
                isSelected={field.value}
                onValueChange={field.onChange}
              />
            )}
          />
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="flex shrink-0 items-center justify-end gap-4 border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={closeModal} disabled={isSubmitting}>
          {t('actions.cancel')}
        </Button>
        <Button
          type="submit"
          color="primary"
          isLoading={isSubmitting || updateConfig.isLoading}
        >
          {t('actions.save')}
        </Button>
      </div>
    </form>
  );
}
