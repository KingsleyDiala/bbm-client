'use client';

import { TValidationResult } from '@/types/compliance-documents';
import { Alert } from '@/components/ui/alert';
import { PiCheckCircle, PiWarningCircle, PiInfo } from 'react-icons/pi';
import cn from '@/utils/class-names';
import { useTranslations } from 'next-intl';

interface ComplianceValidationAlertProps {
  validation?: TValidationResult | null;
  isLoading?: boolean;
  className?: string;
}

/**
 * Compact alert component for displaying compliance document validation status
 * Used in student details header to show at-a-glance status
 */
export function ComplianceValidationAlert({
  validation,
  isLoading,
  className,
}: ComplianceValidationAlertProps) {
  const t = useTranslations('compliance');

  if (isLoading) {
    return (
      <div
        className={cn(
          'flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-500 dark:bg-gray-800',
          className
        )}
      >
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600" />
        <span>{t('validation.checking')}</span>
      </div>
    );
  }

  if (!validation) {
    return null;
  }

  const { isValid, missingDocumentNames, expiredDocumentNames } = validation;
  const hasMissing = missingDocumentNames.length > 0;
  const hasExpired = expiredDocumentNames.length > 0;

  // All documents verified
  if (isValid) {
    return (
      <Alert
        variant="flat"
        color="success"
        icon={<PiCheckCircle className="h-5 w-5" />}
        className={cn('py-2', className)}
      >
        <span className="text-sm font-medium">
          {t('validation.allVerified')}
        </span>
      </Alert>
    );
  }

  // Build warning message
  const issues: string[] = [];
  if (hasMissing) {
    issues.push(
      `${t('validation.missing')}: ${missingDocumentNames.join(', ')}`
    );
  }
  if (hasExpired) {
    issues.push(
      `${t('validation.expired')}: ${expiredDocumentNames.join(', ')}`
    );
  }

  return (
    <Alert
      variant="flat"
      color="danger"
      icon={<PiWarningCircle className="h-5 w-5" />}
      className={cn('py-2', className)}
    >
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">
          {t('validation.incompleteTitle')}
        </span>
        <span className="text-xs opacity-80">{issues.join(' • ')}</span>
      </div>
    </Alert>
  );
}

/**
 * Progress indicator showing document completion status
 */
interface ComplianceProgressProps {
  total: number;
  verified: number;
  className?: string;
}

export function ComplianceProgress({
  total,
  verified,
  className,
}: ComplianceProgressProps) {
  const t = useTranslations('compliance');
  const percentage = total > 0 ? Math.round((verified / total) * 100) : 0;
  const isComplete = verified === total && total > 0;

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="flex items-center gap-2">
        {isComplete ? (
          <PiCheckCircle className="h-5 w-5 text-green-500" />
        ) : (
          <PiInfo className="h-5 w-5 text-amber-500" />
        )}
        <span className="text-sm font-medium text-gray-700">
          {t('progress.label', { verified, total })}
        </span>
      </div>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300',
            isComplete ? 'bg-green-500' : 'bg-amber-500'
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default ComplianceValidationAlert;
