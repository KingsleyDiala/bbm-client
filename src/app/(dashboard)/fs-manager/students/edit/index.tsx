'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  useFormsTranslation,
  useCommonTranslation,
} from '@/hooks/use-translation';
import cn from '@/utils/class-names';
import {
  PiUser,
  PiMapPin,
  PiGraduationCap,
  PiCheckCircle,
  PiCaretLeft,
  PiCaretRight,
  PiSpinner,
  PiX,
} from 'react-icons/pi';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  RegistrationStep,
  createFullRegistrationSchema,
  type FullRegistrationSchemaType,
  type ValidateEligibilityResponse,
  type IssueType,
} from '../register/types';
import { isEmpty } from 'lodash';

// Step Components (reused from registration)
import StepPersonalInfo from '../register/steps/step-personal-info';
import StepAddress from '../register/steps/step-address';
import StepTraining from '../register/steps/step-training';
import StepReview from '../register/steps/step-review';

// API & Stores
import studentsApi from '@/data/api/fs-manager/students-api';
import studentFormDependenciesApi from '@/data/api/fs-manager/student-form-dependencies-api';
import studentClassApi from '@/data/api/fs-manager/student-class-api';
import StudentClassManagement from '@/app/shared/student/student-class-management';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import useClassStore from 'store/fs-manager/class-store';
import useInstructorStore from 'store/fs-manager/instructors';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import usePaymentMethodStore from 'store/fs-manager/master-data/payment-methods-store';
import useTuvStore from 'store/fs-manager/master-data/tuv-store';
import useBenefactorStore from 'store/fs-manager/benefactors';
import useTrainingCourseStore from 'store/fs-manager/course-planner';
import useCountriesStore from 'store/countries-store';
import useStudentStore from 'store/fs-manager/students';
import { externalAPI } from '@/data/api';
import { QUERY_KEYS } from '@/config/query-config';
import { TStudent, TInstructor } from 'store/fs-manager/types';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import ApiError from '@/components/ui/api-error';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import AlertComponent from '@/components/alert';
import compareObjects from '@/utils/compare-objects';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { PiShieldWarning } from 'react-icons/pi';

interface StudentEditFormProps {
  student: TStudent;
  onSuccess?: (student: TStudent) => void;
  onCancel?: () => void;
}

const STEPS = [
  {
    id: 0,
    key: 'personal',
    icon: PiUser,
    labelKey: 'studentRegistration.steps.personal',
  },
  {
    id: 1,
    key: 'address',
    icon: PiMapPin,
    labelKey: 'studentRegistration.steps.address',
  },
  {
    id: 2,
    key: 'training',
    icon: PiGraduationCap,
    labelKey: 'studentRegistration.steps.training',
  },
  {
    id: 3,
    key: 'review',
    icon: PiCheckCircle,
    labelKey: 'studentRegistration.steps.review',
  },
] as const;

/**
 * Helper to convert student data to edit form default values
 */
function getEditDefaultValues(student: TStudent): FullRegistrationSchemaType {
  // Map salutation from German display value to API value
  const salutationMap: Record<string, string> = {
    Herr: 'Mr',
    Frau: 'Mrs',
    Mr: 'Mr',
    Mrs: 'Mrs',
  };

  // Map language codes to German display names (matching form options)
  const languageMap: Record<string, string> = {
    de: 'Deutsch',
    en: 'Englisch',
    tr: 'Türkisch',
    ar: 'Arabisch',
    ru: 'Russisch',
    // Also support already-mapped values
    Deutsch: 'Deutsch',
    Englisch: 'Englisch',
    Türkisch: 'Türkisch',
    Arabisch: 'Arabisch',
    Russisch: 'Russisch',
  };

  return {
    personal: {
      first_name: student.first_name || '',
      last_name: student.last_name || '',
      email: student.email || '',
      telephone: student.telephone || '',
      birthday: student.birthday ? new Date(student.birthday) : new Date(),
      salutation:
        salutationMap[student.salutation || ''] || student.salutation || '',
      title: student.title || '',
      middle_name: student.middle_name || '',
      place_of_birth: student.place_of_birth || '',
      citizenship: student.citizenship || '',
      language:
        languageMap[student.language || ''] || student.language || 'Deutsch',
      visual_aid: student.visual_aid || false,
      extra_personal_info: student.extra_personal_info || '',
      // Guardian information (for minors)
      guardian_name: student.guardian_name || '',
      guardian_phone: student.guardian_phone || '',
      guardian_email: student.guardian_email || '',
      guardian_relationship: student.guardian_relationship || '',
      second_guardian_name: student.second_guardian_name || '',
      second_guardian_phone: student.second_guardian_phone || '',
      second_guardian_relationship: student.second_guardian_relationship || '',
    },
    address: {
      address: student.address || '',
      postcode: student.postcode || '',
      city: student.city || '',
      country: student.country || '',
    },
    training: {
      branch_id: student.branch_id || '',
      issue_type: (student.issue_type as IssueType) || undefined,
      classes: student.classes?.map((c) => c.id) || [],
      instructors:
        student.driving_instructors?.map((i: TInstructor) => i.id) || [],
      tuvs: student.tuvs?.map((t) => t.id) || [],
      courses: [], // Courses are not stored on student
      price_list_id: student.price_list_id || '',
      payment_methods: student.payment_methods?.map((pm) => pm.id) || [],
      benefactors: student.benefactors?.map((b) => b.id) || [],
      existing_licenses: [],
      register_bf17: false, // BF17 status not stored directly on student
      registration_date: student.registration_date
        ? new Date(student.registration_date)
        : new Date(),
      application_date: student.application_date
        ? new Date(student.application_date)
        : undefined,
      return_number: student.return_number || '',
      test_center: student.test_center || '',
      visual_aid: student.visual_aid || false,
      extra_training_info: student.extra_training_info || '',
    },
    review: {
      new_image: undefined,
      image_id: student.image_id || undefined,
      image_preview: student.image?.url || undefined,
    },
  };
}

export default function StudentEditForm({
  student,
  onSuccess,
  onCancel,
}: StudentEditFormProps) {
  const { t } = useFormsTranslation();
  const { t: tCommon } = useCommonTranslation();
  const { openModal, closeModal, closeAll } = useStackedModal();
  const [currentStep, setCurrentStep] = useState<RegistrationStep>(
    RegistrationStep.Personal
  );
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [eligibilityResult, setEligibilityResult] =
    useState<ValidateEligibilityResponse | null>(null);

  // RBAC permissions - defensive check for form-level protection
  const { canUpdate, isLoading: isLoadingPermissions } =
    useEntityPermissions('students');

  // Query client for cache invalidation
  const queryClient = useQueryClient();

  // Zustand stores
  const studentStore = useStudentStore();
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const instructorStore = useInstructorStore();
  const priceListStore = usePriceListStore();
  const paymentMethodStore = usePaymentMethodStore();
  const tuvStore = useTuvStore();
  const trainingCourseStore = useTrainingCourseStore();
  const benefactorStore = useBenefactorStore();
  const countriesStore = useCountriesStore();

  // Store data
  const branches = branchStore.branches;
  const classes = classStore.classes;
  const instructors = instructorStore.instructors;
  const priceLists = priceListStore.priceLists;
  const paymentMethods = paymentMethodStore.paymentMethods;
  const tuvs = tuvStore.tuvs;
  const trainingCourses = trainingCourseStore.courses;
  const benefactors = benefactorStore.benefactors;

  // Memoize default values to prevent unnecessary re-renders
  const defaultValues = useMemo(() => getEditDefaultValues(student), [student]);

  // Fetch countries
  const countries = useQuery({
    queryKey: [QUERY_KEYS.COUNTRIES],
    queryFn: () => externalAPI.getCountries(),
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    enabled: isEmpty(countriesStore.countries),
  });

  // Update countries store when data is fetched
  useEffect(() => {
    if (countries.data) {
      countriesStore.setCountries(countries.data as any);
    }
  }, [countries.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch form dependencies
  const {
    data: dependenciesData,
    refetch: refreshFormDependencies,
    isLoading: isLoadingDependencies,
    isError: isDependenciesError,
    error: dependenciesError,
  } = useQuery({
    queryKey: ['STUDENT_DEPENDENCIES'],
    queryFn: studentFormDependenciesApi.getAll,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    enabled: false,
  });

  // Update stores when dependencies data is fetched
  useEffect(() => {
    if (dependenciesData) {
      const data = dependenciesData.data.data;
      branchStore.setBranches(data.branches);
      classStore.setClasses(data.classes);
      paymentMethodStore.setPaymentMethods(data.paymentMethods);
      tuvStore.setTuvs(data.tuvs);
      trainingCourseStore.setCourses(data.trainingCourses);
      instructorStore.setInstructor(data.instructors);
      benefactorStore.setBenefactors(data.benefactors);
      priceListStore.setPriceLists(data.priceLists);
    }
  }, [dependenciesData]); // eslint-disable-line react-hooks/exhaustive-deps

  // Check if data needs to be loaded
  useEffect(() => {
    const needsFetch =
      isEmpty(branches) ||
      isEmpty(classes) ||
      isEmpty(paymentMethods) ||
      isEmpty(tuvs) ||
      isEmpty(trainingCourses) ||
      isEmpty(instructors) ||
      isEmpty(benefactors) ||
      isEmpty(priceLists);

    if (needsFetch) {
      refreshFormDependencies();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch existing licenses for the student
  const existingLicensesQuery = useQuery({
    queryKey: ['STUDENT_EXISTING_LICENSES', student.id],
    queryFn: () => studentClassApi.getExistingLicenses(student.id),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Handler to open the license management modal
  const handleManageLicenses = useCallback(() => {
    openModal(
      <StudentClassManagement
        student={student}
        onClose={closeModal}
        onUpdate={() => {
          existingLicensesQuery.refetch();
        }}
      />,
      {
        className: 'max-w-[900px]',
      }
    );
  }, [student, openModal, closeModal, existingLicensesQuery]);

  // Translation function for schema
  const tValidation = (
    key: string,
    params?: Record<string, unknown>
  ): string => {
    return (
      (t as (key: string, params?: Record<string, unknown>) => string)(
        key,
        params
      ) || key
    );
  };

  // Form setup with React Hook Form
  const methods = useForm<FullRegistrationSchemaType>({
    resolver: zodResolver(createFullRegistrationSchema(tValidation)),
    mode: 'onChange',
    defaultValues,
  });

  const {
    handleSubmit,
    trigger,
    watch,
    formState: { isSubmitting, isDirty },
  } = methods;

  // Watch form values to determine if Next button should be enabled
  const formValues = watch();

  // Handle close with confirmation if form is dirty
  const handleClose = useCallback(() => {
    if (isDirty) {
      openModal(
        <AlertComponent
          title={(tCommon as any)('dialogs.unsavedChanges.title')}
          description={(tCommon as any)('dialogs.unsavedChanges.message')}
          cancelButton={{
            onClick: () => closeModal(),
            label: (tCommon as any)('dialogs.buttons.stay'),
            variant: 'outline',
            color: 'primary',
          }}
          actionButton={{
            onClick: () => {
              closeAll();
              onCancel?.();
            },
            label: (tCommon as any)('dialogs.buttons.discard'),
            variant: 'solid',
            color: 'danger',
          }}
        />,
        { size: 'md' }
      );
    } else {
      onCancel?.();
    }
  }, [isDirty, openModal, closeModal, closeAll, onCancel, tCommon]);

  // Check if current step has all required fields filled
  const isCurrentStepComplete = useCallback(() => {
    switch (currentStep) {
      case RegistrationStep.Personal:
        return !!(
          formValues.personal?.first_name?.trim() &&
          formValues.personal?.last_name?.trim() &&
          formValues.personal?.email?.trim() &&
          formValues.personal?.telephone?.trim() &&
          formValues.personal?.birthday &&
          formValues.personal?.salutation?.trim() &&
          formValues.personal?.place_of_birth?.trim() &&
          formValues.personal?.citizenship?.trim() &&
          formValues.personal?.language &&
          formValues.personal.language.trim().length > 0
        );
      case RegistrationStep.Address:
        return !!(
          formValues.address?.address?.trim() &&
          formValues.address?.postcode?.trim() &&
          formValues.address?.city?.trim() &&
          formValues.address?.country?.trim()
        );
      case RegistrationStep.Training:
        // In edit mode, classes are managed separately and not required here
        // Also, issue_type is read-only and already set
        return !!(
          formValues.training?.branch_id?.trim() &&
          formValues.training?.price_list_id?.trim() &&
          formValues.training?.payment_methods &&
          formValues.training.payment_methods.length > 0
        );
      case RegistrationStep.Review:
        return true;
      default:
        return false;
    }
  }, [currentStep, formValues, eligibilityResult]);

  const canProceed = isCurrentStepComplete();

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: FullRegistrationSchemaType) => {
      // Build the update payload by comparing with original values
      const currentPayload = {
        // Personal info
        first_name: data.personal.first_name,
        last_name: data.personal.last_name,
        email: data.personal.email,
        telephone: data.personal.telephone,
        birthday: data.personal.birthday,
        salutation: data.personal.salutation,
        title: data.personal.title,
        middle_name: data.personal.middle_name,
        language: data.personal.language,
        place_of_birth: data.personal.place_of_birth,
        citizenship: data.personal.citizenship,
        visual_aid: data.personal.visual_aid,
        extra_personal_info: data.personal.extra_personal_info,
        // Guardian information (for minors)
        guardian_name: data.personal.guardian_name,
        guardian_phone: data.personal.guardian_phone,
        guardian_email: data.personal.guardian_email,
        guardian_relationship: data.personal.guardian_relationship,
        second_guardian_name: data.personal.second_guardian_name,
        second_guardian_phone: data.personal.second_guardian_phone,
        second_guardian_relationship:
          data.personal.second_guardian_relationship,
        // Address
        address: data.address.address,
        postcode: data.address.postcode,
        city: data.address.city,
        country: data.address.country,
        // Training
        branch_id: data.training.branch_id,
        issue_type: data.training.issue_type,
        // Note: classes are managed separately via dedicated endpoints
        instructors: data.training.instructors,
        tuvs: data.training.tuvs,
        courses: data.training.courses,
        price_list_id: data.training.price_list_id,
        payment_methods: data.training.payment_methods,
        benefactors: data.training.benefactors,
        register_bf17: data.training.register_bf17,
        registration_date: data.training.registration_date,
        application_date: data.training.application_date,
        return_number: data.training.return_number,
        test_center: data.training.test_center,
        extra_training_info: data.training.extra_training_info,
        // Review
        new_image: data.review.new_image,
        image_id: data.review.image_id,
      };

      // Build original payload from student for comparison
      const originalPayload = {
        first_name: student.first_name,
        last_name: student.last_name,
        email: student.email,
        telephone: student.telephone,
        birthday: student.birthday ? new Date(student.birthday) : undefined,
        salutation: student.salutation,
        title: student.title,
        middle_name: student.middle_name,
        language: student.language,
        place_of_birth: student.place_of_birth,
        citizenship: student.citizenship,
        visual_aid: student.visual_aid,
        extra_personal_info: student.extra_personal_info,
        // Guardian information (for minors)
        guardian_name: student.guardian_name,
        guardian_phone: student.guardian_phone,
        guardian_email: student.guardian_email,
        guardian_relationship: student.guardian_relationship,
        second_guardian_name: student.second_guardian_name,
        second_guardian_phone: student.second_guardian_phone,
        second_guardian_relationship: student.second_guardian_relationship,
        address: student.address,
        postcode: student.postcode,
        city: student.city,
        country: student.country,
        branch_id: student.branch_id,
        issue_type: student.issue_type,
        instructors: student.driving_instructors?.map((i: TInstructor) => i.id),
        tuvs: student.tuvs?.map((t) => t.id),
        courses: [] as string[],
        price_list_id: student.price_list_id,
        payment_methods: student.payment_methods?.map((pm) => pm.id),
        benefactors: student.benefactors?.map((b) => b.id),
        register_bf17: false,
        registration_date: student.registration_date
          ? new Date(student.registration_date)
          : undefined,
        application_date: student.application_date
          ? new Date(student.application_date)
          : undefined,
        return_number: student.return_number,
        test_center: student.test_center,
        extra_training_info: student.extra_training_info,
        new_image: undefined as File | undefined,
        image_id: student.image_id,
      };

      // Get only changed fields - cast to any to avoid complex type issues
      const changes = compareObjects(
        originalPayload as any,
        currentPayload as any
      ) as any;

      // Map salutation to gender if changed
      if (changes.salutation) {
        changes.gender = changes.salutation === 'Mr' ? 'Männlich' : 'Weiblich';
      }

      // Format dates
      if (changes.registration_date) {
        changes.registration_date = (
          changes.registration_date as Date
        ).toISOString();
      }
      if (changes.birthday) {
        changes.birthday = (changes.birthday as Date).toISOString();
      }
      if (changes.application_date) {
        changes.application_date = (
          changes.application_date as Date
        ).toISOString();
      }

      // CRITICAL: Remove classes from update payload
      // Classes are managed through dedicated endpoints
      delete changes.classes;

      const response = await studentsApi.update(student.id, changes);
      return response.data;
    },
    onSuccess: async (data) => {
      toast.success(t('studentEdit.success.message' as any));
      studentStore.updateStudent(data);
      // Invalidate the student query to refresh the details view
      await queryClient.invalidateQueries({
        queryKey: ['student', student.id],
      });
      onSuccess?.(data);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        t('studentEdit.errors.updateFailed' as any);
      openModal(
        <AlertComponent
          title={t('studentEdit.errors.title' as any)}
          description={message}
          cancelButton={{
            onClick: () => closeModal(),
            label: t('buttons.ok' as any),
            variant: 'solid',
            color: 'primary',
          }}
        />,
        { size: 'lg' }
      );
    },
  });

  // Step validation and navigation
  const validateCurrentStep = async (): Promise<boolean> => {
    const stepValidations: Record<RegistrationStep, () => Promise<boolean>> = {
      [RegistrationStep.Personal]: () =>
        trigger([
          'personal.first_name',
          'personal.last_name',
          'personal.email',
          'personal.telephone',
          'personal.birthday',
          'personal.salutation',
          'personal.place_of_birth',
          'personal.citizenship',
          'personal.language',
        ]),
      [RegistrationStep.Address]: () =>
        trigger([
          'address.address',
          'address.postcode',
          'address.city',
          'address.country',
        ]),
      [RegistrationStep.Training]: () =>
        // In edit mode, only validate fields that are editable
        trigger([
          'training.branch_id',
          'training.price_list_id',
          'training.payment_methods',
        ]),
      [RegistrationStep.Review]: () => Promise.resolve(true),
    };

    return stepValidations[currentStep]();
  };

  const goToStep = useCallback(
    (step: RegistrationStep) => {
      setDirection(step > currentStep ? 'forward' : 'backward');
      setCurrentStep(step);
    },
    [currentStep]
  );

  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (!isValid) return;

    if (currentStep < RegistrationStep.Review) {
      setDirection('forward');
      setCurrentStep((prev) => (prev + 1) as RegistrationStep);
    }
  };

  const handleBack = () => {
    if (currentStep > RegistrationStep.Personal) {
      setDirection('backward');
      setCurrentStep((prev) => (prev - 1) as RegistrationStep);
    }
  };

  const onSubmit = handleSubmit((data) => {
    if (currentStep !== RegistrationStep.Review) {
      return;
    }
    updateMutation.mutate(data);
  });

  // Animation variants
  const slideVariants = {
    enter: (dir: 'forward' | 'backward') => ({
      x: dir === 'forward' ? 100 : -100,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: 'forward' | 'backward') => ({
      x: dir === 'forward' ? -100 : 100,
      opacity: 0,
    }),
  };

  if (isDependenciesError) {
    return (
      <div className="flex min-h-[600px] items-center justify-center">
        <ApiError
          error={dependenciesError as any}
          retry={refreshFormDependencies}
        />
      </div>
    );
  }

  if (isLoadingDependencies || isLoadingPermissions) {
    return (
      <div className="flex min-h-[600px] items-center justify-center">
        <div className="flex flex-col items-center justify-center text-center">
          <LoadingSpinner />
          <p className="mt-4 text-sm text-gray-500">
            {t('studentRegistration.loading')}
          </p>
        </div>
      </div>
    );
  }

  // RBAC guard - show permission denied message if user lacks update permission
  if (!canUpdate) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center p-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <PiShieldWarning className="h-8 w-8 text-red-600" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          {tCommon('permissions.accessDenied')}
        </h3>
        <p className="mb-6 max-w-md text-sm text-gray-500">
          {tCommon('permissions.noUpdatePermission')}
        </p>
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            {tCommon('dialogs.buttons.close')}
          </Button>
        )}
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className="flex max-h-[85vh] flex-col">
        {/* Header with student info and close button */}
        <div className="mb-4 flex items-start justify-between border-b border-gray-200 pb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {t('studentEdit.title' as any)}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {[student.first_name, student.middle_name, student.last_name].filter(Boolean).join(' ')}
            </p>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
              aria-label={tCommon('dialogs.buttons.close')}
            >
              <PiX className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute left-0 top-5 h-0.5 w-full bg-gray-200">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{
                  width: `${(currentStep / (STEPS.length - 1)) * 100}%`,
                }}
              />
            </div>

            {/* Step Indicators */}
            <div className="relative flex justify-between">
              {STEPS.map((step) => {
                const Icon = step.icon;
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      if (isCompleted) {
                        goToStep(step.id as RegistrationStep);
                      }
                    }}
                    disabled={!isCompleted && !isActive}
                    className={cn(
                      'flex flex-col items-center',
                      isCompleted && 'cursor-pointer',
                      !isCompleted && !isActive && 'cursor-not-allowed'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300',
                        isActive &&
                          'border-primary bg-primary text-gray-50 dark:text-gray-800',
                        isCompleted &&
                          'border-primary bg-primary text-gray-50 dark:text-gray-800',
                        !isActive &&
                          !isCompleted &&
                          'border-gray-300 bg-gray-50 text-gray-400 dark:bg-gray-30'
                      )}
                    >
                      {isCompleted ? (
                        <PiCheckCircle className="h-5 w-5" />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </div>
                    <span
                      className={cn(
                        'mt-2 text-xs font-medium',
                        isActive && 'text-primary',
                        isCompleted && 'text-primary',
                        !isActive && !isCompleted && 'text-gray-400'
                      )}
                    >
                      {t(step.labelKey as any)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step Content */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex flex-1 flex-col px-1"
            >
              {currentStep === RegistrationStep.Personal && (
                <StepPersonalInfo countries={countries.data} />
              )}
              {currentStep === RegistrationStep.Address && <StepAddress />}
              {currentStep === RegistrationStep.Training && (
                <StepTraining
                  classes={classes}
                  branches={branches}
                  instructors={instructors}
                  priceLists={priceLists}
                  paymentMethods={paymentMethods}
                  tuvs={tuvs}
                  courses={trainingCourses}
                  benefactors={benefactors}
                  onEligibilityChange={setEligibilityResult}
                  // Edit mode props
                  isEditMode={true}
                  studentExistingLicenses={
                    existingLicensesQuery.data?.data || []
                  }
                  onManageLicenses={handleManageLicenses}
                />
              )}
              {currentStep === RegistrationStep.Review && (
                <StepReview
                  onGoToStep={goToStep}
                  classes={classes}
                  branches={branches}
                  instructors={instructors}
                  priceLists={priceLists}
                  paymentMethods={paymentMethods}
                  isSubmitting={updateMutation.isPending}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Buttons */}
        <div className="mt-8 flex flex-shrink-0 items-center justify-between border-t border-gray-200 pt-6">
          <div>
            {onCancel && currentStep === RegistrationStep.Personal && (
              <Button
                color="primary"
                type="button"
                variant="outline"
                onClick={onCancel}
              >
                {t('buttons.cancel')}
              </Button>
            )}
            {currentStep > RegistrationStep.Personal && (
              <Button
                color="primary"
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={updateMutation.isPending || isSubmitting}
              >
                <PiCaretLeft className="mr-2 h-4 w-4" />
                {t('studentRegistration.buttons.previous')}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">
              {currentStep + 1} / {STEPS.length}
            </span>

            {currentStep < RegistrationStep.Review ? (
              <Button
                color="primary"
                type="button"
                onClick={handleNext}
                disabled={!canProceed}
              >
                {t('studentRegistration.buttons.next')}
                <PiCaretRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                color="primary"
                type="button"
                onClick={onSubmit}
                disabled={updateMutation.isPending || isSubmitting || !isDirty}
              >
                {updateMutation.isPending ? (
                  <>
                    <PiSpinner className="mr-2 h-4 w-4 animate-spin" />
                    {t('studentEdit.buttons.updating' as any)}
                  </>
                ) : (
                  <>
                    <PiCheckCircle className="mr-2 h-4 w-4" />
                    {t('studentEdit.buttons.update' as any)}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
