'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Text, Title } from '@/components/ui/text';
import { Notification, isDeletionRequestMetadata } from '@/types/notifications';
import { PiX, PiWarning, PiTrash } from 'react-icons/pi';
import cn from '@/utils/class-names';
import { formatDateWithLocale } from '@/utils/format-date-i18n';

type ActionType = 'approve' | 'reject';

interface ConfirmActionModalProps {
  notification: Notification;
  actionType: ActionType;
  onConfirm: (rejectionReason?: string) => void;
  onCancel: () => void;
  t: (key: string, values?: Record<string, any>) => string;
  locale: 'de' | 'en';
}

export default function ConfirmActionModal({
  notification,
  actionType,
  onConfirm,
  onCancel,
  t,
  locale,
}: ConfirmActionModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const metadata = notification.metadata;
  const isDeletionRequest = isDeletionRequestMetadata(metadata);

  if (!isDeletionRequest) {
    return null;
  }

  const isApprove = actionType === 'approve';
  const Icon = isApprove ? PiTrash : PiX;
  const iconBgColor = isApprove ? 'bg-red-100' : 'bg-amber-100';
  const iconColor = isApprove ? 'text-red-600' : 'text-amber-600';

  const handleConfirm = () => {
    setIsLoading(true);
    onConfirm(actionType === 'reject' ? rejectionReason || undefined : undefined);
  };

  return (
    <div>
      {/* Icon */}
      <div className="mb-4 flex justify-center">
        <div
          className={cn(
            'flex h-14 w-14 items-center justify-center rounded-full',
            iconBgColor
          )}
        >
          <Icon className={cn('h-7 w-7', iconColor)} />
        </div>
      </div>

      {/* Title */}
      <Title as="h3" className="mb-2 text-center text-lg font-semibold">
        {isApprove
          ? t('confirmModal.approveTitle')
          : t('confirmModal.rejectTitle')}
      </Title>

      {/* Description */}
      <Text className="mb-4 text-center text-gray-600">
        {isApprove
          ? t('confirmModal.approveDescription')
          : t('confirmModal.rejectDescription')}
      </Text>

      {/* User Info Card */}
      <div className="mb-6 rounded-lg bg-gray-50 p-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-gray-500">{t('confirmModal.name')}:</span>
            <span className="ml-2 font-medium text-gray-900">
              {metadata.userName}
            </span>
          </div>
          <div>
            <span className="text-gray-500">{t('confirmModal.email')}:</span>
            <span className="ml-2 font-medium text-gray-900">
              {metadata.userEmail}
            </span>
          </div>
          <div>
            <span className="text-gray-500">{t('confirmModal.type')}:</span>
            <span className="ml-2 font-medium text-gray-900">
              {metadata.userType === 'student'
                ? t('userType.student')
                : t('userType.instructor')}
            </span>
          </div>
          <div>
            <span className="text-gray-500">
              {t('confirmModal.requestDate')}:
            </span>
            <span className="ml-2 font-medium text-gray-900">
              {formatDateWithLocale(metadata.requestDate, 'dd.MM.yyyy HH:mm', locale)}
            </span>
          </div>
        </div>
        {metadata.reason && (
          <div className="mt-3 border-t border-gray-200 pt-3">
            <span className="text-sm text-gray-500">
              {t('confirmModal.reason')}:
            </span>
            <p className="mt-1 text-sm text-gray-700">{metadata.reason}</p>
          </div>
        )}
      </div>

      {/* Warning for approval */}
      {isApprove && (
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3">
          <PiWarning className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" />
          <Text className="text-sm text-red-700">
            {t('confirmModal.approveWarning')}
          </Text>
        </div>
      )}

      {/* Rejection Reason */}
      {!isApprove && (
        <div className="mb-6">
          <label
            htmlFor="rejection-reason"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            {t('confirmModal.rejectionReasonLabel')}
          </label>
          <textarea
            id="rejection-reason"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder={t('confirmModal.rejectionReasonPlaceholder')}
            rows={3}
            maxLength={500}
            className="w-full rounded-lg border border-gray-300 p-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <span className="mt-1 block text-xs text-gray-400">
            {rejectionReason.length}/500
          </span>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel} disabled={isLoading}>
          {t('confirmModal.cancel')}
        </Button>
        <Button
          color={isApprove ? 'danger' : 'warning'}
          onClick={handleConfirm}
          isLoading={isLoading}
        >
          {isApprove
            ? t('confirmModal.confirmApprove')
            : t('confirmModal.confirmReject')}
        </Button>
      </div>
    </div>
  );
}
