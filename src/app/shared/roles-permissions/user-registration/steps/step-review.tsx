'use client';

import { useFormContext } from 'react-hook-form';
import { useTranslations, useLocale } from 'next-intl';
import cn from '@/utils/class-names';
import type { FullUserSchemaType, UserRegistrationStep } from '../types';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { PiPencilSimple } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import type { TRole } from '@/data/api/helper/roles';

// Locale mapping for date-fns
const dateLocales: Record<string, Locale> = {
  de: de,
  en: enUS,
};

interface StepReviewProps {
  className?: string;
  onGoToStep: (step: UserRegistrationStep) => void;
  isSubmitting?: boolean;
  roles?: TRole[];
}

interface ReviewSectionProps {
  title: string;
  stepIndex: number;
  onEdit: (step: number) => void;
  editLabel: string;
  children: React.ReactNode;
}

function ReviewSection({
  title,
  stepIndex,
  onEdit,
  editLabel,
  children,
}: ReviewSectionProps) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="font-medium text-gray-900">{title}</h4>
        <Button
          type="button"
          variant="text"
          size="sm"
          onClick={() => onEdit(stepIndex)}
          className="text-primary hover:text-primary-dark"
        >
          <PiPencilSimple className="mr-1 h-4 w-4" />
          {editLabel}
        </Button>
      </div>
      <div className="grid gap-2 text-sm">{children}</div>
    </div>
  );
}

interface ReviewFieldProps {
  label: string;
  value?: string | number | null;
}

function ReviewField({ label, value }: ReviewFieldProps) {
  if (!value) return null;
  return (
    <div className="flex flex-wrap justify-between gap-2">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value}</span>
    </div>
  );
}

export default function StepReview({
  className,
  onGoToStep,
  isSubmitting,
  roles = [],
}: StepReviewProps) {
  const t = useTranslations('roles.userRegistration');
  const tRoles = useTranslations('roles');
  const locale = useLocale();
  const { watch } = useFormContext<FullUserSchemaType>();

  const formData = watch();

  // Format date for display using dynamic locale
  const formatDate = (date: Date | undefined): string => {
    if (!date) return '';
    try {
      return format(date, 'dd.MM.yyyy', { locale: dateLocales[locale] || de });
    } catch {
      return '';
    }
  };

  // Get localized role names from role IDs
  const getLocalizedRoleNames = (roleIds: string[] | undefined): string => {
    if (!roleIds || roleIds.length === 0) return '';
    return roleIds
      .map((roleId) => {
        const role = roles.find((r) => r.id === roleId);
        if (!role) return roleId;
        // Try to get localized name, fallback to role.name
        return tRoles.has(`roleNames.${role.name}`)
          ? tRoles(`roleNames.${role.name}`)
          : role.name;
      })
      .join(', ');
  };

  // Get localized status
  const getLocalizedStatus = (status: string | undefined): string => {
    if (!status) return '';
    return tRoles.has(`statusNames.${status}`)
      ? tRoles(`statusNames.${status}`)
      : status;
  };

  const handleEdit = (step: number) => {
    onGoToStep(step as UserRegistrationStep);
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('review.title')}
        </h3>
        <p className="mt-1 text-sm text-gray-500">{t('review.description')}</p>
      </div>

      {/* Review Sections */}
      <div className="space-y-4">
        {/* Personal Info */}
        <ReviewSection
          title={t('personal.title')}
          stepIndex={0}
          onEdit={handleEdit}
          editLabel={t('review.edit')}
        >
          <ReviewField
            label={t('review.salutation')}
            value={formData.personal?.salutation}
          />
          <ReviewField
            label={t('review.firstName')}
            value={formData.personal?.first_name}
          />
          <ReviewField
            label={t('review.middleName')}
            value={formData.personal?.middle_name}
          />
          <ReviewField
            label={t('review.lastName')}
            value={formData.personal?.last_name}
          />
          <ReviewField
            label={t('review.birthday')}
            value={formatDate(formData.personal?.birthday)}
          />
        </ReviewSection>

        {/* Contact Info */}
        <ReviewSection
          title={t('contact.title')}
          stepIndex={1}
          onEdit={handleEdit}
          editLabel={t('review.edit')}
        >
          <ReviewField
            label={t('review.email')}
            value={formData.contact?.email}
          />
          <ReviewField
            label={t('review.phone')}
            value={formData.contact?.phone}
          />
          <ReviewField
            label={t('review.address')}
            value={formData.contact?.address}
          />
          <ReviewField
            label={t('review.postcode')}
            value={formData.contact?.postcode}
          />
          <ReviewField
            label={t('review.city')}
            value={formData.contact?.city}
          />
          <ReviewField
            label={t('review.country')}
            value={formData.contact?.country}
          />
        </ReviewSection>

        {/* Access Info */}
        <ReviewSection
          title={t('access.title')}
          stepIndex={2}
          onEdit={handleEdit}
          editLabel={t('review.edit')}
        >
          <ReviewField
            label={t('review.roles')}
            value={getLocalizedRoleNames(formData.access?.roles)}
          />
          <ReviewField
            label={t('review.status')}
            value={getLocalizedStatus(formData.access?.status)}
          />
          <ReviewField
            label={t('review.activeSince')}
            value={formatDate(formData.access?.active_since)}
          />
          <ReviewField
            label={t('review.password')}
            value={formData.access?.temporary_password ? '••••••••' : undefined}
          />
        </ReviewSection>
      </div>

      {isSubmitting && (
        <div className="flex items-center justify-center py-4">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="ml-2 text-sm text-gray-500">
            {t('review.saving')}
          </span>
        </div>
      )}
    </div>
  );
}
