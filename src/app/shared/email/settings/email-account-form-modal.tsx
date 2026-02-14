'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Text, Switch, Password } from 'rizzui';
import { Spinner } from '@heroui/react';
import { motion, AnimatePresence } from 'framer-motion';
import cn from '@/utils/class-names';
import SelectDropdown from '@/components/ui/select-dropdown';
import {
  useCreateEmailAccount,
  useUpdateEmailAccount,
  useTestEmailConnectionWithCredentials,
} from '@/hooks/api/use-email-accounts';
import {
  TEmailAccount,
  TEmailProvider,
  TCreateEmailAccountData,
} from '@/data/api/email';
import {
  PiEnvelope,
  PiPlugs,
  PiCheckCircle,
  PiWarningCircle,
  PiInfo,
  PiCaretRight,
  PiCaretLeft,
  PiGear,
  PiLock,
  PiCheck,
  PiHardDrives,
} from 'react-icons/pi';

// Provider options with default ports and SSL settings
interface ProviderConfig {
  value: TEmailProvider;
  name: string;
  imapPort: number;
  smtpPort: number;
  imapHost?: string;
  smtpHost?: string;
  /** If true, server settings are pre-configured and should be read-only */
  isKnown?: boolean;
  /** Default IMAP SSL setting for this provider */
  imapSsl?: boolean;
  /** Default SMTP SSL setting for this provider */
  smtpSsl?: boolean;
}

const providerOptions: ProviderConfig[] = [
  { value: 'IMAP', name: 'IMAP/SMTP', imapPort: 993, smtpPort: 587 },
  // TODO: Re-enable when OAuth login is implemented
  // {
  //   value: 'GMAIL',
  //   name: 'Gmail',
  //   imapPort: 993,
  //   smtpPort: 587,
  //   imapHost: 'imap.gmail.com',
  //   smtpHost: 'smtp.gmail.com',
  //   isKnown: true,
  //   imapSsl: true,
  //   smtpSsl: false, // Gmail 587 uses STARTTLS
  // },
  // {
  //   value: 'OUTLOOK',
  //   name: 'Outlook/Office 365',
  //   imapPort: 993,
  //   smtpPort: 587,
  //   imapHost: 'outlook.office365.com',
  //   smtpHost: 'smtp.office365.com',
  //   isKnown: true,
  //   imapSsl: true,
  //   smtpSsl: false, // Outlook 587 uses STARTTLS
  // },
];

/** Check if a provider has pre-configured server settings */
function isKnownProvider(provider: TEmailProvider): boolean {
  return providerOptions.find((p) => p.value === provider)?.isKnown === true;
}

// Convert to select options format
const providerSelectOptions = providerOptions.map((p) => ({
  value: p.value,
  name: p.name,
}));

// Common sync frequency options (in minutes)
const syncFrequencyValues = ['5', '10', '15', '30', '60'];

// Step configuration
const STEPS = [
  { id: 1, icon: PiEnvelope, key: 'step1' },
  { id: 2, icon: PiHardDrives, key: 'step2' },
  { id: 3, icon: PiLock, key: 'step3' },
  { id: 4, icon: PiCheck, key: 'step4' },
] as const;

interface EmailAccountFormModalProps {
  account?: TEmailAccount | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export function EmailAccountFormModal({
  account,
  onClose,
  onSuccess,
}: EmailAccountFormModalProps) {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');

  const isEditMode = !!account;
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(0);

  // Validation schema with translations
  const formSchema = useMemo(
    () =>
      z.object({
        name: z.string().optional(),
        email: z
          .string()
          .min(1, t('validation.recipientRequired'))
          .email(t('validation.invalidEmail')),
        provider: z.enum(['IMAP', 'GMAIL', 'OUTLOOK', 'SMTP'] as const),
        imap_host: z
          .string()
          .min(1, t('accountForm.validation.imapHostRequired')),
        imap_port: z.coerce
          .number()
          .min(1, t('accountForm.validation.portRequired'))
          .max(65535, t('accountForm.validation.portInvalid')),
        smtp_host: z
          .string()
          .min(1, t('accountForm.validation.smtpHostRequired')),
        smtp_port: z.coerce
          .number()
          .min(1, t('accountForm.validation.portRequired'))
          .max(65535, t('accountForm.validation.portInvalid')),
        username: z
          .string()
          .min(1, t('accountForm.validation.usernameRequired')),
        password: isEditMode
          ? z.string().optional()
          : z.string().min(1, t('accountForm.validation.passwordRequired')),
        // Separate SSL settings for IMAP and SMTP
        imap_ssl: z.boolean().default(true),
        smtp_ssl: z.boolean().default(false), // Port 587 typically uses STARTTLS, not implicit SSL
        sync_frequency: z.string().default('5'),
      }),
    [t, isEditMode]
  );

  type FormValues = z.infer<typeof formSchema>;

  // Mutations
  const createAccount = useCreateEmailAccount();
  const updateAccount = useUpdateEmailAccount();
  const testConnection = useTestEmailConnectionWithCredentials();

  // Connection test state
  const [connectionStatus, setConnectionStatus] = useState<{
    tested: boolean;
    imap_connected?: boolean;
    smtp_connected?: boolean;
    errors?: string[];
  }>({ tested: false });

  // Form setup
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: account?.name || '',
      email: account?.email || '',
      provider: account?.provider || 'IMAP',
      imap_host: '',
      imap_port: 993,
      smtp_host: '',
      smtp_port: 587,
      username: account?.email || '',
      password: '',
      // Default: IMAP uses SSL (port 993), SMTP uses STARTTLS (port 587)
      imap_ssl: true,
      smtp_ssl: false,
      sync_frequency: '5',
    },
  });

  const watchProvider = watch('provider');
  const watchValues = watch();

  // Sync frequency options with translations
  const syncFrequencyOptions = useMemo(
    () =>
      syncFrequencyValues.map((value) => ({
        value,
        name: t('accountForm.syncFrequencyMinutes', { minutes: value }),
      })),
    [t]
  );

  // Check if the currently selected provider has pre-configured servers
  const knownProvider = isKnownProvider(watchProvider);

  // Handle provider change - auto-fill host/port/SSL for known providers
  const handleProviderChange = useCallback(
    (provider: TEmailProvider) => {
      const providerConfig = providerOptions.find((p) => p.value === provider);
      if (providerConfig) {
        setValue('imap_port', providerConfig.imapPort);
        setValue('smtp_port', providerConfig.smtpPort);
        if (providerConfig.imapHost) {
          setValue('imap_host', providerConfig.imapHost);
        }
        if (providerConfig.smtpHost) {
          setValue('smtp_host', providerConfig.smtpHost);
        }
        // Auto-set SSL for known providers
        if (providerConfig.imapSsl !== undefined) {
          setValue('imap_ssl', providerConfig.imapSsl);
        }
        if (providerConfig.smtpSsl !== undefined) {
          setValue('smtp_ssl', providerConfig.smtpSsl);
        }
      }
      // Reset connection status when provider changes
      setConnectionStatus({ tested: false });
    },
    [setValue]
  );

  // Step validation fields
  const stepFields: Record<number, (keyof FormValues)[]> = {
    1: ['email', 'provider', 'name'],
    2: ['imap_host', 'imap_port', 'smtp_host', 'smtp_port'],
    3: ['username', 'password', 'imap_ssl', 'smtp_ssl'],
    4: ['sync_frequency'],
  };

  // Validate current step before proceeding
  const validateStep = useCallback(
    async (step: number): Promise<boolean> => {
      const fields = stepFields[step];
      if (!fields) return true;
      const result = await trigger(fields);
      return result;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trigger]
  );

  // Navigate to next step (skip step 2 for known providers)
  const nextStep = useCallback(async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < STEPS.length) {
      setDirection(1);
      // Skip step 2 for known providers (server settings are auto-configured)
      if (currentStep === 1 && knownProvider) {
        setCurrentStep(3);
      } else {
        setCurrentStep((prev) => prev + 1);
      }
    }
  }, [currentStep, validateStep, knownProvider]);

  // Navigate to previous step (skip step 2 for known providers)
  const prevStep = useCallback(() => {
    if (currentStep > 1) {
      setDirection(-1);
      // Skip step 2 for known providers
      if (currentStep === 3 && knownProvider) {
        setCurrentStep(1);
      } else {
        setCurrentStep((prev) => prev - 1);
      }
    }
  }, [currentStep, knownProvider]);

  // Test connection before saving
  const handleTestConnection = useCallback(async () => {
    const values = getValues();

    const testData: TCreateEmailAccountData = {
      email: values.email,
      name: values.name,
      provider: values.provider,
      imap_host: values.imap_host,
      imap_port: values.imap_port,
      smtp_host: values.smtp_host,
      smtp_port: values.smtp_port,
      username: values.username,
      password: values.password,
      // Use separate SSL settings
      imap_ssl: values.imap_ssl,
      smtp_ssl: values.smtp_ssl,
    };

    try {
      const result = await testConnection.mutateAsync(testData);
      setConnectionStatus({
        tested: true,
        imap_connected: result?.imap_connected,
        smtp_connected: result?.smtp_connected,
        errors: result?.errors,
      });
    } catch {
      setConnectionStatus({
        tested: true,
        imap_connected: false,
        smtp_connected: false,
      });
    }
  }, [getValues, testConnection]);

  // Handle form submission
  const onSubmit = async (data: FormValues) => {
    const accountData: TCreateEmailAccountData = {
      email: data.email,
      name: data.name,
      provider: data.provider,
      imap_host: data.imap_host,
      imap_port: data.imap_port,
      smtp_host: data.smtp_host,
      smtp_port: data.smtp_port,
      username: data.username,
      password: data.password || undefined,
      // Use separate SSL settings
      imap_ssl: data.imap_ssl,
      smtp_ssl: data.smtp_ssl,
    };

    try {
      if (isEditMode && account) {
        await updateAccount.mutateAsync({
          id: account.id,
          data: {
            name: data.name,
            imap_host: data.imap_host,
            imap_port: data.imap_port,
            smtp_host: data.smtp_host,
            smtp_port: data.smtp_port,
            username: data.username,
            password: data.password || undefined,
            // Use separate SSL settings
            imap_ssl: data.imap_ssl,
            smtp_ssl: data.smtp_ssl,
          },
        });
      } else {
        await createAccount.mutateAsync(accountData);
      }
      onSuccess?.();
      onClose();
    } catch {
      // Error is handled by the mutation's onError
    }
  };

  // Animation variants
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir < 0 ? 300 : -300,
      opacity: 0,
    }),
  };

  // Get provider display name
  const providerName = useMemo(() => {
    return (
      providerOptions.find((p) => p.value === watchValues.provider)?.name ||
      watchValues.provider
    );
  }, [watchValues.provider]);

  return (
    <div className="max-h-[85vh] overflow-y-auto">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3 sm:mb-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 sm:h-10 sm:w-10">
          <PiEnvelope className="h-4 w-4 text-primary sm:h-5 sm:w-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-gray-900 sm:text-lg">
            {isEditMode
              ? t('settings.accounts.editAccount')
              : t('settings.accounts.addAccount')}
          </h2>
          <p className="text-xs text-gray-500 sm:text-sm">
            {t('accountForm.wizard.step', {
              current: currentStep,
              total: STEPS.length,
            })}
          </p>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="mb-4 sm:mb-6">
        <div className="flex items-center justify-between">
          {STEPS.map((step, index) => {
            const StepIcon = step.icon;
            // Step 2 is auto-completed for known providers
            const isAutoCompleted = step.id === 2 && knownProvider;
            const isCompleted = currentStep > step.id || isAutoCompleted;
            const isCurrent = currentStep === step.id;
            // Step 2 is skipped for known providers — don't show as current
            const isSkipped = step.id === 2 && knownProvider;

            return (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-300 sm:h-10 sm:w-10',
                      isCompleted && 'border-primary bg-primary text-gray-0',
                      isCurrent &&
                        !isSkipped &&
                        'border-primary bg-primary/10 text-primary',
                      !isCompleted &&
                        !isCurrent &&
                        'border-gray-300 bg-gray-100 text-gray-400'
                    )}
                  >
                    {isCompleted ? (
                      <PiCheck className="h-4 w-4 sm:h-5 sm:w-5" />
                    ) : (
                      <StepIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                    )}
                  </div>
                  <span
                    className={cn(
                      'mt-1 hidden text-xs font-medium sm:mt-2 sm:block',
                      isCurrent && !isSkipped
                        ? 'text-primary'
                        : 'text-gray-500'
                    )}
                  >
                    {isAutoCompleted
                      ? t('accountForm.wizard.step2AutoConfigured')
                      : t(`accountForm.wizard.step${step.id}Title`)}
                  </span>
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={cn(
                      'mx-1 h-0.5 w-6 transition-all duration-300 sm:mx-2 sm:w-12 md:w-16',
                      isCompleted ? 'bg-primary' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Step Content with Animation */}
        <div className="relative min-h-[320px] overflow-hidden sm:min-h-[340px]">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: 'spring', stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
              }}
            >
              {/* Step 1: Account Setup */}
              {currentStep === 1 && (
                <div className="space-y-4 sm:space-y-5">
                  <div className="mb-4 text-center sm:mb-6">
                    <Text className="text-xs text-gray-500 sm:text-sm">
                      {t('accountForm.wizard.step1Description')}
                    </Text>
                  </div>

                  {/* Provider Selection */}
                  <Controller
                    name="provider"
                    control={control}
                    render={({ field }) => (
                      <SelectDropdown
                        label={t('accountForm.provider')}
                        name="provider"
                        options={providerSelectOptions}
                        value={field.value}
                        onChange={(value) => {
                          const provider = value as TEmailProvider;
                          field.onChange(provider);
                          handleProviderChange(provider);
                        }}
                        returnType="string"
                        errorMessage={errors.provider?.message}
                        isDisabled={isEditMode}
                      />
                    )}
                  />

                  {/* Display Name */}
                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <Input
                        color="primary"
                        label={t('accountForm.displayName')}
                        placeholder={t('accountForm.displayNamePlaceholder')}
                        {...field}
                        error={errors.name?.message}
                      />
                    )}
                  />

                  {/* Email Address */}
                  <Controller
                    name="email"
                    control={control}
                    render={({ field }) => (
                      <Input
                        color="primary"
                        label={t('accountForm.emailAddress')}
                        placeholder="email@example.com"
                        type="email"
                        {...field}
                        error={errors.email?.message}
                        disabled={isEditMode}
                      />
                    )}
                  />
                </div>
              )}

              {/* Step 2: Server Settings */}
              {currentStep === 2 && (
                <div className="space-y-4 sm:space-y-5">
                  <div className="mb-4 text-center sm:mb-6">
                    <Text className="text-xs text-gray-500 sm:text-sm">
                      {t('accountForm.wizard.step2Description')}
                    </Text>
                  </div>

                  {/* Auto-configured banner for known providers */}
                  {knownProvider && (
                    <div className="flex items-start gap-2 rounded-md bg-green-50 p-2 text-xs text-green-700 sm:p-3 sm:text-sm">
                      <PiCheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                      <span>
                        {t('accountForm.serverAutoConfigured', {
                          provider: providerName,
                        })}
                      </span>
                    </div>
                  )}

                  {/* IMAP Settings */}
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
                    <div className="mb-3 flex items-center gap-2 sm:mb-4">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 sm:h-8 sm:w-8">
                        <PiHardDrives className="h-3.5 w-3.5 text-blue-600 sm:h-4 sm:w-4" />
                      </div>
                      <Text className="text-sm font-medium text-gray-700 sm:text-base">
                        {t('accountForm.wizard.incomingMail')}
                      </Text>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                      <div className="sm:col-span-2">
                        <Controller
                          name="imap_host"
                          control={control}
                          render={({ field }) => (
                            <Input
                              color="primary"
                              label={t('accountForm.wizard.serverHost')}
                              placeholder="imap.example.com"
                              {...field}
                              error={errors.imap_host?.message}
                              disabled={knownProvider}
                            />
                          )}
                        />
                      </div>

                      <Controller
                        name="imap_port"
                        control={control}
                        render={({ field }) => (
                          <Input
                            color="primary"
                            label={t('accountForm.wizard.serverPort')}
                            placeholder="993"
                            type="number"
                            {...field}
                            value={field.value?.toString() || ''}
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value) || 0)
                            }
                            error={errors.imap_port?.message}
                            disabled={knownProvider}
                          />
                        )}
                      />
                    </div>
                  </div>

                  {/* SMTP Settings */}
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
                    <div className="mb-3 flex items-center gap-2 sm:mb-4">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100 sm:h-8 sm:w-8">
                        <PiHardDrives className="h-3.5 w-3.5 text-green-600 sm:h-4 sm:w-4" />
                      </div>
                      <Text className="text-sm font-medium text-gray-700 sm:text-base">
                        {t('accountForm.wizard.outgoingMail')}
                      </Text>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                      <div className="sm:col-span-2">
                        <Controller
                          name="smtp_host"
                          control={control}
                          render={({ field }) => (
                            <Input
                              color="primary"
                              label={t('accountForm.wizard.serverHost')}
                              placeholder="smtp.example.com"
                              {...field}
                              error={errors.smtp_host?.message}
                              disabled={knownProvider}
                            />
                          )}
                        />
                      </div>

                      <Controller
                        name="smtp_port"
                        control={control}
                        render={({ field }) => (
                          <Input
                            color="primary"
                            label={t('accountForm.wizard.serverPort')}
                            placeholder="587"
                            type="number"
                            {...field}
                            value={field.value?.toString() || ''}
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value) || 0)
                            }
                            error={errors.smtp_port?.message}
                            disabled={knownProvider}
                          />
                        )}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Authentication */}
              {currentStep === 3 && (
                <div className="space-y-4 sm:space-y-5">
                  <div className="mb-4 text-center sm:mb-6">
                    <Text className="text-xs text-gray-500 sm:text-sm">
                      {t('accountForm.wizard.step3Description')}
                    </Text>
                  </div>

                  {/* TODO: Re-enable provider-specific hints when OAuth login is implemented */}
                  {/* {watchProvider === 'GMAIL' && (
                    <div className="flex items-start gap-2 rounded-md bg-amber-50 p-2 text-xs text-amber-800 sm:p-3 sm:text-sm">
                      <PiInfo className="mt-0.5 h-4 w-4 flex-shrink-0" />
                      <span>{t('accountForm.gmailAppPasswordHint')}</span>
                    </div>
                  )}

                  {watchProvider === 'OUTLOOK' && (
                    <div className="flex items-start gap-2 rounded-md bg-blue-50 p-2 text-xs text-blue-700 sm:p-3 sm:text-sm">
                      <PiInfo className="mt-0.5 h-4 w-4 flex-shrink-0" />
                      <span>{t('accountForm.outlookAppPasswordHint')}</span>
                    </div>
                  )} */}

                  {/* Credentials Section */}
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
                    <div className="mb-3 flex items-center gap-2 sm:mb-4">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-100 sm:h-8 sm:w-8">
                        <PiLock className="h-3.5 w-3.5 text-purple-600 sm:h-4 sm:w-4" />
                      </div>
                      <Text className="text-sm font-medium text-gray-700 sm:text-base">
                        {t('accountForm.wizard.credentials')}
                      </Text>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <Controller
                        name="username"
                        control={control}
                        render={({ field }) => (
                          <Input
                            color="primary"
                            label={t('settings.accounts.username')}
                            placeholder={t('accountForm.usernamePlaceholder')}
                            {...field}
                            error={errors.username?.message}
                          />
                        )}
                      />

                      <Controller
                        name="password"
                        control={control}
                        render={({ field }) => (
                          <Password
                            color="primary"
                            label={
                              knownProvider
                                ? t('accountForm.passwordLabelAppPassword')
                                : t('settings.accounts.password')
                            }
                            placeholder={
                              isEditMode
                                ? t('accountForm.passwordPlaceholderEdit')
                                : t('accountForm.passwordPlaceholder')
                            }
                            {...field}
                            error={errors.password?.message}
                          />
                        )}
                      />
                    </div>
                  </div>

                  {/* Security Options */}
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
                    <div className="mb-3 flex items-center gap-2 sm:mb-4">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 sm:h-8 sm:w-8">
                        <PiGear className="h-3.5 w-3.5 text-amber-600 sm:h-4 sm:w-4" />
                      </div>
                      <Text className="text-sm font-medium text-gray-700 sm:text-base">
                        {t('accountForm.wizard.securityOptions')}
                      </Text>
                    </div>

                    <div className="space-y-4">
                      {/* IMAP SSL Setting */}
                      <Controller
                        name="imap_ssl"
                        control={control}
                        render={({ field }) => (
                          <div className="flex items-center justify-between">
                            <div>
                              <Text className="text-xs font-medium text-gray-700 sm:text-sm">
                                {t('accountForm.imapSsl')}
                              </Text>
                              <Text className="text-[10px] text-gray-500 sm:text-xs">
                                {t('accountForm.imapSslDescription')}
                              </Text>
                            </div>
                            <Switch
                              color="primary"
                              checked={field.value}
                              onChange={field.onChange}
                              disabled={knownProvider}
                            />
                          </div>
                        )}
                      />

                      {/* SMTP SSL Setting */}
                      <Controller
                        name="smtp_ssl"
                        control={control}
                        render={({ field }) => (
                          <div className="flex items-center justify-between">
                            <div>
                              <Text className="text-xs font-medium text-gray-700 sm:text-sm">
                                {t('accountForm.smtpSsl')}
                              </Text>
                              <Text className="text-[10px] text-gray-500 sm:text-xs">
                                {t('accountForm.smtpSslDescription')}
                              </Text>
                            </div>
                            <Switch
                              color="primary"
                              checked={field.value}
                              onChange={field.onChange}
                              disabled={knownProvider}
                            />
                          </div>
                        )}
                      />

                      {/* SSL Configuration Hint */}
                      <div className="flex items-start gap-2 rounded-md bg-blue-50 p-2 text-xs text-blue-700">
                        <PiInfo className="mt-0.5 h-4 w-4 flex-shrink-0" />
                        <span>
                          {knownProvider
                            ? t('accountForm.sslAutoConfigured', {
                                provider: providerName,
                              })
                            : t('accountForm.sslConfigHint')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Verify & Save */}
              {currentStep === 4 && (
                <div className="space-y-4 sm:space-y-5">
                  <div className="mb-4 text-center sm:mb-6">
                    <Text className="text-xs text-gray-500 sm:text-sm">
                      {t('accountForm.wizard.step4Description')}
                    </Text>
                  </div>

                  {/* Settings Summary */}
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
                    <Text className="mb-3 text-sm font-medium text-gray-700 sm:mb-4 sm:text-base">
                      {t('accountForm.wizard.reviewSettings')}
                    </Text>

                    <div className="space-y-2 text-xs sm:space-y-3 sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">
                          {t('accountForm.provider')}
                        </span>
                        <span className="font-medium text-gray-900">
                          {providerName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">
                          {t('accountForm.emailAddress')}
                        </span>
                        <span className="truncate font-medium text-gray-900">
                          {watchValues.email}
                        </span>
                      </div>
                      {watchValues.name && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">
                            {t('accountForm.displayName')}
                          </span>
                          <span className="font-medium text-gray-900">
                            {watchValues.name}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-500">
                          {t('accountForm.wizard.imapServer')}
                        </span>
                        <span className="font-medium text-gray-900">
                          {watchValues.imap_host}:{watchValues.imap_port}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">
                          {t('accountForm.wizard.smtpServer')}
                        </span>
                        <span className="font-medium text-gray-900">
                          {watchValues.smtp_host}:{watchValues.smtp_port}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">
                          {t('accountForm.imapSslShort')}
                        </span>
                        <span className="font-medium text-gray-900">
                          {watchValues.imap_ssl
                            ? t('accountForm.wizard.sslEnabled')
                            : t('accountForm.wizard.sslDisabled')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">
                          {t('accountForm.smtpSslShort')}
                        </span>
                        <span className="font-medium text-gray-900">
                          {watchValues.smtp_ssl
                            ? t('accountForm.wizard.sslEnabled')
                            : t('accountForm.wizard.sslDisabled')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Sync Frequency */}
                  <Controller
                    name="sync_frequency"
                    control={control}
                    render={({ field }) => (
                      <SelectDropdown
                        label={t('settings.accounts.syncFrequency')}
                        name="sync_frequency"
                        options={syncFrequencyOptions}
                        value={field.value}
                        onChange={(value) => field.onChange(value as string)}
                        returnType="string"
                      />
                    )}
                  />

                  {/* Connection Test Section */}
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
                    <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <Text className="text-xs font-medium text-gray-700 sm:text-sm">
                          {t('accountForm.connectionTest')}
                        </Text>
                        <Text className="text-[10px] text-gray-500 sm:text-xs">
                          {t('accountForm.wizard.testBeforeSave')}
                        </Text>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleTestConnection}
                        disabled={testConnection.isPending}
                        className="w-full sm:w-auto"
                      >
                        {testConnection.isPending ? (
                          <>
                            <Spinner size="sm" className="me-2" />
                            {t('accountForm.testing')}
                          </>
                        ) : (
                          <>
                            <PiPlugs className="me-2 h-4 w-4" />
                            {t('settings.accounts.testConnection')}
                          </>
                        )}
                      </Button>
                    </div>

                    {connectionStatus.tested && (
                      <div className="space-y-2">
                        {/* IMAP Status */}
                        <div
                          className={cn(
                            'flex items-center gap-2 rounded-md p-2',
                            connectionStatus.imap_connected
                              ? 'bg-green-50 text-green-700'
                              : 'bg-red-50 text-red-700'
                          )}
                        >
                          {connectionStatus.imap_connected ? (
                            <PiCheckCircle className="h-4 w-4" />
                          ) : (
                            <PiWarningCircle className="h-4 w-4" />
                          )}
                          <span className="text-xs sm:text-sm">
                            IMAP:{' '}
                            {connectionStatus.imap_connected
                              ? t('settings.accounts.connectionSuccess')
                              : t('settings.accounts.connectionFailed')}
                          </span>
                        </div>

                        {/* SMTP Status */}
                        <div
                          className={cn(
                            'flex items-center gap-2 rounded-md p-2',
                            connectionStatus.smtp_connected
                              ? 'bg-green-50 text-green-700'
                              : 'bg-red-50 text-red-700'
                          )}
                        >
                          {connectionStatus.smtp_connected ? (
                            <PiCheckCircle className="h-4 w-4" />
                          ) : (
                            <PiWarningCircle className="h-4 w-4" />
                          )}
                          <span className="text-xs sm:text-sm">
                            SMTP:{' '}
                            {connectionStatus.smtp_connected
                              ? t('settings.accounts.connectionSuccess')
                              : t('settings.accounts.connectionFailed')}
                          </span>
                        </div>

                        {/* Errors */}
                        {connectionStatus.errors &&
                          connectionStatus.errors.length > 0 && (
                            <div className="mt-2 rounded-md bg-red-50 p-2">
                              <Text className="text-xs text-red-700">
                                {connectionStatus.errors.join(', ')}
                              </Text>
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Form Actions */}
        <div className="mt-4 flex flex-col gap-3 border-t border-gray-200 pt-4 sm:mt-6 sm:flex-row sm:justify-between">
          <div className="order-2 sm:order-1">
            {currentStep > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                className="w-full sm:w-auto"
              >
                <PiCaretLeft className="me-1 h-4 w-4" />
                {t('accountForm.wizard.back')}
              </Button>
            )}
          </div>

          <div className="order-1 flex flex-col gap-2 sm:order-2 sm:flex-row sm:gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="w-full sm:w-auto"
            >
              {tCommon('cancel')}
            </Button>

            {currentStep < STEPS.length ? (
              <Button
                type="button"
                color="primary"
                onClick={nextStep}
                className="w-full sm:w-auto"
              >
                {t('accountForm.wizard.next')}
                <PiCaretRight className="ms-1 h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                color="primary"
                disabled={isSubmitting}
                className="w-full sm:w-auto"
              >
                {isSubmitting ? (
                  <>
                    <Spinner size="sm" className="me-2" />
                    {t('accountForm.saving')}
                  </>
                ) : isEditMode ? (
                  t('accountForm.saveChanges')
                ) : (
                  t('accountForm.wizard.finish')
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

export default EmailAccountFormModal;
