'use client';

import { Button } from '@/components/ui/button';
import { Text, Title } from '@/components/ui/text';
import {
  Notification,
  isDeletionRequestMetadata,
} from '@/types/notifications';
import { PiX, PiWarning, PiTrash } from 'react-icons/pi';
import cn from '@/utils/class-names';

type ActionType = 'approve' | 'reject';

interface ConfirmActionModalProps {
  notification: Notification;
  actionType: ActionType;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading: boolean;
  t: (key: string, values?: Record<string, any>) => string;
}

export default function ConfirmActionModal({
  notification,
  actionType,
  onConfirm,
  onCancel,
  isLoading,
  t,
}: ConfirmActionModalProps) {
  const metadata = notification.metadata;
  const isDeletionRequest = isDeletionRequestMetadata(metadata);

  if (!isDeletionRequest) {
    return null;
  }

  const isApprove = actionType === 'approve';
  const Icon = isApprove ? PiTrash : PiX;
  const iconBgColor = isApprove ? 'bg-red-100' : 'bg-amber-100';
  const iconColor = isApprove ? 'text-red-600' : 'text-amber-600';

  return (
    <div className="p-6">
      {/* Icon */}
      <div className="flex justify-center mb-4">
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
      <Title as="h3" className="text-center text-lg font-semibold mb-2">
        {isApprove
          ? t('confirmModal.approveTitle')
          : t('confirmModal.rejectTitle')}
      </Title>

      {/* Description */}
      <Text className="text-center text-gray-600 mb-4">
        {isApprove
          ? t('confirmModal.approveDescription')
          : t('confirmModal.rejectDescription')}
      </Text>

      {/* User Info Card */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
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
            <span className="text-gray-500">{t('confirmModal.requestDate')}:</span>
            <span className="ml-2 font-medium text-gray-900">
              {metadata.requestDate}
            </span>
          </div>
        </div>
        {metadata.reason && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <span className="text-gray-500 text-sm">{t('confirmModal.reason')}:</span>
            <p className="mt-1 text-sm text-gray-700">{metadata.reason}</p>
          </div>
        )}
      </div>

      {/* Warning for approval */}
      {isApprove && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
          <PiWarning className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <Text className="text-sm text-red-700">
            {t('confirmModal.approveWarning')}
          </Text>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          {t('confirmModal.cancel')}
        </Button>
        <Button
          color={isApprove ? 'danger' : 'warning'}
          onClick={onConfirm}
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
