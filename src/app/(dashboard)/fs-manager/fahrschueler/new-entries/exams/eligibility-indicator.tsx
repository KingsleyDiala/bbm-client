'use client';

import React from 'react';
import { TClassEligibility, TEligibilityChecks } from '@/types/student-exam';
import { Tooltip } from 'rizzui';
import cn from '@/utils/class-names';
import { PiCheckCircleFill, PiWarningCircleFill } from 'react-icons/pi';
import { useLocale } from 'next-intl';
import { useCommonTranslation } from '@/hooks/use-translation';

interface EligibilityIndicatorProps {
  eligibility: TClassEligibility | undefined;
  showDetails?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

// Localized check names
const checkNameLabels: Record<string, { de: string; en: string }> = {
  ageCheck: { de: 'Altersanforderung', en: 'Age Requirement' },
  complianceCheck: { de: 'Dokumente', en: 'Documents' },
  prerequisiteCheck: { de: 'Voraussetzungen', en: 'Prerequisites' },
  duplicateCheck: { de: 'Doppelbuchung', en: 'Duplicate Booking' },
  applicationCheck: { de: 'Antrag', en: 'Application' },
  trainingProgressCheck: {
    de: 'Ausbildungsfortschritt',
    en: 'Training Progress',
  },
  documentSignatureCheck: { de: 'Unterschriften', en: 'Signatures' },
};

const EligibilityIndicator: React.FC<EligibilityIndicatorProps> = ({
  eligibility,
  showDetails = false,
  className,
  size = 'md',
}) => {
  const locale = useLocale() as 'de' | 'en';
  const { t } = useCommonTranslation();

  if (!eligibility) {
    return null;
  }

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  const renderCheckDetails = (checks: TEligibilityChecks) => {
    return Object.entries(checks).map(([key, check]) => {
      if (!check) return null;
      const label = checkNameLabels[key]?.[locale] || key;
      return (
        <div
          key={key}
          className={cn(
            'flex items-center gap-2 text-sm',
            check.passed ? 'text-green-600' : 'text-red-600'
          )}
        >
          {check.passed ? (
            <PiCheckCircleFill className="h-4 w-4 shrink-0" />
          ) : (
            <PiWarningCircleFill className="h-4 w-4 shrink-0" />
          )}
          <span>{label}</span>
        </div>
      );
    });
  };

  const tooltipContent = (
    <div className="max-w-xs space-y-2 p-2">
      {eligibility.canBook ? (
        <p className="font-medium text-green-600">
          {t('studentEntries.canBook')}
        </p>
      ) : (
        <>
          <p className="font-medium text-red-600">
            {t('studentEntries.cannotBook')}
          </p>
          {eligibility.reasons.length > 0 && (
            <ul className="list-inside list-disc space-y-1 text-sm text-gray-700">
              {eligibility.reasons.map((reason, index) => (
                <li key={index}>{reason}</li>
              ))}
            </ul>
          )}
        </>
      )}
      {showDetails && eligibility.checks && (
        <div className="mt-2 border-t border-gray-200 pt-2">
          <p className="mb-1 text-xs font-medium text-gray-500">
            {locale === 'de' ? 'Details:' : 'Details:'}
          </p>
          {renderCheckDetails(eligibility.checks)}
        </div>
      )}
    </div>
  );

  if (eligibility.canBook) {
    return (
      <Tooltip content={() => tooltipContent} placement="top">
        <span className={cn('inline-flex cursor-help items-center', className)}>
          <PiCheckCircleFill
            className={cn(iconSizes[size], 'text-green-500')}
          />
        </span>
      </Tooltip>
    );
  }

  return (
    <Tooltip content={() => tooltipContent} placement="top">
      <span className={cn('inline-flex cursor-help items-center', className)}>
        <PiWarningCircleFill
          className={cn(iconSizes[size], 'text-amber-500')}
        />
      </span>
    </Tooltip>
  );
};

/**
 * Compact badge showing eligibility status with issue count
 */
interface EligibilityBadgeProps {
  eligibility: TClassEligibility | undefined;
  className?: string;
}

export const EligibilityBadge: React.FC<EligibilityBadgeProps> = ({
  eligibility,
  className,
}) => {
  const locale = useLocale() as 'de' | 'en';
  const { t } = useCommonTranslation();

  if (!eligibility) {
    return null;
  }

  if (eligibility.canBook) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700',
          className
        )}
      >
        <PiCheckCircleFill className="h-3 w-3" />
        {t('studentEntries.canBook')}
      </span>
    );
  }

  const issueCount = eligibility.reasons.length;

  return (
    <Tooltip
      content={() => (
        <ul className="max-w-xs list-inside list-disc space-y-1 p-2 text-sm">
          {eligibility.reasons.map((reason, index) => (
            <li key={index}>{reason}</li>
          ))}
        </ul>
      )}
      placement="top"
    >
      <span
        className={cn(
          'inline-flex cursor-help items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700',
          className
        )}
      >
        <PiWarningCircleFill className="h-3 w-3" />
        {issueCount} {locale === 'de' ? 'Problem' : 'issue'}
        {issueCount !== 1 && (locale === 'de' ? 'e' : 's')}
      </span>
    </Tooltip>
  );
};

/**
 * Inline eligibility message for form validation
 */
interface EligibilityMessageProps {
  eligibility: TClassEligibility | undefined;
  className?: string;
}

export const EligibilityMessage: React.FC<EligibilityMessageProps> = ({
  eligibility,
  className,
}) => {
  const { t } = useCommonTranslation();

  if (!eligibility || eligibility.canBook) {
    return null;
  }

  return (
    <div
      className={cn(
        'rounded-lg border border-amber-200 bg-amber-50 p-3',
        className
      )}
    >
      <div className="flex items-start gap-2">
        <PiWarningCircleFill className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div className="flex-1">
          <p className="mb-2 text-left font-medium text-amber-800">
            {t('studentEntries.bookingNotPossible')}
          </p>
          <ul className="mt-1 list-inside list-disc space-y-0.5 text-left text-sm text-amber-700">
            {eligibility.reasons.map((reason, index) => (
              <li key={index}>{reason}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EligibilityIndicator;
