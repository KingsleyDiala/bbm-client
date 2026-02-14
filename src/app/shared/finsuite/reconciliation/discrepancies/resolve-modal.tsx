'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Title } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { AdvancedRadio } from '@/components/ui/advanced-radio';
import { Loader } from '@/components/ui/loader';
import cn from '@/utils/class-names';
import { useTranslations } from 'next-intl';
import {
  PiCheckCircleDuotone,
  PiEyeDuotone,
  PiWarningDuotone,
  PiXCircleDuotone,
} from 'react-icons/pi';
import {
  FinancialDiscrepancy,
  DiscrepancyStatus,
} from '@/types/reconciliation';

// ============================================================================
// TYPES
// ============================================================================

interface ResolveModalProps {
  onClose: () => void;
  discrepancy: FinancialDiscrepancy | null;
  onSubmit: (status: DiscrepancyStatus, notes: string) => Promise<void>;
}

// ============================================================================
// STATUS OPTIONS HELPER
// ============================================================================

function getStatusOptions(t: (key: string) => string) {
  return [
    {
      value: DiscrepancyStatus.UNDER_REVIEW,
      label: t('statusOptions.underReview.label'),
      description: t('statusOptions.underReview.description'),
      icon: <PiEyeDuotone className="h-5 w-5 text-blue-500" />,
      color: 'blue',
    },
    {
      value: DiscrepancyStatus.RESOLVED,
      label: t('statusOptions.resolved.label'),
      description: t('statusOptions.resolved.description'),
      icon: <PiCheckCircleDuotone className="h-5 w-5 text-green-500" />,
      color: 'green',
    },
    {
      value: DiscrepancyStatus.ACKNOWLEDGED,
      label: t('statusOptions.acknowledged.label'),
      description: t('statusOptions.acknowledged.description'),
      icon: <PiWarningDuotone className="h-5 w-5 text-orange-500" />,
      color: 'orange',
    },
    {
      value: DiscrepancyStatus.FALSE_POSITIVE,
      label: t('statusOptions.falsePositive.label'),
      description: t('statusOptions.falsePositive.description'),
      icon: <PiXCircleDuotone className="h-5 w-5 text-red-500" />,
      color: 'red',
    },
  ];
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function ResolveDiscrepancyModal({
  onClose,
  discrepancy,
  onSubmit,
}: ResolveModalProps) {
  const t = useTranslations('reconciliation');
  const tCommon = useTranslations('common');

  const [selectedStatus, setSelectedStatus] =
    useState<DiscrepancyStatus | null>(null);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const statusOptions = useMemo(() => getStatusOptions(t), [t]);

  const handleSubmit = async () => {
    if (!selectedStatus) return;
    setIsSubmitting(true);
    try {
      await onSubmit(selectedStatus, notes);
      setNotes('');
      setSelectedStatus(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setNotes('');
    setSelectedStatus(null);
    onClose();
  };

  if (!discrepancy) return null;

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Header */}
      <div className="mb-2">
        <Title as="h4" className="font-semibold">
          {t('resolve.title')}
        </Title>
        <Text className="mt-1 text-gray-500">{t('resolve.description')}</Text>
      </div>

      {/* Discrepancy Summary */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center justify-between">
          <div>
            <Text className="font-medium text-gray-900">
              {discrepancy.description.substring(0, 60)}...
            </Text>
            <Text className="text-sm text-gray-500">
              {t('discrepancies.difference')}: {discrepancy.difference}€
            </Text>
          </div>
        </div>
      </div>

      {/* Status Selection */}
      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('resolve.newStatus')}
        </Text>
        <div className="grid grid-rows-2 gap-3 sm:grid-cols-2">
          {statusOptions.map((option) => (
            <AdvancedRadio
              key={option.value}
              name="discrepancy-status"
              value={option.value}
              checked={selectedStatus === option.value}
              onChange={() => setSelectedStatus(option.value)}
              className={cn(
                'flex h-full cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all hover:border-primary',
                selectedStatus === option.value
                  ? 'border-primary ring-1 ring-primary'
                  : 'border-gray-200'
              )}
            >
              <span className="mt-0.5 shrink-0">{option.icon}</span>
              <div className="flex-1">
                <Text className="font-medium text-gray-900">
                  {option.label}
                </Text>
                <Text className="text-sm text-gray-500">
                  {option.description}
                </Text>
              </div>
            </AdvancedRadio>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div>
        <Text className="mb-2 font-medium text-gray-700">
          {t('resolve.notes')}{' '}
          {selectedStatus === DiscrepancyStatus.RESOLVED && (
            <span className="text-red-500">*</span>
          )}
        </Text>
        <Textarea
          color="primary"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('resolve.notesPlaceholder')}
          rows={4}
          className="w-full"
        />
        {selectedStatus === DiscrepancyStatus.RESOLVED && !notes && (
          <Text className="mt-1 text-sm text-red-500">
            {t('resolve.notesRequired')}
          </Text>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
          {tCommon('cancel')}
        </Button>
        <Button
          color="primary"
          onClick={handleSubmit}
          disabled={
            isSubmitting ||
            !selectedStatus ||
            (selectedStatus === DiscrepancyStatus.RESOLVED && !notes)
          }
        >
          {isSubmitting ? (
            <>
              <Loader size="sm" className="me-2" />
              {t('resolve.saving')}
            </>
          ) : (
            t('resolve.updateStatus')
          )}
        </Button>
      </div>
    </div>
  );
}
