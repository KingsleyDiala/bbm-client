'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Title } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { Loader } from '@/components/ui/loader';
import { routes } from '@/config/routes';
import {
  PiWarningOctagonDuotone,
  PiArrowRightBold,
  PiXBold,
  PiUserDuotone,
  PiBuildingsDuotone,
} from 'react-icons/pi';
import {
  BlockedTransactionError,
  DiscrepancyStatus,
} from '@/types/reconciliation';
import { useUpdateDiscrepancy } from '@/hooks/api/use-reconciliation';

// ============================================================================
// TYPES
// ============================================================================

interface BlockedTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  error: BlockedTransactionError | null;
  onRetry?: () => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function BlockedTransactionModal({
  isOpen,
  onClose,
  error,
  onRetry,
}: BlockedTransactionModalProps) {
  const t = useTranslations('reconciliation');
  const tCommon = useTranslations('common');
  const [reviewNotes, setReviewNotes] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);

  const updateDiscrepancy = useUpdateDiscrepancy();

  if (!error) return null;

  const entityLabel =
    error.entityType === 'student'
      ? t('entityTypes.STUDENT')
      : t('entityTypes.BENEFACTOR');
  const EntityIcon =
    error.entityType === 'student' ? PiUserDuotone : PiBuildingsDuotone;

  const handleRequestReview = async () => {
    if (!error.discrepancyId) return;

    await updateDiscrepancy.mutateAsync({
      id: error.discrepancyId,
      data: {
        status: DiscrepancyStatus.UNDER_REVIEW,
        resolutionNotes: reviewNotes || t('blocked.requestReview'),
      },
    });

    setShowReviewForm(false);
    setReviewNotes('');
    onClose();
  };

  const handleClose = () => {
    setShowReviewForm(false);
    setReviewNotes('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="lg">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6 flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <PiWarningOctagonDuotone className="h-6 w-6 text-red-600" />
          </div>
          <div className="flex-1">
            <Title as="h4" className="font-semibold text-gray-900">
              {t('blocked.title')}
            </Title>
            <Text className="mt-1 text-gray-500">
              {t('blocked.description')}
            </Text>
          </div>
          <Button variant="text" onClick={handleClose} className="p-1">
            <PiXBold className="h-5 w-5" />
          </Button>
        </div>

        {/* Entity Info */}
        <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
              <EntityIcon className="h-5 w-5 text-gray-600" />
            </div>
            <div>
              <Text className="font-medium text-gray-900">{entityLabel}</Text>
              <Text className="text-sm text-gray-500">
                ID: {error.entityId}
              </Text>
            </div>
          </div>
        </div>

        {/* Discrepancy Details */}
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4">
          <Text className="mb-3 font-medium text-red-700">
            {t('blocked.detectedDiscrepancy')}
          </Text>
          <Text className="mb-4 text-gray-700">{error.message}</Text>

          <div className="grid grid-cols-3 gap-4 rounded-lg bg-gray-0 p-3">
            <div className="text-center">
              <Text className="text-xs text-gray-500">
                {t('detail.stored')}
              </Text>
              <Text className="text-lg font-semibold text-gray-900">
                {error.stored}€
              </Text>
            </div>
            <div className="text-center">
              <Text className="text-xs text-gray-500">
                {t('detail.calculated')}
              </Text>
              <Text className="text-lg font-semibold text-gray-900">
                {error.calculated}€
              </Text>
            </div>
            <div className="text-center">
              <Text className="text-xs text-gray-500">
                {t('detail.difference')}
              </Text>
              <Text className="text-lg font-semibold text-red-600">
                {error.difference}€
              </Text>
            </div>
          </div>
        </div>

        {/* Explanation */}
        <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <Text className="font-medium text-blue-700">
            {t('blocked.whatMeans')}
          </Text>
          <Text className="mt-1 text-sm text-gray-600">
            {t('blocked.explanation')}
          </Text>
        </div>

        {/* Review Form */}
        {showReviewForm ? (
          <div className="mb-6 space-y-4">
            <div>
              <Text className="mb-2 font-medium text-gray-700">
                {t('blocked.reviewNotes')}
              </Text>
              <Textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder={t('blocked.reviewNotesPlaceholder')}
                rows={3}
                className="w-full"
              />
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowReviewForm(false)}
                className="flex-1"
              >
                {tCommon('cancel')}
              </Button>
              <Button
                onClick={handleRequestReview}
                disabled={updateDiscrepancy.isPending}
                className="flex-1"
              >
                {updateDiscrepancy.isPending ? (
                  <>
                    <Loader size="sm" className="me-2" />
                    {t('blocked.sending')}
                  </>
                ) : (
                  t('blocked.sendRequest')
                )}
              </Button>
            </div>
          </div>
        ) : (
          /* Actions */
          <div className="space-y-3">
            {/* Primary: View in reconciliation dashboard */}
            <Link
              href={
                error.discrepancyId
                  ? `${routes.fsManager.finSuite.reconciliation.discrepancies}?id=${error.discrepancyId}`
                  : routes.fsManager.finSuite.reconciliation.index
              }
            >
              <Button className="w-full gap-2">
                {t('blocked.viewInDashboard')}
                <PiArrowRightBold className="h-4 w-4" />
              </Button>
            </Link>

            {/* Secondary: Request review */}
            {error.discrepancyId && (
              <Button
                variant="outline"
                onClick={() => setShowReviewForm(true)}
                className="w-full"
              >
                {t('blocked.requestReview')}
              </Button>
            )}

            {/* Tertiary: Retry (if applicable) */}
            {onRetry && (
              <Button
                variant="text"
                onClick={onRetry}
                className="w-full text-gray-600"
              >
                {t('blocked.retry')}
              </Button>
            )}
          </div>
        )}

        {/* Help text */}
        <div className="mt-4 border-t border-gray-200 pt-4">
          <Text className="text-center text-xs text-gray-400">
            {t('blocked.helpText')}
          </Text>
        </div>
      </div>
    </Modal>
  );
}
