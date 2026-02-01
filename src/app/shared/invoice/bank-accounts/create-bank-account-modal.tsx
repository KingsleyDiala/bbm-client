'use client';

import { useForm, Controller } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { PiX } from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  useCreateBankAccountPreset,
  useUpdateBankAccountPreset,
} from '@/hooks/api/use-bank-account-presets';
import {
  BankAccountPreset,
  CreateBankAccountPresetRequest,
} from '@/data/api/helper/standalone/bank-account-preset-data';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useStackedModal } from '../../modal-views/modal-stack';

// IBAN length by country code (most common European countries)
const IBAN_LENGTHS: Record<string, number> = {
  DE: 22, // Germany
  AT: 20, // Austria
  CH: 21, // Switzerland
  FR: 27, // France
  IT: 27, // Italy
  ES: 24, // Spain
  NL: 18, // Netherlands
  BE: 16, // Belgium
  LU: 20, // Luxembourg
  PL: 28, // Poland
  PT: 25, // Portugal
  GB: 22, // United Kingdom
  IE: 22, // Ireland
  DK: 18, // Denmark
  SE: 24, // Sweden
  NO: 15, // Norway
  FI: 18, // Finland
  CZ: 24, // Czech Republic
  HU: 28, // Hungary
  RO: 24, // Romania
  BG: 22, // Bulgaria
  HR: 21, // Croatia
  SK: 24, // Slovakia
  SI: 19, // Slovenia
  LT: 20, // Lithuania
  LV: 21, // Latvia
  EE: 20, // Estonia
  GR: 27, // Greece
  CY: 28, // Cyprus
  MT: 31, // Malta
};

/**
 * Validates an IBAN using the ISO 7064 Mod 97-10 algorithm
 * @param iban - The IBAN to validate (with or without spaces)
 * @returns Object with isValid flag and error key for translation
 */
function validateIban(iban: string): { isValid: boolean; errorKey?: string } {
  // Remove spaces and convert to uppercase
  const cleanIban = iban.replace(/\s/g, '').toUpperCase();

  // Check minimum length
  if (cleanIban.length < 15) {
    return { isValid: false, errorKey: 'bankAccounts.ibanTooShort' };
  }

  // Check maximum length
  if (cleanIban.length > 34) {
    return { isValid: false, errorKey: 'bankAccounts.ibanTooLong' };
  }

  // Check format: 2 letters (country) + 2 digits (check) + alphanumeric (BBAN)
  const ibanRegex = /^[A-Z]{2}[0-9]{2}[A-Z0-9]+$/;
  if (!ibanRegex.test(cleanIban)) {
    return { isValid: false, errorKey: 'bankAccounts.ibanInvalidFormat' };
  }

  // Extract country code
  const countryCode = cleanIban.substring(0, 2);

  // Check country-specific length if we know it
  const expectedLength = IBAN_LENGTHS[countryCode];
  if (expectedLength && cleanIban.length !== expectedLength) {
    return { isValid: false, errorKey: 'bankAccounts.ibanInvalidLength' };
  }

  // Validate checksum using ISO 7064 Mod 97-10 algorithm
  // Move first 4 characters to end
  const rearranged = cleanIban.substring(4) + cleanIban.substring(0, 4);

  // Replace letters with numbers (A=10, B=11, ..., Z=35)
  let numericString = '';
  for (const char of rearranged) {
    if (char >= 'A' && char <= 'Z') {
      numericString += (char.charCodeAt(0) - 55).toString();
    } else {
      numericString += char;
    }
  }

  // Calculate mod 97 (handle large numbers by processing in chunks)
  let remainder = 0;
  for (let i = 0; i < numericString.length; i++) {
    remainder = (remainder * 10 + parseInt(numericString[i], 10)) % 97;
  }

  if (remainder !== 1) {
    return { isValid: false, errorKey: 'bankAccounts.ibanInvalidChecksum' };
  }

  return { isValid: true };
}

/**
 * Validates a BIC (Bank Identifier Code) / SWIFT code
 * Format: 4 letters (bank) + 2 letters (country) + 2 alphanumeric (location) + optional 3 alphanumeric (branch)
 * @param bic - The BIC to validate
 * @returns Object with isValid flag and error key for translation
 */
function validateBic(bic: string): { isValid: boolean; errorKey?: string } {
  // BIC is optional, so empty is valid
  if (!bic || bic.trim() === '') {
    return { isValid: true };
  }

  // Remove spaces and convert to uppercase
  const cleanBic = bic.replace(/\s/g, '').toUpperCase();

  // BIC must be 8 or 11 characters
  if (cleanBic.length !== 8 && cleanBic.length !== 11) {
    return { isValid: false, errorKey: 'bankAccounts.bicInvalidLength' };
  }

  // BIC format: AAAA CC LL [BBB]
  // AAAA = Bank code (4 letters)
  // CC = Country code (2 letters)
  // LL = Location code (2 alphanumeric)
  // BBB = Branch code (3 alphanumeric, optional)
  const bicRegex = /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/;
  if (!bicRegex.test(cleanBic)) {
    return { isValid: false, errorKey: 'bankAccounts.bicInvalidFormat' };
  }

  return { isValid: true };
}

interface PresetFormData {
  name: string;
  bank_name: string;
  iban: string;
  bic: string;
  account_holder: string;
}

interface CreateBankAccountModalProps {
  businessId: string;
  preset?: BankAccountPreset; // If provided, edit mode
  onSuccess?: () => void;
}

export default function CreateBankAccountModal({
  businessId,
  preset,
  onSuccess,
}: CreateBankAccountModalProps) {
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');

  const isEditMode = !!preset;

  const createPreset = useCreateBankAccountPreset();
  const updatePreset = useUpdateBankAccountPreset();

  const isSubmitting = createPreset.isPending || updatePreset.isPending;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PresetFormData>({
    defaultValues: {
      name: preset?.name || '',
      bank_name: preset?.bank_name || '',
      iban: preset?.iban || '',
      bic: preset?.bic || '',
      account_holder: preset?.account_holder || '',
    },
  });

  // Format IBAN as user types (add spaces every 4 characters)
  const formatIban = (value: string) => {
    // Remove all non-alphanumeric characters
    const cleaned = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    // Add space every 4 characters
    return cleaned.replace(/(.{4})/g, '$1 ').trim();
  };

  // Remove formatting for storage
  const cleanIban = (value: string) => {
    return value.replace(/\s/g, '').toUpperCase();
  };

  const onSubmit = async (data: PresetFormData) => {
    try {
      const cleanedIban = cleanIban(data.iban);

      if (isEditMode && preset) {
        await updatePreset.mutateAsync({
          presetId: preset.id,
          data: {
            business_id: businessId,
            name: data.name,
            bank_name: data.bank_name,
            iban: cleanedIban,
            bic: data.bic || null,
            account_holder: data.account_holder,
          },
        });
        toast.success(t('bankAccounts.updateSuccess'));
      } else {
        const createData: CreateBankAccountPresetRequest = {
          business_id: businessId,
          name: data.name,
          bank_name: data.bank_name,
          iban: cleanedIban,
          bic: data.bic || null,
          account_holder: data.account_holder,
        };
        await createPreset.mutateAsync(createData);
        toast.success(t('bankAccounts.createSuccess'));
      }
      onSuccess?.();
      closeModal();
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage = error.response?.data?.message || t('bankAccounts.error');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = t('bankAccounts.error');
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
            {isEditMode
              ? t('bankAccounts.editAccount')
              : t('bankAccounts.addAccount')}
          </Title>
          <Text className="mt-1 text-sm text-gray-500">
            {isEditMode
              ? t('bankAccounts.editDescription')
              : t('bankAccounts.createDescription')}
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
              label={`${t('bankAccounts.name')} *`}
              placeholder={t('bankAccounts.namePlaceholder')}
              error={errors.name?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="bank_name"
          control={control}
          rules={{ required: t('validation.required') }}
          render={({ field }) => (
            <Input
              color="primary"
              label={`${t('bankAccounts.bankName')} *`}
              placeholder={t('bankAccounts.bankNamePlaceholder')}
              error={errors.bank_name?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="iban"
          control={control}
          rules={{
            required: t('validation.required'),
            validate: (value) => {
              const result = validateIban(value);
              if (!result.isValid && result.errorKey) {
                return t(result.errorKey);
              }
              return true;
            },
          }}
          render={({ field: { onChange, value, ...rest } }) => (
            <Input
              color="primary"
              label={`${t('bankAccounts.iban')} *`}
              placeholder={t('bankAccounts.ibanPlaceholder')}
              error={errors.iban?.message}
              value={formatIban(value)}
              onChange={(e) => onChange(e.target.value)}
              {...rest}
            />
          )}
        />

        <Controller
          name="bic"
          control={control}
          rules={{
            validate: (value) => {
              const result = validateBic(value);
              if (!result.isValid && result.errorKey) {
                return t(result.errorKey);
              }
              return true;
            },
          }}
          render={({ field: { onChange, value, ...rest } }) => (
            <Input
              color="primary"
              label={t('bankAccounts.bic')}
              placeholder={t('bankAccounts.bicPlaceholder')}
              error={errors.bic?.message}
              value={value?.toUpperCase() || ''}
              onChange={(e) => onChange(e.target.value.toUpperCase())}
              {...rest}
            />
          )}
        />

        <Controller
          name="account_holder"
          control={control}
          rules={{ required: t('validation.required') }}
          render={({ field }) => (
            <Input
              color="primary"
              label={`${t('bankAccounts.accountHolder')} *`}
              placeholder={t('bankAccounts.accountHolderPlaceholder')}
              error={errors.account_holder?.message}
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
            {isEditMode ? tForms('save') : t('bankAccounts.addAccount')}
          </Button>
        </div>
      </form>
    </div>
  );
}
