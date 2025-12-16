'use client';

import {
  PiCheckCircle,
  PiWarning,
  PiInfo,
  PiLightning,
  PiXCircle,
  PiClock,
  PiShieldCheck,
  PiUser,
  PiFileText,
} from 'react-icons/pi';
import {
  useCommonTranslation,
  useFormsTranslation,
} from '@/hooks/use-translation';
import { getLocalizedTrainingType } from '@/utils/translation-helpers';
import type { ValidateForClassData } from '@/data/api/fs-manager/student-class-api';
import { Badge } from '@/components/ui/badge';

interface ClassValidationResult {
  classId: string;
  className: string;
  validation: ValidateForClassData;
}

interface ClassValidationResultsCardProps {
  results: ClassValidationResult[];
}

export default function ClassValidationResultsCard({
  results,
}: ClassValidationResultsCardProps) {
  const { t } = useFormsTranslation();
  const { t: tCommon } = useCommonTranslation();

  // Aggregate results across all classes
  const allValid = results.every((r) => r.validation.isValid);
  const hasErrors = results.some((r) => r.validation.errors.length > 0);
  const hasWarnings = results.some((r) => r.validation.warnings.length > 0);
  const hasPrerequisiteIssues = results.some(
    (r) =>
      r.validation.prerequisiteValidation.missingPrerequisites.length > 0 ||
      r.validation.prerequisiteValidation.pendingPrerequisites.length > 0 ||
      r.validation.prerequisiteValidation.rejectedPrerequisites.length > 0
  );
  const hasComplianceIssues = results.some(
    (r) => !r.validation.complianceValidation.isValid
  );

  // If all classes are valid with no issues, show simple success
  if (
    allValid &&
    !hasErrors &&
    !hasWarnings &&
    !hasPrerequisiteIssues &&
    !hasComplianceIssues
  ) {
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
      {results.map((result) => (
        <div key={result.classId} className="space-y-2">
          {/* Class Header - only show if multiple classes */}
          {results.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-700">
                {result.className}
              </span>
              {result.validation.isValid ? (
                <Badge variant="flat" color="success" size="sm">
                  <PiCheckCircle className="mr-1 h-3 w-3" />
                  Eligible
                </Badge>
              ) : (
                <Badge variant="flat" color="danger" size="sm">
                  <PiXCircle className="mr-1 h-3 w-3" />
                  Ineligible
                </Badge>
              )}
            </div>
          )}

          {/* Errors */}
          {result.validation.errors.length > 0 && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <PiWarning className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-red-900">
                    {t('studentRegistration.eligibility.notEligible')}
                  </h4>
                  <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-red-700">
                    {result.validation.errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Age Validation Issues */}
          {!result.validation.ageValidation.isValid && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <PiUser className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-red-900">Age Requirement</h4>
                  <p className="mt-1 text-sm text-red-700">
                    {result.validation.ageValidation.message}
                  </p>
                  <div className="mt-2 text-xs text-red-600">
                    Current age: {result.validation.ageValidation.studentAge} |{' '}
                    Minimum age: {result.validation.ageValidation.minAgeToStart}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Prerequisite Issues */}
          {(result.validation.prerequisiteValidation.missingPrerequisites
            .length > 0 ||
            result.validation.prerequisiteValidation.pendingPrerequisites
              .length > 0 ||
            result.validation.prerequisiteValidation.rejectedPrerequisites
              .length > 0) && (
            <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
              <div className="flex items-start gap-3">
                <PiShieldCheck className="mt-0.5 h-5 w-5 flex-shrink-0 text-orange-600" />
                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-orange-900">Prerequisites</h4>

                  {result.validation.prerequisiteValidation.missingPrerequisites
                    .length > 0 && (
                    <div className="mt-2">
                      <span className="text-sm font-medium text-red-700">
                        Missing:
                      </span>
                      <ul className="mt-1 list-inside list-disc text-sm text-red-600">
                        {result.validation.prerequisiteValidation.missingPrerequisites.map(
                          (p) => (
                            <li key={p.classId}>{p.className}</li>
                          )
                        )}
                      </ul>
                    </div>
                  )}

                  {result.validation.prerequisiteValidation.pendingPrerequisites
                    .length > 0 && (
                    <div className="mt-2">
                      <span className="text-sm font-medium text-yellow-700">
                        Pending verification:
                      </span>
                      <ul className="mt-1 list-inside list-disc text-sm text-yellow-600">
                        {result.validation.prerequisiteValidation.pendingPrerequisites.map(
                          (p) => (
                            <li
                              key={p.classId}
                              className="flex items-center gap-1"
                            >
                              <PiClock className="inline h-3 w-3" />{' '}
                              {p.className}
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )}

                  {result.validation.prerequisiteValidation
                    .rejectedPrerequisites.length > 0 && (
                    <div className="mt-2">
                      <span className="text-sm font-medium text-red-700">
                        Rejected:
                      </span>
                      <ul className="mt-1 list-inside list-disc text-sm text-red-600">
                        {result.validation.prerequisiteValidation.rejectedPrerequisites.map(
                          (p) => (
                            <li key={p.classId}>{p.className}</li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Compliance Issues */}
          {!result.validation.complianceValidation.isValid && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
              <div className="flex items-start gap-3">
                <PiFileText className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600" />
                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-yellow-900">
                    Compliance Documents
                  </h4>
                  <p className="mt-1 text-sm text-yellow-700">
                    {result.validation.complianceValidation.message}
                  </p>

                  {result.validation.complianceValidation.missingDocuments
                    .length > 0 && (
                    <div className="mt-2">
                      <span className="text-xs font-medium text-yellow-700">
                        Missing documents:
                      </span>
                      <span className="ml-1 text-xs text-yellow-600">
                        {result.validation.complianceValidation.missingDocuments.join(
                          ', '
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Warnings */}
          {result.validation.warnings.length > 0 &&
            result.validation.isValid && (
              <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                <div className="flex items-start gap-3">
                  <PiInfo className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600" />
                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-yellow-900">
                      {t('studentRegistration.eligibility.warnings')}
                    </h4>
                    <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-yellow-700">
                      {result.validation.warnings.map((warning, index) => (
                        <li key={index}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

          {/* Credit Reductions */}
          {result.validation.creditCalculations.length > 0 && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <PiLightning className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />
                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-blue-900">
                    {t('studentRegistration.eligibility.creditReductions')}
                  </h4>
                  <div className="mt-2 space-y-1">
                    {result.validation.creditCalculations.map((credit, idx) => (
                      <div key={idx} className="text-sm text-blue-700">
                        <span className="font-medium">
                          {getLocalizedTrainingType(
                            credit.trainingType,
                            tCommon
                          )}
                          :
                        </span>{' '}
                        {credit.originalHours}h → {credit.finalHours}h{' '}
                        <span className="text-blue-500">
                          (-{credit.creditApplied}h
                          {credit.creditRule?.sourceClassName &&
                            ` from ${credit.creditRule.sourceClassName}`}
                          )
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
