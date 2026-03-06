'use client';

import { useForm, Controller } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { PiX } from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PhoneNumber } from '@/components/ui/phone-input';
import { Textarea } from '@/components/ui/textarea';
import { ActionIcon } from '@/components/ui/action-icon';
import { formatPhoneForApi } from '@/utils/format-phone';
import {
  useCreateSenderPreset,
  useUpdateSenderPreset,
} from '@/hooks/api/use-sender-presets';
import {
  SenderPreset,
  CreateSenderPresetRequest,
} from '@/data/api/helper/standalone/sender-preset-data';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useStackedModal } from '../../modal-views/modal-stack';

interface PresetFormData {
  name: string;
  sender_name: string;
  phone: string;
  address: string;
}

interface CreateSenderPresetModalProps {
  preset?: SenderPreset; // If provided, edit mode
  onSuccess?: () => void;
}

export default function CreateSenderPresetModal({
  preset,
  onSuccess,
}: CreateSenderPresetModalProps) {
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');

  const isEditMode = !!preset;

  const createPreset = useCreateSenderPreset();
  const updatePreset = useUpdateSenderPreset();

  const isSubmitting = createPreset.isPending || updatePreset.isPending;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PresetFormData>({
    defaultValues: {
      name: preset?.name || '',
      sender_name: preset?.sender_name || '',
      phone: preset?.phone || '',
      address: preset?.address || '',
    },
  });

  const onSubmit = async (data: PresetFormData) => {
    try {
      const formattedPhone = data.phone
        ? formatPhoneForApi(data.phone) || null
        : null;

      if (isEditMode && preset) {
        await updatePreset.mutateAsync({
          presetId: preset.id,
          data: {
            name: data.name,
            sender_name: data.sender_name,
            phone: formattedPhone,
            address: data.address,
          },
        });
        toast.success(t('senderPresets.updateSuccess'));
      } else {
        const createData: CreateSenderPresetRequest = {
          name: data.name,
          sender_name: data.sender_name,
          phone: formattedPhone,
          address: data.address,
        };
        await createPreset.mutateAsync(createData);
        toast.success(t('senderPresets.createSuccess'));
      }
      onSuccess?.();
      closeModal();
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message || t('senderPresets.error');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = t('senderPresets.error');
      }

      showError(errorMessage, {
        title: t('error'),
        primaryButtonText: tForms('close'),
      });
    }
  };

  return (
    <div className="m-auto w-full">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <Title as="h3" className="text-lg font-semibold">
            {isEditMode ? t('senderPresets.edit') : t('senderPresets.create')}
          </Title>
          <Text className="mt-1 text-sm text-gray-500">
            {isEditMode
              ? t('senderPresets.editDescription')
              : t('senderPresets.createDescription')}
          </Text>
        </div>
        <ActionIcon
          size="sm"
          variant="text"
          onClick={closeModal}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Controller
          name="name"
          control={control}
          rules={{ required: t('validation.required') }}
          render={({ field }) => (
            <Input
              color="primary"
              label={`${t('senderPresets.name')} *`}
              placeholder={t('senderPresets.namePlaceholder')}
              error={errors.name?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="sender_name"
          control={control}
          rules={{ required: t('validation.required') }}
          render={({ field }) => (
            <Input
              color="primary"
              label={`${t('senderPresets.senderName')} *`}
              placeholder={t('senderPresets.senderNamePlaceholder')}
              error={errors.sender_name?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="phone"
          control={control}
          render={({ field: { value, onChange } }) => (
            <PhoneNumber
              color="primary"
              label={t('senderPresets.phone')}
              country="de"
              value={value}
              onChange={onChange}
            />
          )}
        />

        <Controller
          name="address"
          control={control}
          rules={{ required: t('validation.required') }}
          render={({ field }) => (
            <Textarea
              color="primary"
              label={`${t('senderPresets.address')} *`}
              placeholder={t('senderPresets.addressPlaceholder')}
              rows={3}
              error={errors.address?.message}
              {...field}
            />
          )}
        />

        {/* Footer Buttons */}
        <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
          <Button type="button" variant="outline" onClick={closeModal}>
            {t('cancel')}
          </Button>
          <Button type="submit" color="primary" isLoading={isSubmitting}>
            {isEditMode ? tForms('save') : t('senderPresets.create')}
          </Button>
        </div>
      </form>
    </div>
  );
}
