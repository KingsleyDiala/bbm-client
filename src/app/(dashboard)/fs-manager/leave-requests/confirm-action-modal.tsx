'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Text, Title } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import type { LeaveRequest } from '@/data/api/helper/fahrschule/leave-request';
import { PiCheck, PiX, PiWarning } from 'react-icons/pi';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import cn from '@/utils/class-names';

type ActionType = 'approve' | 'reject';

interface ConfirmActionModalProps {
  request: LeaveRequest;
  actionType: ActionType;
  onConfirm: (notes?: string) => void;
  onCancel: () => void;
  t: (key: string, values?: Record<string, any>) => string;
}

export default function ConfirmActionModal({
  request,
  actionType,
  onConfirm,
  onCancel,
  t,
}: ConfirmActionModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [notes, setNotes] = useState('');

  const isApprove = actionType === 'approve';
  const Icon = isApprove ? PiCheck : PiX;
  const iconBgColor = isApprove ? 'bg-green-100' : 'bg-amber-100';
  const iconColor = isApprove ? 'text-green-600' : 'text-amber-600';

  const handleConfirm = () => {
    setIsLoading(true);
    onConfirm(notes.trim() || undefined);
  };

  const instructorName = request.instructor
    ? `${request.instructor.first_name} ${request.instructor.last_name}`
    : '-';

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

      {/* Request Info Card */}
      <div className="mb-6 rounded-lg bg-gray-50 p-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-gray-500">
              {t('confirmModal.instructor')}:
            </span>
            <span className="ml-2 font-medium text-gray-900">
              {instructorName}
            </span>
          </div>
          <div>
            <span className="text-gray-500">
              {t('confirmModal.leaveType')}:
            </span>
            <span className="ml-2">
              <Badge variant="flat" color="secondary" size="sm">
                {t(`leaveType.${request.leave_type}`)}
              </Badge>
            </span>
          </div>
          <div>
            <span className="text-gray-500">
              {t('confirmModal.dateRange')}:
            </span>
            <span className="ml-2 font-medium text-gray-900">
              {format(new Date(request.start_date), 'dd.MM.yyyy', {
                locale: de,
              })}{' '}
              –{' '}
              {format(new Date(request.end_date), 'dd.MM.yyyy', {
                locale: de,
              })}
            </span>
          </div>
          <div>
            <span className="text-gray-500">{t('confirmModal.days')}:</span>
            <span className="ml-2 font-medium text-gray-900">
              {request.total_days}
            </span>
          </div>
        </div>
        {request.notes && (
          <div className="mt-3 border-t border-gray-200 pt-3">
            <span className="text-sm text-gray-500">
              {t('confirmModal.notes')}:
            </span>
            <p className="mt-1 text-sm text-gray-700">{request.notes}</p>
          </div>
        )}
      </div>

      {/* Warning for approval */}
      {isApprove && (
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <PiWarning className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-500" />
          <Text className="text-sm text-amber-700">
            {t('confirmModal.approveWarning')}
          </Text>
        </div>
      )}

      {/* Notes input */}
      <div className="mb-6">
        <label
          htmlFor="action-notes"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          {isApprove
            ? t('confirmModal.reviewerNotes')
            : t('confirmModal.rejectionReasonLabel')}
        </label>
        <textarea
          id="action-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={
            isApprove
              ? t('confirmModal.reviewerNotesPlaceholder')
              : t('confirmModal.rejectionReasonPlaceholder')
          }
          rows={3}
          maxLength={500}
          className="w-full rounded-lg border border-gray-300 p-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <span className="mt-1 block text-xs text-gray-400">
          {notes.length}/500
        </span>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel} disabled={isLoading}>
          {t('confirmModal.cancel')}
        </Button>
        <Button
          color={isApprove ? 'success' : 'danger'}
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
