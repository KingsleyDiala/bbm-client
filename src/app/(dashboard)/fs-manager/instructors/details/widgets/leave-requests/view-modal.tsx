'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { LeaveRequest } from '@/data/api/helper/fahrschule/leave-request';
import { formatDateWithLocale } from '@/utils/format-date-i18n';

interface ViewLeaveRequestModalProps {
  request: LeaveRequest;
  onClose: () => void;
  t: (key: string, values?: Record<string, any>) => string;
  locale: 'de' | 'en';
  /** Optional instructor name to display (admin view) */
  instructorName?: string;
  /** Called when Approve is clicked (admin view, PENDING only) */
  onApprove?: (request: LeaveRequest) => void;
  /** Called when Reject is clicked (admin view, PENDING only) */
  onReject?: (request: LeaveRequest) => void;
}

export default function ViewLeaveRequestModal({
  request,
  onClose,
  t,
  locale,
  instructorName,
  onApprove,
  onReject,
}: ViewLeaveRequestModalProps) {
  const isPending = request.status === 'PENDING';

  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold">{t('viewModal.title')}</h3>
      <div className="space-y-4">
        {/* Status badge */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-500">
            {t('columns.status')}:
          </span>
          <Badge
            variant="flat"
            color={
              request.status === 'APPROVED'
                ? 'success'
                : request.status === 'REJECTED'
                  ? 'danger'
                  : request.status === 'CANCELLED'
                    ? 'secondary'
                    : 'warning'
            }
          >
            {t(`status.${request.status}`)}
          </Badge>
        </div>

        {/* Request Info */}
        <div className="rounded-lg bg-gray-50 p-4">
          <h4 className="mb-3 font-medium text-gray-900">
            {t('viewModal.requestInfo')}
          </h4>
          <div className="space-y-3 text-sm">
            {instructorName && (
              <div>
                <span className="text-gray-500">
                  {t('columns.instructor')}:
                </span>
                <span className="ml-2 font-medium">{instructorName}</span>
              </div>
            )}
            <div>
              <span className="text-gray-500">
                {t('columns.leaveType')}:
              </span>
              <span className="ml-2 font-medium">
                {t(`leaveType.${request.leave_type}`)}
              </span>
            </div>
            <div>
              <span className="text-gray-500">
                {t('columns.dateRange')}:
              </span>
              <span className="ml-2 font-medium">
                {formatDateWithLocale(
                  request.start_date,
                  'dd.MM.yyyy',
                  locale
                )}
                {' – '}
                {formatDateWithLocale(
                  request.end_date,
                  'dd.MM.yyyy',
                  locale
                )}
              </span>
            </div>
            <div>
              <span className="text-gray-500">{t('columns.days')}:</span>
              <span className="ml-2 font-medium">{request.total_days}</span>
            </div>
            <div>
              <span className="text-gray-500">
                {t('columns.createdAt')}:
              </span>
              <span className="ml-2 font-medium">
                {formatDateWithLocale(
                  request.created_at,
                  'dd.MM.yyyy HH:mm',
                  locale
                )}
              </span>
            </div>
            {request.reviewer?.name && (
              <div>
                <span className="text-gray-500">
                  {t('viewModal.resolvedBy')}:
                </span>
                <span className="ml-2 font-medium">
                  {request.reviewer.name}
                </span>
              </div>
            )}
            {request.responded_at && (
              <div>
                <span className="text-gray-500">
                  {t('viewModal.respondedAt')}:
                </span>
                <span className="ml-2 font-medium">
                  {formatDateWithLocale(
                    request.responded_at,
                    'dd.MM.yyyy HH:mm',
                    locale
                  )}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Notes */}
        {request.notes && (
          <div className="rounded-lg bg-gray-50 p-4">
            <h4 className="mb-2 font-medium text-gray-900">
              {t('columns.notes')}
            </h4>
            <p className="text-sm text-gray-700">{request.notes}</p>
          </div>
        )}

        {/* Reviewer notes */}
        {request.reviewer_notes && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <h4 className="mb-2 font-medium text-amber-900">
              {request.status === 'REJECTED'
                ? t('viewModal.rejectionReason')
                : t('viewModal.reviewerNotes')}
            </h4>
            <p className="text-sm text-amber-800">
              {request.reviewer_notes}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            {t('viewModal.close')}
          </Button>
          {isPending && onApprove && (
            <Button
              color="success"
              onClick={() => onApprove(request)}
            >
              {t('actions.approve')}
            </Button>
          )}
          {isPending && onReject && (
            <Button color="danger" onClick={() => onReject(request)}>
              {t('actions.reject')}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
