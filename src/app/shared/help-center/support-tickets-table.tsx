'use client';

import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { Badge, Loader, ActionIcon, Tooltip } from 'rizzui';
import { PiEye, PiTrash } from 'react-icons/pi';
import {
  useIssueReports,
  useDeleteIssueReport,
  type IssueReport,
  type IssueReportStatus,
  type IssueCategory,
  type IssuePriority,
} from '@/hooks/use-issue-reports';
import { useLocale } from 'next-intl';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import cn from '@/utils/class-names';
import TicketDetailModal from './ticket-detail-modal';
import DeleteTicketModal from './delete-ticket-modal';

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

interface SupportTicketsTableProps {
  className?: string;
}

export default function SupportTicketsTable({
  className,
}: SupportTicketsTableProps) {
  const t = useTranslations('helpCenter');
  const locale = useLocale();
  const dateLocale = locale === 'de' ? de : enUS;
  const { openModal, closeModal } = useStackedModal();
  const { showSuccess } = useFeedbackModal();
  const deleteIssueReport = useDeleteIssueReport();

  const { data, isLoading, isError } = useIssueReports(1, 50);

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

  const handleViewTicket = (ticket: IssueReport) => {
    openModal(<TicketDetailModal ticket={ticket} onClose={closeModal} />, {
      size: '2xl',
    });
  };

  const handleDeleteTicket = async (ticketId: string) => {
    await deleteIssueReport.mutateAsync(ticketId);
    closeModal();
    showSuccess(t('support.deleteSuccess.message'), {
      title: t('support.deleteSuccess.title'),
    });
  };

  const handleOpenDeleteModal = (ticket: IssueReport) => {
    openModal(
      <DeleteTicketModal
        ticketId={ticket.id}
        ticketTitle={ticket.title}
        onClose={closeModal}
        onDelete={handleDeleteTicket}
      />,
      { size: 'sm' }
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center text-red-600">
        {t('support.error.title')}
      </div>
    );
  }

  const tickets = data?.data || [];

  if (tickets.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center">
        <p className="text-gray-500">{t('support.noTickets')}</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border border-gray-200',
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                {t('support.table.ticketId')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                {t('support.table.subject')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                {t('support.table.category')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                {t('support.table.priority')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                {t('support.table.status')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                {t('support.table.createdAt')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                {t('support.table.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-gray-0">
            {tickets.map((ticket: IssueReport) => (
              <tr key={ticket.id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="font-mono text-sm text-gray-900">
                    {ticket.jira_ticket_key || ticket.id.slice(0, 8)}
                  </span>
                </td>
                <td className="max-w-xs truncate px-4 py-3">
                  <span className="text-sm text-gray-900">{ticket.title}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="text-sm text-gray-600">
                    {getCategoryLabel(ticket.category)}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <Badge
                    variant="flat"
                    color={getPriorityColor(ticket.priority)}
                    className="capitalize"
                  >
                    {getPriorityLabel(ticket.priority)}
                  </Badge>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <Badge variant="flat" color={getStatusColor(ticket.status)}>
                    {getStatusLabel(ticket.status)}
                  </Badge>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="text-sm text-gray-500">
                    {format(new Date(ticket.created_at), 'PPp', {
                      locale: dateLocale,
                    })}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Tooltip
                      content={() => t('support.actions.view')}
                      placement="top"
                    >
                      <ActionIcon
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewTicket(ticket)}
                      >
                        <PiEye className="h-4 w-4" />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip
                      content={() => t('support.actions.delete')}
                      placement="top"
                    >
                      <ActionIcon
                        size="sm"
                        variant="outline"
                        color="danger"
                        onClick={() => handleOpenDeleteModal(ticket)}
                      >
                        <PiTrash className="h-4 w-4" />
                      </ActionIcon>
                    </Tooltip>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
