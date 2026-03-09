'use client';

import { useEffect, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { useFormsTranslation } from '@/hooks/use-translation';
import {
  PiPencil,
  PiUser,
  PiMapPin,
  PiGraduationCap,
  PiCamera,
  PiCheckCircle,
  PiIdentificationCard,
  PiX,
  PiUsersFour,
} from 'react-icons/pi';
import type { FullRegistrationSchemaType, RegistrationStep } from '../types';
import type { TClass } from '@/data/api/helper/fahrschule/class';
import type { TBranch } from '@/data/api/helper/fahrschule/branch';
import type { TInstructor } from 'store/fs-manager/types';
import type { TPriceList } from 'store/fs-manager/finsuite/price-list-store';
import type { TPaymentMethod } from '@/data/api/helper/fahrschule/payment-methods-data';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { featuredImageApi } from '@/data/api/featured-image-api';
import FeaturedAvatars from '@/app/shared/fs-manager/featured-avatars';
import { formatDate } from '@/utils/format-date';

interface StepReviewProps {
  className?: string;
  onGoToStep: (step: RegistrationStep) => void;
  classes: TClass[];
  branches: TBranch[];
  instructors: TInstructor[];
  priceLists: TPriceList[];
  paymentMethods: TPaymentMethod[];
  isSubmitting?: boolean;
}

export default function StepReview({
  className,
  onGoToStep,
  classes,
  branches,
  instructors,
  priceLists,
  paymentMethods,
}: StepReviewProps) {
  const { t } = useFormsTranslation();
  const { showError } = useFeedbackModal();

  const { watch, setValue } = useFormContext<FullRegistrationSchemaType>();

  const formData = watch();
  const selectedImageId = watch('review.image_id');
  const imagePreview = watch('review.image_preview');

  // Calculate if student is a minor (under 18)
  const isMinor = useMemo(() => {
    const birthday = formData.personal?.birthday;
    if (!birthday) return false;
    const birthDate = new Date(birthday);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age < 18;
  }, [formData.personal?.birthday]);

  // Fetch avatars from API
  const avatarsQuery = useQuery({
    queryKey: [QUERY_KEYS.AVATARS],
    queryFn: () => featuredImageApi.list(),
    select: (data) => data?.data?.map((item) => item.file) ?? [],
  });

  // Handle error (v5 pattern)
  useEffect(() => {
    if (avatarsQuery.error) {
      showError(t('studentRegistration.errors.loadingFailed'), {
        title: t('error'),
      });
    }
  }, [avatarsQuery.error, t, showError]);

  // Select a random avatar by default if no image is selected
  useEffect(() => {
    if (
      avatarsQuery.data &&
      avatarsQuery.data.length > 0 &&
      !selectedImageId &&
      !imagePreview
    ) {
      const randomIndex = Math.floor(Math.random() * avatarsQuery.data.length);
      const randomAvatar = avatarsQuery.data[randomIndex];
      if (randomAvatar?.id) {
        setValue('review.image_id', randomAvatar.id);
      }
    }
  }, [avatarsQuery.data, selectedImageId, imagePreview, setValue]);

  // Lookup helpers
  const getClassName = (id: string) =>
    classes.find((c) => c.id === id)?.name || id;
  const getBranchName = (id: string) =>
    branches.find((b) => b.id === id)?.name || id;

  // Translate guardian relationship value to localized string
  const getGuardianRelationshipLabel = (value: string | undefined): string => {
    if (!value) return '-';
    const relationshipMap: Record<string, string> = {
      Mutter: t('studentRegistration.options.guardianRelationship.mother'),
      Vater: t('studentRegistration.options.guardianRelationship.father'),
      Vormund: t('studentRegistration.options.guardianRelationship.guardian'),
      Großeltern: t(
        'studentRegistration.options.guardianRelationship.grandparent'
      ),
      Sonstige: t('studentRegistration.options.guardianRelationship.other'),
    };
    return relationshipMap[value] || value;
  };
  const getInstructorName = (id: string) => {
    const ins = instructors.find((i) => i.id === id);
    return ins ? `${ins.first_name} ${ins.last_name}` : id;
  };
  const getPriceListName = (id: string) =>
    priceLists.find((p) => p.id === id)?.name || id;
  const getPaymentMethodName = (id: string) =>
    paymentMethods.find((pm) => pm.id === id)?.name || id;

  // Map issue type enum to translated label (never show raw enum)
  const getIssueTypeLabel = (issueType: string | undefined): string => {
    if (!issueType) return '-';
    const labelMap: Record<string, string> = {
      FIRST_ISSUE: t('studentRegistration.options.issueType.firstIssue'),
      EXTENSION: t('studentRegistration.options.issueType.extension'),
      CONVERSION: t('studentRegistration.options.issueType.conversion'),
      REISSUANCE: t('studentRegistration.options.issueType.reissuance'),
      SCHOOL_TRANSFER: t('studentRegistration.options.issueType.schoolTransfer'),
      CLASS_UPGRADE: t('studentRegistration.options.issueType.classUpgrade'),
      KEY_NUMBER: t('studentRegistration.options.issueType.keyNumber'),
      RENEWAL: t('studentRegistration.options.issueType.renewal'),
      PROFESSIONAL_QUALIFICATION: t('studentRegistration.options.issueType.professionalQualification'),
    };
    return labelMap[issueType] || issueType;
  };

  // Map reissuance sub-type enum to translated label
  const getReissuanceSubTypeLabel = (subType: string | undefined): string => {
    if (!subType) return '-';
    const labelMap: Record<string, string> = {
      COURT_REVOCATION: t('studentRegistration.options.reissuanceSubType.courtRevocation'),
      ADMINISTRATIVE_REVOCATION: t('studentRegistration.options.reissuanceSubType.administrativeRevocation'),
      VOLUNTARY_SURRENDER: t('studentRegistration.options.reissuanceSubType.voluntarySurrender'),
    };
    return labelMap[subType] || subType;
  };

  // Map key number type enum to translated label
  const getKeyNumberTypeLabel = (type: string | undefined): string => {
    if (!type) return '-';
    const labelMap: Record<string, string> = {
      B196: t('studentRegistration.options.keyNumberType.b196'),
      B96: t('studentRegistration.options.keyNumberType.b96'),
    };
    return labelMap[type] || type;
  };

  // Map professional qualification type enum to translated label
  const getProfQualTypeLabel = (type: string | undefined): string => {
    if (!type) return '-';
    const labelMap: Record<string, string> = {
      INITIAL_QUALIFICATION: t('studentRegistration.options.profQualType.initial'),
      REFRESHER: t('studentRegistration.options.profQualType.refresher'),
    };
    return labelMap[type] || type;
  };

  // Handle profile photo upload
  const handleProfilePhotoChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setValue('review.image_preview', result, { shouldDirty: true });
        setValue('review.image_id', undefined, { shouldDirty: true }); // Clear avatar when custom image is uploaded
      };
      reader.readAsDataURL(file);
      setValue('review.new_image', file, { shouldDirty: true });
    }
  };

  // Handle remove custom image
  const handleRemoveImage = () => {
    setValue('review.new_image', undefined, { shouldDirty: true });
    setValue('review.image_preview', undefined, { shouldDirty: true });
  };

  // Get current display image
  const getCurrentDisplayImage = () => {
    if (imagePreview) {
      return imagePreview;
    }
    if (selectedImageId && avatarsQuery.data) {
      const avatar = avatarsQuery.data.find((a) => a?.id === selectedImageId);
      return avatar?.url || null;
    }
    return null;
  };

  const displayImage = getCurrentDisplayImage();

  const formatDisplayDate = (date: Date | string | undefined) => {
    if (!date) return '-';
    return formatDate(date, 'dd.MM.yyyy');
  };

  return (
    <div className={cn('flex flex-1 flex-col space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('studentRegistration.sections.reviewSummary')}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {t('studentRegistration.review.confirmSubmit')}
        </p>
      </div>

      {/* Profile Photo Upload */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-start gap-4">
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-gray-50">
              {displayImage ? (
                <Image
                  src={displayImage}
                  alt="Profile preview"
                  fill
                  className="object-cover"
                />
              ) : (
                <PiUser className="h-12 w-12 text-gray-400" />
              )}
            </div>
            <label
              htmlFor="profile-photo-upload"
              className="absolute -bottom-1 -right-1 cursor-pointer rounded-full bg-primary p-2 text-white shadow-lg hover:bg-primary/90"
            >
              <PiCamera className="h-4 w-4" />
            </label>
            <input
              type="file"
              id="profile-photo-upload"
              accept="image/*"
              onChange={handleProfilePhotoChange}
              className="hidden"
            />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-gray-900">
              {t('studentRegistration.labels.profilePhoto')}
            </h4>
            <p className="mt-1 text-sm text-gray-500">
              {t('studentRegistration.buttons.uploadPhoto')}
            </p>
            {imagePreview && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                color="danger"
                onClick={handleRemoveImage}
                className="mt-2"
              >
                <PiX className="mr-1 h-4 w-4" />
                Remove
              </Button>
            )}
          </div>
        </div>

        {/* Avatar Selection - Using FeaturedAvatars Accordion */}
        <div className="mt-4 border-t border-gray-200 pt-4">
          <FeaturedAvatars
            avatars={avatarsQuery.data ?? []}
            isLoading={avatarsQuery.isLoading}
            selectedAvatar={avatarsQuery.data?.find(
              (img) => img?.id === selectedImageId
            )}
            defaultOpen={false}
            onSelect={(image) => {
              setValue('review.image_id', image ? image.id : undefined, {
                shouldDirty: true,
              });
              setValue('review.new_image', undefined, { shouldDirty: true });
              setValue('review.image_preview', undefined, {
                shouldDirty: true,
              });
            }}
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="space-y-4">
        {/* Personal Information Card */}
        <SummaryCard
          title={t('studentRegistration.review.personalInfo')}
          icon={<PiUser className="h-5 w-5" />}
          onEdit={() => onGoToStep(0 as RegistrationStep)}
          editLabel={t('studentRegistration.buttons.edit')}
        >
          <SummaryGrid>
            <SummaryItem
              label={t('studentRegistration.labels.salutation')}
              value={formData.personal?.salutation || '-'}
            />
            <SummaryItem
              label={t('studentRegistration.labels.firstName')}
              value={`${formData.personal?.first_name || ''} ${
                formData.personal?.last_name || ''
              }`}
            />
            <SummaryItem
              label={t('studentRegistration.labels.email')}
              value={formData.personal?.email || '-'}
            />
            <SummaryItem
              label={t('studentRegistration.labels.phone')}
              value={formData.personal?.telephone || '-'}
            />
            <SummaryItem
              label={t('studentRegistration.labels.dateOfBirth')}
              value={formatDisplayDate(formData.personal?.birthday)}
            />
            <SummaryItem
              label={t('studentRegistration.labels.placeOfBirth')}
              value={formData.personal?.place_of_birth || '-'}
            />
            <SummaryItem
              label={t('studentRegistration.labels.citizenship')}
              value={formData.personal?.citizenship || '-'}
            />
            <SummaryItem
              label={t('studentRegistration.labels.language')}
              value={
                formData.personal?.languages?.length
                  ? formData.personal.languages
                      .map((code: string) =>
                        t(`studentRegistration.options.language.${code}` as any)
                      )
                      .join(', ')
                  : '-'
              }
            />
          </SummaryGrid>
        </SummaryCard>

        {/* Guardian Information Card - Only shown for minors */}
        {isMinor && (
          <SummaryCard
            title={t('studentRegistration.sections.guardianInfo')}
            icon={<PiUsersFour className="h-5 w-5" />}
            onEdit={() => onGoToStep(0 as RegistrationStep)}
            editLabel={t('studentRegistration.buttons.edit')}
          >
            <SummaryGrid>
              <SummaryItem
                label={t('studentRegistration.labels.guardianName')}
                value={formData.personal?.guardian_name || '-'}
              />
              <SummaryItem
                label={t('studentRegistration.labels.guardianRelationship')}
                value={getGuardianRelationshipLabel(
                  formData.personal?.guardian_relationship
                )}
              />
              <SummaryItem
                label={t('studentRegistration.labels.guardianPhone')}
                value={formData.personal?.guardian_phone || '-'}
              />
              <SummaryItem
                label={t('studentRegistration.labels.guardianEmail')}
                value={formData.personal?.guardian_email || '-'}
              />
              {/* Second Guardian (if provided) */}
              {formData.personal?.second_guardian_name && (
                <>
                  <SummaryItem
                    label={t('studentRegistration.labels.secondGuardianName')}
                    value={formData.personal.second_guardian_name}
                  />
                  <SummaryItem
                    label={t(
                      'studentRegistration.labels.secondGuardianRelationship'
                    )}
                    value={getGuardianRelationshipLabel(
                      formData.personal.second_guardian_relationship
                    )}
                  />
                  <SummaryItem
                    label={t('studentRegistration.labels.secondGuardianPhone')}
                    value={formData.personal.second_guardian_phone || '-'}
                  />
                </>
              )}
            </SummaryGrid>
          </SummaryCard>
        )}

        {/* Address Card */}
        <SummaryCard
          title={t('studentRegistration.review.addressInfo')}
          icon={<PiMapPin className="h-5 w-5" />}
          onEdit={() => onGoToStep(1 as RegistrationStep)}
          editLabel={t('studentRegistration.buttons.edit')}
        >
          <SummaryGrid>
            <SummaryItem
              label={t('studentRegistration.labels.street')}
              value={formData.address?.address || '-'}
              fullWidth
            />
            <SummaryItem
              label={t('studentRegistration.labels.postalCode')}
              value={formData.address?.postcode || '-'}
            />
            <SummaryItem
              label={t('studentRegistration.labels.city')}
              value={formData.address?.city || '-'}
            />
            <SummaryItem
              label={t('studentRegistration.labels.country')}
              value={formData.address?.country || '-'}
            />
          </SummaryGrid>
        </SummaryCard>

        {/* Training Card */}
        <SummaryCard
          title={t('studentRegistration.review.trainingInfo')}
          icon={<PiGraduationCap className="h-5 w-5" />}
          onEdit={() => onGoToStep(2 as RegistrationStep)}
          editLabel={t('studentRegistration.buttons.edit')}
        >
          <SummaryGrid>
            <SummaryItem
              label={t('studentRegistration.labels.branch')}
              value={
                formData.training?.branch_id
                  ? getBranchName(formData.training.branch_id)
                  : '-'
              }
            />
            <SummaryItem
              label={t('studentRegistration.labels.issueType')}
              value={getIssueTypeLabel(formData.training?.issue_type)}
            />
            <SummaryItem
              label={t('studentRegistration.labels.classes')}
              value={
                formData.training?.classes?.length
                  ? formData.training.classes.map(getClassName).join(', ')
                  : '-'
              }
              fullWidth
            />
            <SummaryItem
              label={t('studentRegistration.labels.priceList')}
              value={
                formData.training?.price_list_id
                  ? getPriceListName(formData.training.price_list_id)
                  : '-'
              }
            />
            <SummaryItem
              label={t('studentRegistration.labels.paymentMethod')}
              value={
                formData.training?.payment_methods?.length
                  ? formData.training.payment_methods
                      .map(getPaymentMethodName)
                      .join(', ')
                  : '-'
              }
            />
            <SummaryItem
              label={t('studentRegistration.labels.instructors')}
              value={
                formData.training?.instructors?.length
                  ? formData.training.instructors
                      .map(getInstructorName)
                      .join(', ')
                  : '-'
              }
            />
            {formData.training?.register_bf17 && (
              <SummaryItem
                label="BF17"
                value={<span className="font-medium text-blue-600">Yes</span>}
              />
            )}
          </SummaryGrid>

          {/* Existing Licenses */}
          {formData.training?.existing_licenses &&
            formData.training.existing_licenses.length > 0 && (
              <div className="mt-4 border-t border-gray-100 pt-4">
                <h5 className="mb-2 text-sm font-medium text-gray-700">
                  {t('studentRegistration.sections.existingLicenses')}
                </h5>
                <div className="space-y-2">
                  {formData.training.existing_licenses.map((license, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 text-sm text-gray-600"
                    >
                      <PiIdentificationCard className="h-4 w-4" />
                      <span>
                        {license.class_id
                          ? getClassName(license.class_id)
                          : '-'}
                      </span>
                      {license.issue_date && (
                        <span className="text-gray-400">
                          • {formatDisplayDate(license.issue_date)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          {/* Type-Specific Details: REISSUANCE */}
          {formData.training?.issue_type === 'REISSUANCE' && (
            <div className="mt-4 border-t border-gray-100 pt-4">
              <h5 className="mb-2 text-sm font-medium text-gray-700">
                {t('studentRegistration.review.reissuanceDetails')}
              </h5>
              <SummaryGrid>
                <SummaryItem
                  label={t('studentRegistration.labels.reissuanceSubType')}
                  value={getReissuanceSubTypeLabel(formData.training.reissuance_sub_type)}
                />
                <SummaryItem
                  label={t('studentRegistration.labels.sperrfristEnd')}
                  value={formatDisplayDate(formData.training.sperrfrist_end)}
                />
                <SummaryItem
                  label={t('studentRegistration.labels.mpuRequired')}
                  value={formData.training.mpu_required
                    ? t('studentRegistration.review.yes')
                    : t('studentRegistration.review.no')}
                />
                {formData.training.revocation_date && (
                  <SummaryItem
                    label={t('studentRegistration.labels.revocationDate')}
                    value={formatDisplayDate(formData.training.revocation_date)}
                  />
                )}
                {formData.training.revocation_authority && (
                  <SummaryItem
                    label={t('studentRegistration.labels.revocationAuthority')}
                    value={formData.training.revocation_authority}
                  />
                )}
              </SummaryGrid>
            </div>
          )}

          {/* Type-Specific Details: SCHOOL_TRANSFER */}
          {formData.training?.issue_type === 'SCHOOL_TRANSFER' && (
            <div className="mt-4 border-t border-gray-100 pt-4">
              <h5 className="mb-2 text-sm font-medium text-gray-700">
                {t('studentRegistration.review.schoolTransferDetails')}
              </h5>
              <SummaryGrid>
                <SummaryItem
                  label={t('studentRegistration.labels.previousSchoolName')}
                  value={formData.training.previous_school_name || '-'}
                />
                <SummaryItem
                  label={t('studentRegistration.labels.previousSchoolCity')}
                  value={formData.training.previous_school_city || '-'}
                />
                {formData.training.transfer_certificate_date && (
                  <SummaryItem
                    label={t('studentRegistration.labels.transferCertificateDate')}
                    value={formatDisplayDate(formData.training.transfer_certificate_date)}
                  />
                )}
                {formData.training.previous_application_ref && (
                  <SummaryItem
                    label={t('studentRegistration.labels.previousApplicationRef')}
                    value={formData.training.previous_application_ref}
                  />
                )}
              </SummaryGrid>
              {formData.training.transfer_training_imports &&
                formData.training.transfer_training_imports.length > 0 && (
                  <div className="mt-3">
                    <h6 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                      {t('studentRegistration.labels.transferTrainingHours')}
                    </h6>
                    <div className="space-y-1">
                      {formData.training.transfer_training_imports.map((imp, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 text-sm text-gray-600"
                        >
                          <span>{imp.class_id ? getClassName(imp.class_id) : '-'}</span>
                          <span className="text-gray-400">•</span>
                          <span>{imp.training_type}</span>
                          <span className="text-gray-400">•</span>
                          <span className="font-medium">{imp.hours_completed}h</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}

          {/* Type-Specific Details: CLASS_UPGRADE */}
          {formData.training?.issue_type === 'CLASS_UPGRADE' && (
            <div className="mt-4 border-t border-gray-100 pt-4">
              <h5 className="mb-2 text-sm font-medium text-gray-700">
                {t('studentRegistration.review.classUpgradeDetails')}
              </h5>
              <SummaryGrid>
                <SummaryItem
                  label={t('studentRegistration.labels.upgradeFromClass')}
                  value={formData.training.upgrade_from_class_id
                    ? getClassName(formData.training.upgrade_from_class_id)
                    : '-'}
                />
                <SummaryItem
                  label={t('studentRegistration.labels.upgradeHoldingSince')}
                  value={formatDisplayDate(formData.training.upgrade_holding_since)}
                />
              </SummaryGrid>
            </div>
          )}

          {/* Type-Specific Details: KEY_NUMBER */}
          {formData.training?.issue_type === 'KEY_NUMBER' && (
            <div className="mt-4 border-t border-gray-100 pt-4">
              <h5 className="mb-2 text-sm font-medium text-gray-700">
                {t('studentRegistration.review.keyNumberDetails')}
              </h5>
              <SummaryGrid>
                <SummaryItem
                  label={t('studentRegistration.labels.keyNumberType')}
                  value={getKeyNumberTypeLabel(formData.training.key_number_type)}
                />
              </SummaryGrid>
            </div>
          )}

          {/* Type-Specific Details: RENEWAL */}
          {formData.training?.issue_type === 'RENEWAL' && (
            <div className="mt-4 border-t border-gray-100 pt-4">
              <h5 className="mb-2 text-sm font-medium text-gray-700">
                {t('studentRegistration.review.renewalDetails')}
              </h5>
              <SummaryGrid>
                <SummaryItem
                  label={t('studentRegistration.labels.renewalExpiryDate')}
                  value={formatDisplayDate(formData.training.renewal_expiry_date)}
                />
              </SummaryGrid>
            </div>
          )}

          {/* Type-Specific Details: PROFESSIONAL_QUALIFICATION */}
          {formData.training?.issue_type === 'PROFESSIONAL_QUALIFICATION' && (
            <div className="mt-4 border-t border-gray-100 pt-4">
              <h5 className="mb-2 text-sm font-medium text-gray-700">
                {t('studentRegistration.review.professionalQualificationDetails')}
              </h5>
              <SummaryGrid>
                <SummaryItem
                  label={t('studentRegistration.labels.profQualType')}
                  value={getProfQualTypeLabel(formData.training.prof_qual_type)}
                />
              </SummaryGrid>
            </div>
          )}
        </SummaryCard>
      </div>

      {/* Submit Info */}
      <div className="mt-8 flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 dark:bg-green-lighter">
        <PiCheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600" />
        <div className="flex-1">
          <h4 className="font-medium text-green-900 dark:text-green-600">
            {t('studentRegistration.review.confirmSubmit')}
          </h4>
          <p className="mt-1 text-sm text-green-700">
            {t('studentRegistration.steps.review')}
          </p>
        </div>
      </div>
    </div>
  );
}

// Helper Components
function SummaryCard({
  title,
  icon,
  onEdit,
  editLabel = 'Edit',
  children,
}: {
  title: string;
  icon: React.ReactNode;
  onEdit: () => void;
  editLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-2 text-gray-700">
          {icon}
          <h4 className="font-medium">{title}</h4>
        </div>
        <Button
          type="button"
          variant="text"
          size="sm"
          onClick={onEdit}
          className="text-primary"
        >
          <PiPencil className="mr-1 h-4 w-4" />
          {editLabel}
        </Button>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function SummaryGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
  );
}

function SummaryItem({
  label,
  value,
  fullWidth,
}: {
  label: string;
  value: React.ReactNode;
  fullWidth?: boolean;
}) {
  return (
    <div className={cn(fullWidth && 'sm:col-span-2')}>
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-gray-900">{value}</dd>
    </div>
  );
}
