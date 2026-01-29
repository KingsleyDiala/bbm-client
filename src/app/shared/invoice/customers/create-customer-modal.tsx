'use client';

import { useState, useRef, useMemo } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import {
  PiCheckCircle,
  PiUser,
  PiMapPin,
  PiAddressBook,
  PiX,
} from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import cn from '@/utils/class-names';
import SimpleBar from 'simplebar-react';
import {
  createCustomerSchema,
  type CreateCustomerInput,
} from '@/utils/validators/create-customer.schema';
import {
  useCreateCustomer,
  useUpdateCustomer,
} from '@/hooks/api/use-customers';
import { useCreateContact } from '@/hooks/api/use-contacts';
import {
  CustomerType,
  type Customer,
} from '@/data/api/helper/standalone/customer-data';
import type { TContactListItem } from '@/data/api/helper/fahrschule/contact';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// Step Components
import CustomerBasicInfoStep from './steps/basic-info-step';
import CustomerAddressStep from './steps/address-step';
import CustomerReviewStep from './steps/review-step';
import ContactLinkStep, {
  type ContactLinkMode,
  type NewContactData,
} from './steps/contact-link-step';
import { useStackedModal } from '../../modal-views/modal-stack';

type WizardStep = 'contactLink' | 'basic' | 'address' | 'review';

// Steps configuration - contactLink only shown in create mode
const CREATE_STEPS: {
  id: WizardStep;
  icon: React.ElementType;
  labelKey: string;
}[] = [
  { id: 'contactLink', icon: PiAddressBook, labelKey: 'contactLink' },
  { id: 'basic', icon: PiUser, labelKey: 'basicInfo' },
  { id: 'address', icon: PiMapPin, labelKey: 'address' },
  { id: 'review', icon: PiCheckCircle, labelKey: 'review' },
];

// Edit mode doesn't need contact link step
const EDIT_STEPS: {
  id: WizardStep;
  icon: React.ElementType;
  labelKey: string;
}[] = [
  { id: 'basic', icon: PiUser, labelKey: 'basicInfo' },
  { id: 'address', icon: PiMapPin, labelKey: 'address' },
  { id: 'review', icon: PiCheckCircle, labelKey: 'review' },
];

interface CustomerWizardModalProps {
  businessId: string;
  customer?: Customer; // If provided, edit mode
  onSuccess?: (customer?: Customer) => void;
}

export default function CreateCustomerModal({
  businessId,
  customer,
  onSuccess,
}: CustomerWizardModalProps) {
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');

  const isEditMode = !!customer;

  // Use different steps based on mode
  const STEPS = useMemo(
    () => (isEditMode ? EDIT_STEPS : CREATE_STEPS),
    [isEditMode]
  );

  // Initial step depends on mode
  const initialStep: WizardStep = isEditMode ? 'basic' : 'contactLink';
  const [currentStep, setCurrentStep] = useState<WizardStep>(initialStep);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [isAnimating, setIsAnimating] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Contact linking state (only for create mode)
  const [linkMode, setLinkMode] = useState<ContactLinkMode>('none');
  const [selectedContact, setSelectedContact] =
    useState<TContactListItem | null>(null);
  const [newContactData, setNewContactData] = useState<NewContactData | null>(
    null
  );

  // Create schema with translations
  const schema = createCustomerSchema((key) => tForms(key));

  // Parse contact_person into first_name and last_name for edit mode
  const parseContactPerson = (contactPerson: string | null) => {
    if (!contactPerson) return { firstName: '', lastName: '' };
    const parts = contactPerson.trim().split(' ');
    if (parts.length === 1) {
      return { firstName: parts[0], lastName: '' };
    }
    return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
  };

  const parsedContact = parseContactPerson(customer?.contact_person ?? null);

  const formMethods = useForm<CreateCustomerInput>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      customer_type: customer?.customer_type || 'INDIVIDUAL',
      // Map backend 'name' to frontend 'display_name'
      display_name: customer?.name || '',
      company_name: '',
      // Split contact_person into first_name and last_name
      first_name: parsedContact.firstName,
      last_name: parsedContact.lastName,
      email: customer?.email || '',
      phone: customer?.phone || '',
      mobile: '',
      fax: '',
      website: '',
      // Map backend 'vat_number' to frontend 'tax_id'
      tax_id: customer?.vat_number || '',
      // Map backend 'address' to frontend 'billing_address_line1'
      billing_address_line1: customer?.address || '',
      billing_address_line2: '',
      billing_city: customer?.city || '',
      billing_state: '',
      billing_postal_code: customer?.postcode || '',
      billing_country: customer?.country || 'Deutschland',
      // Backend doesn't have separate shipping address, so always same as billing
      shipping_same_as_billing: true,
      shipping_address_line1: '',
      shipping_address_line2: '',
      shipping_city: '',
      shipping_state: '',
      shipping_postal_code: '',
      shipping_country: '',
      notes: customer?.notes || '',
    },
  });

  const {
    handleSubmit,
    trigger,
    watch,
    formState: { isValid, isDirty },
  } = formMethods;

  // Watch required fields for current step validation
  const displayName = watch('display_name');
  const billingAddressLine1 = watch('billing_address_line1');
  const billingCity = watch('billing_city');
  const billingPostalCode = watch('billing_postal_code');
  const billingCountry = watch('billing_country');

  // Check if a specific step has required fields filled
  const isStepValid = (stepId: WizardStep): boolean => {
    if (stepId === 'contactLink') {
      // Contact link step is always valid (optional selection)
      // But if "new" mode is selected, require first and last name
      if (linkMode === 'new') {
        return (
          (newContactData?.first_name ?? '').trim().length > 0 &&
          (newContactData?.last_name ?? '').trim().length > 0
        );
      }
      return true;
    }
    if (stepId === 'basic') {
      return (displayName ?? '').trim().length > 0;
    }
    if (stepId === 'address') {
      return (
        (billingAddressLine1 ?? '').trim().length > 0 &&
        (billingCity ?? '').trim().length > 0 &&
        (billingPostalCode ?? '').trim().length > 0 &&
        (billingCountry ?? '').trim().length > 0
      );
    }
    return true;
  };

  // Check if current step has required fields filled
  const isCurrentStepValid = useMemo(() => {
    return isStepValid(currentStep);
  }, [
    currentStep,
    linkMode,
    newContactData,
    displayName,
    billingAddressLine1,
    billingCity,
    billingPostalCode,
    billingCountry,
  ]);

  // Check if we can navigate to a target step
  const canNavigateToStep = (targetStepIndex: number): boolean => {
    const targetStep = STEPS[targetStepIndex];
    if (!targetStep) return false;

    // Can always go backward
    if (targetStepIndex < currentStepIndex) return true;

    // For forward navigation, check if all previous steps are valid
    for (let i = 0; i <= targetStepIndex; i++) {
      if (i < targetStepIndex && !isStepValid(STEPS[i].id)) {
        return false;
      }
    }
    return true;
  };

  // Handle step click navigation
  const handleStepClick = (stepIndex: number) => {
    const targetStep = STEPS[stepIndex];
    if (!targetStep || stepIndex === currentStepIndex) return;

    // Going backward is always allowed
    if (stepIndex < currentStepIndex) {
      animateTransition(targetStep.id, 'backward');
      return;
    }

    // Going forward requires all previous steps to be valid
    if (canNavigateToStep(stepIndex)) {
      animateTransition(targetStep.id, 'forward');
    }
  };

  const createCustomerMutation = useCreateCustomer();
  const updateCustomerMutation = useUpdateCustomer();
  const createContactMutation = useCreateContact();

  const isSubmitting =
    createCustomerMutation.isPending ||
    updateCustomerMutation.isPending ||
    createContactMutation.isPending;

  const currentStepIndex = STEPS.findIndex((s) => s.id === currentStep);

  const animateTransition = (
    newStep: WizardStep,
    newDirection: 'forward' | 'backward'
  ) => {
    setDirection(newDirection);
    setIsAnimating(true);

    // Start exit animation, then change step
    setTimeout(() => {
      setCurrentStep(newStep);
      // Reset animation after transition
      setTimeout(() => {
        setIsAnimating(false);
      }, 300);
    }, 150);
  };

  const handleNext = async () => {
    // Validate current step fields
    let fieldsToValidate: (keyof CreateCustomerInput)[] = [];

    if (currentStep === 'contactLink') {
      // No form validation needed, just move to next step
      animateTransition('basic', 'forward');
      return;
    }

    if (currentStep === 'basic') {
      fieldsToValidate = [
        'customer_type',
        'display_name',
        'first_name',
        'last_name',
        'email',
        'phone',
      ];
    } else if (currentStep === 'address') {
      fieldsToValidate = [
        'billing_address_line1',
        'billing_city',
        'billing_postal_code',
        'billing_country',
      ];
    }

    const isStepValid = await trigger(fieldsToValidate);

    if (isStepValid) {
      if (currentStep === 'basic') {
        animateTransition('address', 'forward');
      } else if (currentStep === 'address') {
        animateTransition('review', 'forward');
      }
    }
  };

  const handleBack = () => {
    if (currentStep === 'basic') {
      if (!isEditMode) {
        animateTransition('contactLink', 'backward');
      }
    } else if (currentStep === 'address') {
      animateTransition('basic', 'backward');
    } else if (currentStep === 'review') {
      animateTransition('address', 'backward');
    }
  };

  // Helper to convert country name to ISO code
  const getCountryCode = (country: string | undefined): string | undefined => {
    if (!country) return undefined;
    const countryMap: Record<string, string> = {
      Deutschland: 'DE',
      Germany: 'DE',
      Österreich: 'AT',
      Austria: 'AT',
      Schweiz: 'CH',
      Switzerland: 'CH',
    };
    // If it's already a 2-3 letter code, return as-is
    if (country.length <= 3) return country.toUpperCase();
    return countryMap[country] || country.slice(0, 3).toUpperCase();
  };

  const onSubmit = async (data: CreateCustomerInput) => {
    // Build contact person from first_name + last_name if available
    const contactPerson =
      data.first_name || data.last_name
        ? `${data.first_name || ''} ${data.last_name || ''}`.trim()
        : undefined;

    try {
      let contactId: string | undefined;

      // Handle contact creation if "new" mode selected
      if (!isEditMode && linkMode === 'new' && newContactData) {
        const contactResult = await createContactMutation.mutateAsync({
          first_name: newContactData.first_name,
          last_name: newContactData.last_name,
          emails: newContactData.email
            ? [{ email: newContactData.email, is_primary: true }]
            : undefined,
          phones: newContactData.phone
            ? [{ phone: newContactData.phone, is_primary: true }]
            : undefined,
          company: newContactData.company || undefined,
        });
        contactId = contactResult.id;
      }

      // Use selected contact ID if "existing" mode
      if (!isEditMode && linkMode === 'existing' && selectedContact) {
        contactId = selectedContact.id;
      }

      // Prepare data for API - map frontend fields to backend expected fields
      // Backend expects: name, email, phone, address, city, postcode, country, contact_person, vat_number, notes, contact_id
      // IMPORTANT: business_id is only required for CREATE, not UPDATE (backend explicitly omits it from UpdateCustomerInput)
      const baseCustomerData = {
        customer_type:
          CustomerType[data.customer_type as keyof typeof CustomerType],
        // Map display_name to name (backend field)
        name: data.display_name,
        // Email is required by backend
        email: data.email || '',
        phone: data.phone || undefined,
        // Map billing address fields to backend single address fields
        address: data.billing_address_line1
          ? data.billing_address_line2
            ? `${data.billing_address_line1}, ${data.billing_address_line2}`
            : data.billing_address_line1
          : undefined,
        city: data.billing_city || undefined,
        postcode: data.billing_postal_code || undefined,
        country: getCountryCode(data.billing_country),
        // Map first_name + last_name to contact_person
        contact_person: contactPerson,
        // Map tax_id to vat_number
        vat_number: data.tax_id || undefined,
        notes: data.notes || undefined,
        // Include contact_id if linking
        contact_id: contactId,
      };

      let response;
      if (isEditMode && customer) {
        // Update: Don't include business_id (customer cannot change business)
        response = await updateCustomerMutation.mutateAsync({
          customerId: customer.id,
          data: baseCustomerData,
        });
      } else {
        // Create: Include business_id
        response = await createCustomerMutation.mutateAsync({
          business_id: businessId,
          ...baseCustomerData,
        });
      }

      // Show success toast with API message or localized fallback
      const successMessage =
        response?.message ||
        (isEditMode
          ? t('customer.success.updated')
          : t('customer.success.created'));

      toast.success(successMessage);
      // Pass the created/updated customer back to the parent
      const createdCustomer = response?.data as Customer | undefined;
      onSuccess?.(createdCustomer);
      closeModal();
    } catch (error) {
      // Extract error message from API response or use localized fallback
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message ||
          (isEditMode
            ? t('customer.errors.updateFailed')
            : t('customer.errors.createFailed'));
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = isEditMode
          ? t('customer.errors.updateFailed')
          : t('customer.errors.createFailed');
      }

      showError(errorMessage, {
        title: t('error'),
        primaryButtonText: tForms('close'),
      });
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 'contactLink':
        return t('customer.wizard.contactLinkDescription');
      case 'basic':
        return t('customer.wizard.basicDescription');
      case 'address':
        return t('customer.wizard.addressDescription');
      case 'review':
        return t('customer.wizard.reviewDescription');
      default:
        return '';
    }
  };

  // Determine if we should show cancel or back button
  const isFirstStep = currentStep === (isEditMode ? 'basic' : 'contactLink');

  return (
    <div className="m-auto w-full">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <Title as="h3" className="text-lg font-semibold">
            {isEditMode ? t('customer.edit') : t('customer.create')}
          </Title>
          <Text className="mt-1 text-sm text-gray-500">
            {getStepDescription()}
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

      {/* Step Indicator */}
      <div className="mb-6 border-b border-gray-200 pb-4">
        <div className="flex items-center justify-between">
          {STEPS.map((step, index) => {
            const StepIcon = step.icon;
            const isActive = step.id === currentStep;
            const isCompleted = index < currentStepIndex;
            const canClick =
              index !== currentStepIndex &&
              (index < currentStepIndex || canNavigateToStep(index));

            return (
              <div key={step.id} className="flex flex-1 items-center">
                <button
                  type="button"
                  onClick={() => handleStepClick(index)}
                  disabled={!canClick}
                  className={cn(
                    'flex items-center space-x-2 rounded-lg px-3 py-2 transition-all',
                    isActive && 'bg-primary/10',
                    isCompleted && 'text-green-600',
                    canClick && 'cursor-pointer hover:bg-gray-100',
                    !canClick && !isActive && 'cursor-not-allowed opacity-60'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all duration-300',
                      isActive && 'scale-110 bg-primary text-gray-0',
                      isCompleted && 'bg-green-100 text-green-600',
                      !isActive && !isCompleted && 'bg-gray-100 text-gray-500'
                    )}
                  >
                    {isCompleted ? (
                      <PiCheckCircle className="animate-in zoom-in-50 h-5 w-5 duration-200" />
                    ) : (
                      <StepIcon className="h-5 w-5" />
                    )}
                  </span>
                  <span
                    className={cn(
                      'hidden text-sm font-medium sm:block',
                      isActive && 'text-primary',
                      isCompleted && 'text-green-600',
                      !isActive && !isCompleted && 'text-gray-500'
                    )}
                  >
                    {t(`customer.wizard.${step.labelKey}`)}
                  </span>
                </button>
                {index < STEPS.length - 1 && (
                  <div
                    className={cn(
                      'mx-2 h-0.5 flex-1 transition-colors duration-500',
                      isCompleted ? 'bg-green-300' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Content */}
      <FormProvider {...formMethods}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <SimpleBar className="max-h-[50vh]">
            <div
              ref={contentRef}
              className={cn(
                'px-1 transition-all duration-300 ease-out',
                isAnimating &&
                  direction === 'forward' &&
                  'translate-x-4 opacity-0',
                isAnimating &&
                  direction === 'backward' &&
                  '-translate-x-4 opacity-0',
                !isAnimating && 'translate-x-0 opacity-100'
              )}
            >
              {currentStep === 'contactLink' && (
                <ContactLinkStep
                  linkMode={linkMode}
                  onLinkModeChange={setLinkMode}
                  selectedContact={selectedContact}
                  onContactSelect={setSelectedContact}
                  onNewContactChange={setNewContactData}
                />
              )}
              {currentStep === 'basic' && <CustomerBasicInfoStep />}
              {currentStep === 'address' && <CustomerAddressStep />}
              {currentStep === 'review' && <CustomerReviewStep />}
            </div>
          </SimpleBar>

          {/* Footer Buttons */}
          <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={isFirstStep ? closeModal : handleBack}
            >
              {isFirstStep ? tForms('cancel') : tForms('back')}
            </Button>

            <div className="flex gap-3">
              {currentStep !== 'review' ? (
                <Button
                  color="primary"
                  type="button"
                  onClick={handleNext}
                  disabled={!isCurrentStepValid}
                >
                  {tForms('next')}
                </Button>
              ) : (
                <Button
                  color="primary"
                  type="submit"
                  isLoading={isSubmitting}
                  disabled={!isValid || (isEditMode && !isDirty)}
                >
                  {isEditMode ? tForms('save') : t('customer.create')}
                </Button>
              )}
            </div>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
