'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { Badge, Button, Loader } from 'rizzui';
import { useLocale } from 'next-intl';
import { PiImage, PiX, PiWarning } from 'react-icons/pi';
import {
  type IssueReport,
  type IssueReportStatus,
  type IssueCategory,
  type IssuePriority,
} from '@/hooks/use-issue-reports';

// Status badge color mapping
function getStatusColor(
  status: IssueReportStatus
): 'success' | 'warning' | 'danger' | 'info' | 'secondary' {
  switch (status) {
    case 'OPEN':
      return 'info';
    case 'IN_PROGRESS':
      return 'warning';
    case 'WAITING_FOR_CUSTOMER':
      return 'secondary';
    case 'RESOLVED':
      return 'success';
    case 'CLOSED':
      return 'secondary';
    default:
      return 'info';
  }
}

// Priority badge color mapping
function getPriorityColor(
  priority: IssuePriority
): 'success' | 'warning' | 'danger' {
  switch (priority) {
    case 'LOW':
      return 'success';
    case 'MEDIUM':
      return 'warning';
    case 'HIGH':
      return 'danger';
    default:
      return 'warning';
  }
}

interface TicketDetailModalProps {
  ticket: IssueReport;
  onClose: () => void;
}

export default function TicketDetailModal({
  ticket,
  onClose,
}: TicketDetailModalProps) {
  const t = useTranslations('helpCenter');
  const locale = useLocale();
  const dateLocale = locale === 'de' ? de : enUS;
  const [isImagePreviewOpen, setIsImagePreviewOpen] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  // Get translated status
  const getStatusLabel = (status: IssueReportStatus) => {
    return t(`support.statuses.${status}`);
  };

  // Get translated category
  const getCategoryLabel = (category: IssueCategory) => {
    const categoryMap: Record<IssueCategory, string> = {
      BUG: t('support.categories.bug'),
      FEATURE_REQUEST: t('support.categories.feature'),
      UI_UX: t('support.categories.question'),
      PERFORMANCE: t('support.categories.other'),
    };
    return categoryMap[category] || category;
  };

  // Get translated priority
  const getPriorityLabel = (priority: IssuePriority) => {
    return t(`support.priorities.${priority.toLowerCase()}`);
  };

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        {t('support.ticketDetails.title')}
      </h2>

      <div className="space-y-4">
        {/* Ticket ID and Status */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-500">
              {t('support.table.ticketId')}
            </span>
            <p className="font-mono text-sm font-medium text-gray-900">
              {ticket.jira_ticket_key || ticket.id.slice(0, 8)}
            </p>
          </div>
          <Badge variant="flat" color={getStatusColor(ticket.status)}>
            {getStatusLabel(ticket.status)}
          </Badge>
        </div>

        {/* Subject */}
        <div>
          <span className="text-sm text-gray-500">
            {t('support.form.subject')}
          </span>
          <p className="text-sm font-medium text-gray-900">{ticket.title}</p>
        </div>

        {/* Category and Priority */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-gray-500">
              {t('support.form.category')}
            </span>
            <p className="text-sm text-gray-900">
              {getCategoryLabel(ticket.category)}
            </p>
          </div>
          <div>
            <span className="text-sm text-gray-500">
              {t('support.form.priority')}
            </span>
            <div className="mt-1">
              <Badge
                variant="flat"
                color={getPriorityColor(ticket.priority)}
                className="capitalize"
              >
                {getPriorityLabel(ticket.priority)}
              </Badge>
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <span className="text-sm text-gray-500">
            {t('support.form.description')}
          </span>
          <p className="mt-1 whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-sm text-gray-900">
            {ticket.description}
          </p>
        </div>

        {/* Created Date */}
        <div>
          <span className="text-sm text-gray-500">
            {t('support.table.createdAt')}
          </span>
          <p className="text-sm text-gray-900">
            {format(new Date(ticket.created_at), 'PPpp', {
              locale: dateLocale,
            })}
          </p>
        </div>

        {/* Screenshot if available */}
        {ticket.screenshot && (
          <div>
            <span className="text-sm text-gray-500">
              {t('support.ticketDetails.attachment')}
            </span>
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setIsImagePreviewOpen(true)}
                className="group flex w-full items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-left transition-colors hover:border-primary hover:bg-gray-100"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gray-200 group-hover:bg-primary/10">
                  <PiImage className="h-6 w-6 text-gray-500 group-hover:text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {t('support.ticketDetails.screenshot')}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t('support.ticketDetails.viewScreenshot')}
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mt-6 flex justify-end border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={onClose}>
          {t('support.ticketDetails.close')}
        </Button>
      </div>

      {/* Image Preview Lightbox */}
      {isImagePreviewOpen && ticket.screenshot && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-gray-1000/90"
          onClick={() => {
            setIsImagePreviewOpen(false);
            setImageLoading(true);
            setImageError(false);
          }}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={() => {
              setIsImagePreviewOpen(false);
              setImageLoading(true);
              setImageError(false);
            }}
            className="absolute right-4 top-4 z-10 rounded-full bg-gray-0/10 p-2 text-gray-0 transition-colors hover:bg-gray-0/20"
          >
            <PiX className="h-6 w-6" />
          </button>

          {/* Loading spinner */}
          {imageLoading && !imageError && (
            <div className="absolute">
              <Loader size="xl" className="text-gray-0" />
            </div>
          )}

          {/* Error state */}
          {imageError && (
            <div className="flex flex-col items-center gap-3 text-gray-0">
              <PiWarning className="h-12 w-12" />
              <p>Failed to load image</p>
            </div>
          )}

          {/* Image */}
          <img
            src={ticket.screenshot.url}
            alt={t('support.ticketDetails.screenshot')}
            className={`max-h-[90vh] max-w-[90vw] rounded-lg object-contain transition-opacity ${
              imageLoading ? 'opacity-0' : 'opacity-100'
            }`}
            onClick={(e) => e.stopPropagation()}
            onLoad={() => setImageLoading(false)}
            onError={() => {
              setImageLoading(false);
              setImageError(true);
            }}
          />
        </div>
      )}
    </div>
  );
}
