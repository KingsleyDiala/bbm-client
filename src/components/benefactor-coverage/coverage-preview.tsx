'use client';

import React from 'react';
import { PiUsers, PiStudent, PiInfo } from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import { useCalculateCoverage } from '@/hooks/api/use-benefactor-coverage';
import { CoverageCategory } from '@/data/api/helper/fahrschule/credit-transaction-data';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import cn from '@/utils/class-names';
import { Tooltip } from '@heroui/react';

interface Props {
  studentId: string | undefined;
  category: CoverageCategory;
  amount: number;
  className?: string;
  compact?: boolean;
}

/**
 * CoveragePreview component shows how a booking cost will be split
 * between the student and their benefactors.
 *
 * Used in booking confirmation modals to give transparency before booking.
 */
const CoveragePreview = ({
  studentId,
  category,
  amount,
  className,
  compact = false,
}: Props): JSX.Element | null => {
  const t = useTranslations('creditTransactions');

  const {
    data: splits,
    isLoading,
    isError,
  } = useCalculateCoverage(
    { studentId, category, amount },
    { enabled: !!studentId && !!category && amount > 0 }
  );

  // Don't render if no student or amount
  if (!studentId || amount <= 0) {
    return null;
  }

  // Loading state
  if (isLoading) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-gray-50 p-3',
          className
        )}
      >
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-primary" />
          <span className="text-sm text-gray-500">
            {t('benefactorCoverage.coveragePreview.title')}...
          </span>
        </div>
      </div>
    );
  }

  // Error or no data
  if (isError || !splits || splits.length === 0) {
    return null;
  }

  // Check if there are any benefactors covering costs
  const hasBenefactorCoverage = splits.some(
    (split) => split.benefactorId !== null
  );

  // If no benefactor coverage, student pays 100% - optionally show or hide
  if (!hasBenefactorCoverage) {
    return null; // Don't show preview if student pays everything
  }

  // Calculate totals
  const studentSplit = splits.find((s) => s.benefactorId === null);
  const benefactorSplits = splits.filter((s) => s.benefactorId !== null);
  const studentAmount = studentSplit?.amount ?? 0;
  const benefactorTotal = benefactorSplits.reduce(
    (sum, s) => sum + s.amount,
    0
  );

  if (compact) {
    // Compact version for inline display
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <Tooltip
          content={
            <div className="space-y-1 p-1">
              <p className="font-medium">
                {t('benefactorCoverage.coveragePreview.title')}
              </p>
              {benefactorSplits.map((split, idx) => (
                <p key={idx} className="text-xs">
                  {split.benefactorName}: {convertToDecimalPlaces(split.amount)}{' '}
                  €
                </p>
              ))}
              {studentAmount > 0 && (
                <p className="text-xs">
                  {t('benefactorCoverage.coveragePreview.studentPortion')}:{' '}
                  {convertToDecimalPlaces(studentAmount)} €
                </p>
              )}
            </div>
          }
        >
          <div className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
            <PiUsers className="h-3 w-3" />
            <span>
              {studentAmount === 0
                ? t('benefactorCoverage.fullCoverage')
                : `${Math.round((benefactorTotal / amount) * 100)}% ${t(
                    'benefactorCoverage.partialCoverage'
                  )}`}
            </span>
          </div>
        </Tooltip>
      </div>
    );
  }

  // Full version for modal display
  return (
    <div
      className={cn(
        'rounded-lg border border-blue-200 bg-blue-50 p-4',
        className
      )}
    >
      {/* Header */}
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
          <PiUsers className="h-4 w-4 text-blue-600" />
        </div>
        <div>
          <h4 className="text-sm font-medium text-blue-800">
            {t('benefactorCoverage.coveragePreview.title')}
          </h4>
          <p className="text-xs text-blue-600">
            {t('benefactorCoverage.coveragePreview.description')}
          </p>
        </div>
      </div>

      {/* Split Details */}
      <div className="space-y-2">
        {/* Benefactor portions */}
        {benefactorSplits.map((split, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between rounded-md bg-white p-2"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100">
                <PiUsers className="h-3 w-3 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-800">
                  {split.benefactorName}
                </p>
                <p className="text-xs text-gray-500">{split.reason}</p>
              </div>
            </div>
            <p className="text-sm font-semibold text-green-600">
              -{convertToDecimalPlaces(split.amount)} €
            </p>
          </div>
        ))}

        {/* Student portion */}
        {studentAmount > 0 && (
          <div className="flex items-center justify-between rounded-md bg-white p-2">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100">
                <PiStudent className="h-3 w-3 text-gray-600" />
              </div>
              <p className="text-sm font-medium text-gray-800">
                {t('benefactorCoverage.coveragePreview.studentPortion')}
              </p>
            </div>
            <p className="text-sm font-semibold text-gray-800">
              {convertToDecimalPlaces(studentAmount)} €
            </p>
          </div>
        )}

        {/* Full coverage message */}
        {studentAmount === 0 && (
          <div className="flex items-center gap-2 rounded-md bg-green-100 p-2">
            <PiInfo className="h-4 w-4 text-green-600" />
            <p className="text-sm font-medium text-green-700">
              {t('benefactorCoverage.fullCoverage')} -{' '}
              {t('benefactorCoverage.studentPays')}: 0 €
            </p>
          </div>
        )}
      </div>

      {/* Total */}
      <div className="mt-3 flex items-center justify-between border-t border-blue-200 pt-3">
        <span className="text-sm font-medium text-blue-800">
          {t('benefactorCoverage.coveragePreview.amount')}
        </span>
        <span className="text-sm font-bold text-blue-800">
          {convertToDecimalPlaces(amount)} €
        </span>
      </div>
    </div>
  );
};

export default CoveragePreview;
