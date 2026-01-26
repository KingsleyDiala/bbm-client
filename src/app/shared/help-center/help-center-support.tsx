'use client';

import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import { Button } from 'rizzui';
import { PiPlus } from 'react-icons/pi';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import ReportIssueModal from './report-issue-modal';
import SupportTicketsTable from './support-tickets-table';
import { useQueryClient } from '@tanstack/react-query';
import { issueReportQueryKeys } from '@/hooks/use-issue-reports';

export default function HelpCenterSupport() {
  const t = useTranslations('helpCenter');
  const { openModal, closeModal } = useStackedModal();
  const { showSuccess } = useFeedbackModal();
  const queryClient = useQueryClient();

  const pageHeader = {
    title: t('support.title'),
    breadcrumb: [
      { href: '/', name: 'Dashboard' },
      { href: routes.helpCenter.index, name: t('breadcrumbs.helpCenter') },
      { name: t('breadcrumbs.support') },
    ],
  };

  const handleOpenReportModal = () => {
    openModal(
      <ReportIssueModal
        onClose={closeModal}
        onSuccess={() => {
          // Invalidate queries to refresh the table
          queryClient.invalidateQueries({
            queryKey: issueReportQueryKeys.all,
          });
          closeModal();
          showSuccess(t('support.success.message'), {
            title: t('support.success.title'),
          });
        }}
      />,
      {
        size: '2xl',
        isDismissible: false,
      }
    );
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Button
          color="primary"
          onClick={handleOpenReportModal}
          className="mt-4 md:mt-0"
        >
          <PiPlus className="mr-2 h-4 w-4" />
          {t('support.reportIssue')}
        </Button>
      </PageHeader>

      <div className="mt-6">
        <div className="mb-6">
          <h2 className="mb-2 text-lg font-semibold text-gray-900">
            {t('support.myTickets')}
          </h2>
          <p className="text-sm text-gray-500">{t('support.subtitle')}</p>
        </div>

        <SupportTicketsTable />
      </div>
    </>
  );
}
