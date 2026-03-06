'use client';

import { useFormContext, Controller, useFieldArray } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import QuillLoader from '@/components/loader/quill-loader';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useFormsTranslation } from '@/hooks/use-translation';
import type { FormsTranslationFn } from '@/types/i18n';
import cn from '@/utils/class-names';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import AlertComponent from '@/components/alert';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PiPlus,
  PiTrash,
  PiCaretDown,
  PiCaretUp,
  PiWarning,
  PiCheckCircle,
  PiInfo,
  PiLightning,
} from 'react-icons/pi';
import type {
  FullRegistrationSchemaType,
  ExistingLicenseInput,
  ValidateEligibilityResponse,
  IssueType,
} from '../types';
import {
  ReissuanceFields,
  SchoolTransferFields,
  ClassUpgradeFields,
  KeyNumberFields,
  RenewalFields,
  ProfessionalQualificationFields,
} from './issue-type-fields';
import type { TClass } from '@/data/api/helper/fahrschule/class';
import type { TBranch } from '@/data/api/helper/fahrschule/branch';
import type { TInstructor } from 'store/fs-manager/types';
import type { TPriceList } from 'store/fs-manager/finsuite/price-list-store';
import type { TPaymentMethod } from '@/data/api/helper/fahrschule/payment-methods-data';
import type { TTuv } from '@/data/api/helper/fahrschule/tuv';
import type { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import type { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import type { ExistingLicense } from '@/data/api/fs-manager/student-class-api';
import { useMutation } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import studentApiHelper from '@/data/api/helper/fahrschule/students-data';
import { Loader } from '@/components/ui/loader';
import { DatePicker } from '@/components/ui/datepicker';
import SwitchComponent from '@/components/ui/switch-component';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { formatDate } from '@/utils/format-date';

const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

// Issue type options - enum values mapped through translation system (never shown raw)
const getIssueTypeOptions = (t: FormsTranslationFn) => [
  {
    value: 'FIRST_ISSUE',
    name: t('studentRegistration.options.issueType.firstIssue'),
    label: t('studentRegistration.options.issueType.firstIssue'),
  },
  {
    value: 'EXTENSION',
    name: t('studentRegistration.options.issueType.extension'),
    label: t('studentRegistration.options.issueType.extension'),
  },
  {
    value: 'CONVERSION',
    name: t('studentRegistration.options.issueType.conversion'),
    label: t('studentRegistration.options.issueType.conversion'),
  },
  {
    value: 'REISSUANCE',
    name: t('studentRegistration.options.issueType.reissuance'),
    label: t('studentRegistration.options.issueType.reissuance'),
  },
  {
    value: 'SCHOOL_TRANSFER',
    name: t('studentRegistration.options.issueType.schoolTransfer'),
    label: t('studentRegistration.options.issueType.schoolTransfer'),
  },
  {
    value: 'CLASS_UPGRADE',
    name: t('studentRegistration.options.issueType.classUpgrade'),
    label: t('studentRegistration.options.issueType.classUpgrade'),
  },
  {
    value: 'KEY_NUMBER',
    name: t('studentRegistration.options.issueType.keyNumber'),
    label: t('studentRegistration.options.issueType.keyNumber'),
  },
  {
    value: 'RENEWAL',
    name: t('studentRegistration.options.issueType.renewal'),
    label: t('studentRegistration.options.issueType.renewal'),
  },
  {
    value: 'PROFESSIONAL_QUALIFICATION',
    name: t('studentRegistration.options.issueType.professionalQualification'),
    label: t('studentRegistration.options.issueType.professionalQualification'),
  },
];

// Types that don't require class selection
const TYPES_WITHOUT_CLASSES = ['KEY_NUMBER', 'RENEWAL', 'PROFESSIONAL_QUALIFICATION'];

interface StepTrainingProps {
  className?: string;
  classes: TClass[];
  branches: TBranch[];
  instructors: TInstructor[];
  priceLists: TPriceList[];
  paymentMethods: TPaymentMethod[];
  tuvs: TTuv[];
  courses: TTrainingCourse[];
  benefactors: TBenefactor[];
  onEligibilityChange?: (result: ValidateEligibilityResponse | null) => void;
  // Edit mode props
  isEditMode?: boolean;
  studentExistingLicenses?: ExistingLicense[];
  onManageLicenses?: () => void;
}

export default function StepTraining({
  className,
  classes,
  branches,
  instructors,
  priceLists,
  paymentMethods,
  tuvs,
  courses,
  benefactors,
  onEligibilityChange,
  isEditMode = false,
  studentExistingLicenses = [],
  onManageLicenses,
}: StepTrainingProps) {
  const { t } = useFormsTranslation();
  const { openModal, closeModal } = useStackedModal();
  const [showOptionalSection, setShowOptionalSection] = useState(false);
  // In edit mode, open existing licenses accordion by default if licenses exist
  const [showExistingLicenses, setShowExistingLicenses] = useState(
    isEditMode && studentExistingLicenses.length > 0
  );
  const [eligibilityResult, setEligibilityResult] =
    useState<ValidateEligibilityResponse | null>(null);

  // Memoized localized issue type options
  const issueTypeOptions = useMemo(() => getIssueTypeOptions(t), [t]);

  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useFormContext<FullRegistrationSchemaType>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'training.existing_licenses',
  });

  const selectedClasses = watch('training.classes') || [];
  const birthday = watch('personal.birthday');
  const existingLicenses = watch('training.existing_licenses') || [];
  const selectedIssueType = watch('training.issue_type') as IssueType | undefined;

  // Whether the selected type requires class selection
  const requiresClasses = !selectedIssueType || !TYPES_WITHOUT_CLASSES.includes(selectedIssueType);

  // Eligibility validation mutation
  const eligibilityMutation = useMutation({
    mutationFn: async (data: {
      birthday: string;
      class_ids: string[];
      existing_licenses?: { class_id: string; issue_date: string }[];
    }) => {
      const response = await studentApiHelper.validateEligibility(data);
      return response.data;
    },
    onSuccess: (data) => {
      setEligibilityResult(data);
      onEligibilityChange?.(data);
    },
    onError: () => {
      setEligibilityResult(null);
      onEligibilityChange?.(null);
    },
  });

  // Trigger eligibility validation when classes change
  useEffect(() => {
    if (selectedClasses.length > 0 && birthday) {
      const licenseData = existingLicenses
        .filter(
          (l): l is ExistingLicenseInput => !!l?.class_id && !!l?.issue_date
        )
        .map((l) => ({
          class_id: l.class_id,
          issue_date:
            typeof l.issue_date === 'string'
              ? l.issue_date
              : new Date(l.issue_date).toISOString(),
        }));

      eligibilityMutation.mutate({
        birthday: birthday instanceof Date ? birthday.toISOString() : birthday,
        class_ids: selectedClasses,
        existing_licenses: licenseData.length > 0 ? licenseData : undefined,
      });
    }
  }, [selectedClasses, birthday, existingLicenses.length]);

  // Prepare options
  const branchOptions = branches
    .filter((b) => b.is_active)
    .map((branch) => ({
      value: branch.id,
      name: branch.name,
      label: branch.name,
      description:
        [branch.address, branch.postcode, branch.city]
          .filter(Boolean)
          .join(', ') || '',
      key: branch.id,
    }));

  const classOptions = classes
    .filter((c) => c.is_active)
    .map((cls) => ({
      value: cls.id,
      name: cls.name,
      label: cls.name,
      key: cls.id,
      category: cls.category || 'Other',
    }));

  const instructorOptions = instructors
    .filter((ins) => ins.status === 'ACTIVE')
    .map((ins) => ({
      value: ins.id,
      name: `${ins.first_name} ${ins.last_name}`,
      label: `${ins.first_name} ${ins.last_name}`,
      description: ins.email || '',
      avatar: ins.image?.url,
      key: ins.id,
    }));

  const priceListOptions = priceLists.map((pl) => ({
    value: pl.id,
    name: pl.name,
    label: pl.name,
  }));

  const paymentMethodOptions = paymentMethods.map((pm) => ({
    value: pm.id,
    name: pm.name,
    label: pm.name,
    key: pm.id,
  }));

  const tuvOptions = tuvs.map((tuv) => ({
    value: tuv.id,
    name: tuv.name,
    label: tuv.name,
    description:
      [tuv.address, tuv.postcode, tuv.city].filter(Boolean).join(', ') || '',
    key: tuv.id,
  }));

  const courseOptions = courses
    .filter((course) => !course.deleted_at && !course.archived_at && course.status !== 'ARCHIVED')
    .map((course) => ({
    value: course.id,
    name: course.name,
    label: course.name,
    key: course.id,
    description:
      course.start_date && course.end_date
        ? `${formatDate(course.start_date, 'dd.MM.yyyy')} - ${formatDate(
            course.end_date,
            'dd.MM.yyyy'
          )}`
        : '',
  }));

  const benefactorOptions = benefactors.map((b) => ({
    value: b.id,
    name: b.name,
    label: b.name,
    description:
      [b.address, b.postcode, b.city].filter(Boolean).join(', ') || '',
    key: b.id,
  }));

  const addExistingLicense = () => {
    append({
      class_id: '',
      issue_date: '',
      license_number: '',
      is_bf17: false,
    });
  };

  // Confirmation dialog when changing price list in edit mode
  const handlePriceListChange = useCallback(
    (newValue: string, onChange: (value: string) => void) => {
      openModal(
        <AlertComponent
          title={t('studentEdit.priceListChange.title' as any)}
          description={t('studentEdit.priceListChange.description' as any)}
          cancelButton={{
            onClick: () => closeModal(),
            label: t('buttons.cancel' as any),
            variant: 'outline',
            color: 'primary',
          }}
          actionButton={{
            onClick: () => {
              onChange(newValue);
              closeModal();
            },
            label: t('studentEdit.priceListChange.confirm' as any),
            variant: 'solid',
            color: 'warning',
          }}
        />,
        { size: 'md' }
      );
    },
    [openModal, closeModal, t]
  );

  const hasBf17Eligible =
    eligibilityResult?.classes.some((c) => c.bf17Eligible) ?? false;

  return (
    <div className={cn('flex flex-1 flex-col space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('studentRegistration.sections.trainingConfig')}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {t('studentRegistration.steps.training')}
        </p>
      </div>

      {/* Required Training Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Branch Selection - REQUIRED (read-only in edit mode) */}
        {isEditMode ? (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-900">
              {t('studentRegistration.labels.branch')}
            </label>
            <Tooltip
              content={() => t('studentEdit.branchReadOnlyTooltip' as any)}
              placement="top"
            >
              <div className="flex h-10 items-center rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700">
                {branches.find((b) => b.id === watch('training.branch_id'))
                  ?.name || '-'}
              </div>
            </Tooltip>
          </div>
        ) : (
          <Controller
            name="training.branch_id"
            control={control}
            render={({ field: { onChange, value } }) => (
              <MultiSelect
                options={branchOptions}
                label={`${t('studentRegistration.labels.branch')} *`}
                value={value ? [value] : []}
                onChange={(selected) => onChange(selected[0] || '')}
                searchable
                clearable
                placeholder={t('studentRegistration.placeholders.selectBranch')}
                error={errors.training?.branch_id?.message}
              />
            )}
          />
        )}

        {/* Registration Date - OPTIONAL (hidden in edit mode) */}
        {!isEditMode && (
          <Controller
            name="training.registration_date"
            control={control}
            render={({ field: { onChange, value } }) => (
              <DatePicker
                selected={value}
                onChange={onChange}
                inputProps={{
                  label: `${t(
                    'studentRegistration.labels.registrationDate'
                  )} (${t('optional')})`,
                }}
                placeholderText={t(
                  'studentRegistration.placeholders.selectDate'
                )}
                maxDate={new Date()}
                showYearDropdown
                scrollableYearDropdown
                showMonthDropdown
                scrollableMonthYearDropdown
                yearDropdownItemNumber={10}
              />
            )}
          />
        )}

        {/* Issue Type - REQUIRED (hidden in edit mode) */}
        {!isEditMode && (
          <Controller
            name="training.issue_type"
            control={control}
            render={({ field: { onChange, value } }) => (
              <SelectDropdown
                returnType="string"
                name="issue_type"
                options={issueTypeOptions}
                value={value}
                onChange={onChange}
                label={`${t('studentRegistration.labels.issueType')} *`}
                errorMessage={errors.training?.issue_type?.message}
              />
            )}
          />
        )}

        {/* === Conditional fields based on issue type === */}
        <AnimatePresence mode="wait">
          {selectedIssueType === 'REISSUANCE' && (
            <motion.div
              key="reissuance"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="col-span-full"
            >
              <ReissuanceFields t={t} />
            </motion.div>
          )}
          {selectedIssueType === 'SCHOOL_TRANSFER' && (
            <motion.div
              key="school-transfer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="col-span-full"
            >
              <SchoolTransferFields
                t={t}
                selectedClasses={selectedClasses}
                availableClasses={classes}
              />
            </motion.div>
          )}
          {selectedIssueType === 'CLASS_UPGRADE' && (
            <motion.div
              key="class-upgrade"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="col-span-full"
            >
              <ClassUpgradeFields t={t} availableClasses={classes} />
            </motion.div>
          )}
          {selectedIssueType === 'KEY_NUMBER' && (
            <motion.div
              key="key-number"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="col-span-full"
            >
              <KeyNumberFields t={t} />
            </motion.div>
          )}
          {selectedIssueType === 'RENEWAL' && (
            <motion.div
              key="renewal"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="col-span-full"
            >
              <RenewalFields t={t} />
            </motion.div>
          )}
          {selectedIssueType === 'PROFESSIONAL_QUALIFICATION' && (
            <motion.div
              key="prof-qual"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="col-span-full"
            >
              <ProfessionalQualificationFields t={t} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Courses - OPTIONAL */}
        <Controller
          name="training.courses"
          control={control}
          render={({ field: { onChange, value } }) => (
            <MultiSelect
              options={courseOptions}
              label={`${t('studentRegistration.labels.courses')} (${t(
                'optional'
              )})`}
              value={value || []}
              multiple
              withCheckbox
              withChips
              onChange={onChange}
              searchable
              clearable
              placeholder={t('studentRegistration.placeholders.selectCourses')}
            />
          )}
        />

        {/* Price List - REQUIRED (editable with confirmation in edit mode) */}
        <Controller
          name="training.price_list_id"
          control={control}
          render={({ field: { onChange, value } }) => (
            <MultiSelect
              options={priceListOptions}
              label={`${t('studentRegistration.labels.priceList')} *`}
              value={value ? [value] : []}
              onChange={(selected) => {
                const newValue = String(selected[0] || '');
                if (isEditMode && newValue && newValue !== value) {
                  handlePriceListChange(newValue, onChange);
                } else {
                  onChange(newValue);
                }
              }}
              searchable
              clearable
              placeholder={t(
                'studentRegistration.placeholders.selectPriceList'
              )}
              error={errors.training?.price_list_id?.message}
            />
          )}
        />

        {/* Payment Methods - REQUIRED */}
        <Controller
          name="training.payment_methods"
          control={control}
          render={({ field: { onChange, value } }) => (
            <MultiSelect
              options={paymentMethodOptions}
              label={`${t('studentRegistration.labels.paymentMethod')} *`}
              value={value || []}
              multiple
              withCheckbox
              withChips
              onChange={onChange}
              searchable
              clearable
              placeholder={t(
                'studentRegistration.placeholders.selectPaymentMethod'
              )}
              error={errors.training?.payment_methods?.message}
            />
          )}
        />

        {/* Classes Selection - REQUIRED (hidden in edit mode and for types that don't need classes) */}
        {!isEditMode && requiresClasses && (
          <div className="sm:col-span-2">
            <Controller
              name="training.classes"
              control={control}
              render={({ field: { onChange, value } }) => (
                <MultiSelect
                  options={classOptions}
                  label={`${t('studentRegistration.labels.classes')} *`}
                  value={value || []}
                  multiple
                  withCheckbox
                  withChips
                  onChange={onChange}
                  withSection
                  searchable
                  clearable
                  placeholder={t(
                    'studentRegistration.placeholders.selectClasses'
                  )}
                  error={errors.training?.classes?.message}
                />
              )}
            />
          </div>
        )}

        {/* Eligibility Validation Results (hidden in edit mode and for types without classes) */}
        {!isEditMode && requiresClasses && (
          <>
            <AnimatePresence mode="wait">
              {eligibilityMutation.isPending && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2 sm:col-span-2"
                >
                  <Loader size="sm" />
                  <span className="text-sm text-gray-500">
                    {t('studentRegistration.eligibility.checking')}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {eligibilityResult && !eligibilityMutation.isPending && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="sm:col-span-2"
                >
                  <EligibilityResultsCard result={eligibilityResult} />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}

        {/* BF17 Registration Option (hidden in edit mode - set at registration) */}
        {!isEditMode && hasBf17Eligible && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 sm:col-span-2">
            <div className="flex items-start gap-3">
              <PiLightning className="mt-0.5 h-5 w-5 text-blue-600" />
              <div className="flex-1">
                <h4 className="font-medium text-blue-900">
                  {t('studentRegistration.eligibility.upgradeAvailable')}
                </h4>
                <p className="mt-1 text-sm text-blue-700">
                  {t('studentRegistration.eligibility.eligible')}
                </p>
                <Controller
                  name="training.register_bf17"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <CheckboxComponent
                      checked={value ?? false}
                      value={value ?? false}
                      onChange={onChange}
                      className="mt-3"
                      label={t('studentRegistration.labels.registerBf17')}
                    />
                  )}
                />
              </div>
            </div>
          </div>
        )}

        {/* Benefactors / Cost Bearers - OPTIONAL */}
        <Controller
          name="training.benefactors"
          control={control}
          render={({ field: { onChange, value } }) => (
            <MultiSelect
              options={benefactorOptions}
              label={`${t('studentRegistration.labels.costBearer')} (${t(
                'optional'
              )})`}
              value={value || []}
              multiple
              withCheckbox
              withChips
              onChange={onChange}
              searchable
              clearable
              placeholder={t(
                'studentRegistration.placeholders.selectCostBearer'
              )}
            />
          )}
        />

        {/* Instructors - OPTIONAL */}
        <Controller
          name="training.instructors"
          control={control}
          render={({ field: { onChange, value } }) => (
            <MultiSelect
              options={instructorOptions}
              label={`${t('studentRegistration.labels.instructors')} (${t(
                'optional'
              )})`}
              value={value || []}
              multiple
              withCheckbox
              withChips
              onChange={onChange}
              searchable
              clearable
              placeholder={t(
                'studentRegistration.placeholders.selectInstructors'
              )}
            />
          )}
        />
      </div>

      {/* Existing Licenses Section */}
      <div className="mt-8 rounded-lg border border-gray-200">
        <button
          type="button"
          onClick={() => setShowExistingLicenses(!showExistingLicenses)}
          className="flex w-full items-center justify-between p-4 text-left"
        >
          <div className="flex items-center gap-3">
            {!isEditMode && (
              <CheckboxComponent
                checked={showExistingLicenses}
                value={showExistingLicenses}
                onChange={(checked: boolean) =>
                  setShowExistingLicenses(checked)
                }
              />
            )}
            <div>
              <h4 className="font-medium text-gray-900">
                {t('studentRegistration.sections.existingLicenses')}
                {isEditMode && studentExistingLicenses.length > 0 && (
                  <Badge className="ml-2" variant="flat" color="primary">
                    {studentExistingLicenses.length}
                  </Badge>
                )}
              </h4>
              <p className="text-sm text-gray-500">
                {isEditMode
                  ? t('studentEdit.existingLicensesReadOnly' as any)
                  : t('studentRegistration.labels.existingLicense')}
              </p>
            </div>
          </div>
          {showExistingLicenses ? (
            <PiCaretUp className="h-5 w-5 text-gray-500" />
          ) : (
            <PiCaretDown className="h-5 w-5 text-gray-500" />
          )}
        </button>

        <AnimatePresence>
          {showExistingLicenses && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="space-y-4 border-t border-gray-200 p-4">
                {/* Edit Mode: Read-only display of existing licenses */}
                {isEditMode ? (
                  <>
                    {studentExistingLicenses.length > 0 ? (
                      <div className="space-y-3">
                        {studentExistingLicenses.map((license) => (
                          <div
                            key={license.id}
                            className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4"
                          >
                            <div className="flex items-center gap-4">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-gray-900">
                                    {license.class?.name || '-'}
                                  </span>
                                  <Badge
                                    variant="flat"
                                    color={
                                      license.status === 'VERIFIED'
                                        ? 'success'
                                        : license.status === 'REJECTED'
                                        ? 'danger'
                                        : 'warning'
                                    }
                                  >
                                    {license.status}
                                  </Badge>
                                </div>
                                <div className="mt-1 text-sm text-gray-500">
                                  {license.issue_date
                                    ? formatDate(
                                        license.issue_date,
                                        'dd.MM.yyyy'
                                      )
                                    : '-'}
                                  {license.license_number && (
                                    <span className="ml-2">
                                      • Nr. {license.license_number}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-4 text-center text-sm text-gray-500">
                        {t('studentEdit.noExistingLicenses' as any)}
                      </div>
                    )}
                    {/* Manage Licenses Button */}
                    {onManageLicenses && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={onManageLicenses}
                        className="w-full"
                      >
                        <PiPlus className="mr-2 h-4 w-4" />
                        {t('studentEdit.manageLicenses' as any)}
                      </Button>
                    )}
                  </>
                ) : (
                  /* Registration Mode: Editable licenses form */
                  <>
                    <AnimatePresence mode="popLayout">
                      {fields.map((field, index) => (
                        <motion.div
                          key={field.id}
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 100 }}
                          transition={{ duration: 0.2 }}
                          layout
                          className="rounded-lg border border-gray-200 p-4"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700">
                              {t('studentRegistration.labels.license')}{' '}
                              {index + 1}
                            </span>
                            <Button
                              type="button"
                              variant="text"
                              color="danger"
                              size="sm"
                              onClick={() => remove(index)}
                            >
                              <PiTrash className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Controller
                              name={`training.existing_licenses.${index}.class_id`}
                              control={control}
                              render={({ field: { onChange, value } }) => (
                                <MultiSelect
                                  options={classOptions}
                                  label={`${t(
                                    'studentRegistration.labels.classes'
                                  )} *`}
                                  value={value ? [value] : []}
                                  onChange={(selected) =>
                                    onChange(selected[0] || '')
                                  }
                                  withSection
                                  searchable
                                  clearable
                                  placeholder={t(
                                    'studentRegistration.placeholders.selectClasses'
                                  )}
                                />
                              )}
                            />
                            <Controller
                              name={`training.existing_licenses.${index}.issue_date`}
                              control={control}
                              render={({ field: { onChange, value } }) => (
                                <DatePicker
                                  selected={value ? new Date(value) : null}
                                  onChange={(date) => {
                                    if (date && !Array.isArray(date)) {
                                      onChange(date.toISOString());
                                    }
                                  }}
                                  inputProps={{
                                    label: `${t(
                                      'studentRegistration.labels.issueDate'
                                    )} *`,
                                  }}
                                  placeholderText={t(
                                    'studentRegistration.placeholders.selectDate'
                                  )}
                                  maxDate={new Date()}
                                  showYearDropdown
                                  scrollableYearDropdown
                                  showMonthDropdown
                                  scrollableMonthYearDropdown
                                  yearDropdownItemNumber={40}
                                />
                              )}
                            />
                            <Input
                              color="primary"
                              label={t(
                                'studentRegistration.labels.licenseNumber'
                              )}
                              placeholder={t(
                                'studentRegistration.placeholders.enterLicenseNumber'
                              )}
                              {...register(
                                `training.existing_licenses.${index}.license_number`
                              )}
                            />
                            <Input
                              color="primary"
                              label={t(
                                'studentRegistration.labels.issuingAuthority'
                              )}
                              placeholder={t(
                                'studentRegistration.placeholders.enterIssuingAuthority'
                              )}
                              {...register(
                                `training.existing_licenses.${index}.issuing_authority`
                              )}
                            />
                          </div>
                          <div className="mt-3">
                            <Controller
                              name={`training.existing_licenses.${index}.is_bf17`}
                              control={control}
                              render={({ field: { value, onChange } }) => (
                                <CheckboxComponent
                                  checked={value || false}
                                  value={value || false}
                                  onChange={onChange}
                                  label={t(
                                    'studentRegistration.labels.bf17License'
                                  )}
                                />
                              )}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={addExistingLicense}
                      className="w-full"
                    >
                      <PiPlus className="mr-2 h-4 w-4" />
                      {t('studentRegistration.buttons.addLicense')}
                    </Button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Optional Fields Section */}
      <div className="mt-4 rounded-lg border border-gray-200">
        <button
          type="button"
          onClick={() => setShowOptionalSection(!showOptionalSection)}
          className="flex w-full items-center justify-between p-4 text-left"
        >
          <div>
            <h4 className="font-medium text-gray-900">
              {t('studentRegistration.sections.additionalDetails')}
            </h4>
            <p className="text-sm text-gray-500">{t('optional')}</p>
          </div>
          {showOptionalSection ? (
            <PiCaretUp className="h-5 w-5 text-gray-500" />
          ) : (
            <PiCaretDown className="h-5 w-5 text-gray-500" />
          )}
        </button>

        <AnimatePresence>
          {showOptionalSection && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 gap-4 border-t border-gray-200 p-4 sm:grid-cols-2">
                {/* Application Date - OPTIONAL */}
                <Controller
                  name="training.application_date"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <DatePicker
                      selected={value}
                      onChange={onChange}
                      inputProps={{
                        label: `${t(
                          'studentRegistration.labels.applicationDate'
                        )} (${t('optional')})`,
                      }}
                      placeholderText={t(
                        'studentRegistration.placeholders.selectDate'
                      )}
                      maxDate={new Date()}
                      showYearDropdown
                      scrollableYearDropdown
                      showMonthDropdown
                      scrollableMonthYearDropdown
                      yearDropdownItemNumber={10}
                    />
                  )}
                />

                {/* Return Number - OPTIONAL */}
                <Input
                  color="primary"
                  label={`${t('studentRegistration.labels.returnNumber')} (${t(
                    'optional'
                  )})`}
                  placeholder={t(
                    'studentRegistration.placeholders.enterReturnNumber'
                  )}
                  {...register('training.return_number')}
                  error={errors.training?.return_number?.message}
                />

                {/* Test Center - OPTIONAL */}
                <Input
                  color="primary"
                  label={`${t('studentRegistration.labels.testCenter')} (${t(
                    'optional'
                  )})`}
                  placeholder={t(
                    'studentRegistration.placeholders.enterTestCenter'
                  )}
                  {...register('training.test_center')}
                  error={errors.training?.test_center?.message}
                />

                {/* TÜV - OPTIONAL */}
                <Controller
                  name="training.tuvs"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <MultiSelect
                      options={tuvOptions}
                      label={`${t('studentRegistration.labels.tuv')} (${t(
                        'optional'
                      )})`}
                      value={value || []}
                      multiple
                      withCheckbox
                      withChips
                      onChange={onChange}
                      searchable
                      clearable
                      placeholder={t(
                        'studentRegistration.placeholders.selectTuv'
                      )}
                    />
                  )}
                />

                {/* Visual Aid - OPTIONAL */}
                <Controller
                  name="training.visual_aid"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <SwitchComponent
                      name="visual_aid"
                      color="primary"
                      onBlur={onBlur}
                      isSelected={value}
                      onValueChange={onChange}
                      className="mt-5"
                    >
                      {`${t('studentRegistration.labels.visualAid')} (${t(
                        'optional'
                      )})`}
                    </SwitchComponent>
                  )}
                />

                {/* Extra Training Info - OPTIONAL */}
                <div className="sm:col-span-2">
                  <Controller
                    name="training.extra_training_info"
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <QuillEditor
                        value={value || ''}
                        onChange={onChange}
                        label={`${t('studentRegistration.labels.notes')} (${t(
                          'optional'
                        )})`}
                        className="col-span-full [&_.ql-editor]:min-h-[100px]"
                      />
                    )}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Eligibility Results Card Component
function EligibilityResultsCard({
  result,
}: {
  result: ValidateEligibilityResponse;
}) {
  const { t } = useFormsTranslation();
  const hasErrors = result.errors.length > 0;
  const hasWarnings = result.warnings.length > 0;
  const hasCredits = result.classes.some((c) => c.creditReductions.length > 0);

  if (!hasErrors && !hasWarnings && !hasCredits && result.eligible) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3">
        <PiCheckCircle className="h-5 w-5 text-green-600" />
        <span className="text-sm text-green-700">
          {t('studentRegistration.eligibility.eligible')}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Errors */}
      {hasErrors && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:bg-red-lighter">
          <div className="flex items-start gap-3">
            <PiWarning className="mt-0.5 h-5 w-5 text-red-600" />
            <div>
              <h4 className="font-medium text-red-900 dark:text-red-600">
                {t('studentRegistration.eligibility.notEligible')}
              </h4>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-red-700">
                {result.errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Warnings */}
      {hasWarnings && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <div className="flex items-start gap-3">
            <PiInfo className="mt-0.5 h-5 w-5 text-yellow-600" />
            <div>
              <h4 className="font-medium text-yellow-900 dark:text-yellow-600">
                Warnings
              </h4>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-yellow-700">
                {result.warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Credit Reductions */}
      {hasCredits && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <div className="flex items-start gap-3">
            <PiLightning className="mt-0.5 h-5 w-5 text-blue-600" />
            <div>
              <h4 className="font-medium text-blue-900">Credit Reductions</h4>
              <div className="mt-2 space-y-2">
                {result.classes
                  .filter((c) => c.creditReductions.length > 0)
                  .map((cls) => (
                    <div key={cls.class_id} className="text-sm text-blue-700">
                      <span className="font-medium">{cls.class_name}:</span>
                      <ul className="ml-4 mt-1 list-inside list-disc">
                        {cls.creditReductions.map((credit, idx) => (
                          <li key={idx}>
                            {credit.trainingType}: {credit.creditedHours}h (
                            {credit.fromClass})
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
