'use client';

import { PiCheckCircle, PiWarning, PiInfo, PiLightning } from 'react-icons/pi';
import {
  useCommonTranslation,
  useFormsTranslation,
} from '@/hooks/use-translation';
import { getLocalizedTrainingType } from '@/utils/translation-helpers';
import type { EligibilityResultsCardProps } from './types';

export default function EligibilityResultsCard({
  result,
}: EligibilityResultsCardProps) {
  const { t } = useFormsTranslation();
  const { t: tCommon } = useCommonTranslation();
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
                {t('studentRegistration.eligibility.warnings')}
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
              <h4 className="font-medium text-blue-900 dark:text-blue-600">
                {t('studentRegistration.eligibility.creditReductions')}
              </h4>
              <div className="mt-2 space-y-2">
                {result.classes
                  .filter((c) => c.creditReductions.length > 0)
                  .map((cls) => (
                    <div key={cls.class_id} className="text-sm text-blue-700">
                      <span className="font-medium">{cls.class_name}:</span>
                      <ul className="ml-4 mt-1 list-inside list-disc">
                        {cls.creditReductions.map((credit, idx) => (
                          <li key={idx}>
                            {getLocalizedTrainingType(
                              credit.trainingType,
                              tCommon
                            )}
                            : {credit.creditedHours}h ({credit.fromClass})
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
