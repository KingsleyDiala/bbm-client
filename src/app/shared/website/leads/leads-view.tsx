'use client';

import { useCallback, useMemo, useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Badge, Textarea } from 'rizzui';
import { PiCheckCircleBold, PiXCircleBold } from 'react-icons/pi';
import EyeIcon from '@/components/icons/eye';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { websiteApi, TRegistrationLead } from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { useTranslations } from 'next-intl';
import SelectDropdown from '@/components/ui/select-dropdown';

const QUERY_KEY = ['website-leads'];

function RejectReasonModal({
  onClose,
  onConfirm,
  t,
}: {
  onClose: () => void;
  onConfirm: (reason: string) => void;
  t: (key: string) => string;
}) {
  const reasonRef = useRef('');

  return (
    <div className="px-5 pb-6 pt-5">
      <h3 className="mb-4 text-lg font-semibold">{t('leads.reject.title')}</h3>
      <Textarea
        label={t('leads.reject.reasonLabel')}
        placeholder={t('leads.reject.reasonPlaceholder')}
        rows={3}
        onChange={(e) => { reasonRef.current = e.target.value; }}
        className="mb-4"
      />
      <div className="flex justify-end gap-3">
        <Button size="sm" variant="outline" onClick={onClose}>
          {t('leads.reject.cancel')}
        </Button>
        <Button
          size="sm"
          color="danger"
          onClick={() => {
            const reason = reasonRef.current.trim();
            if (reason) {
              onConfirm(reason);
            }
          }}
        >
          {t('leads.reject.confirm')}
        </Button>
      </div>
    </div>
  );
}

const STATUS_COLORS: Record<string, 'info' | 'success' | 'warning' | 'danger' | 'secondary'> = {
  NEW: 'info',
  UNDER_REVIEW: 'warning',
  APPROVED: 'success',
  PAYMENT_SENT: 'warning',
  PAYMENT_COMPLETED: 'success',
  ACCOUNT_CREATED: 'success',
  REJECTED: 'danger',
};

const STATUS_TRANSLATION_KEYS: Record<string, string> = {
  NEW: 'leads.status.new',
  UNDER_REVIEW: 'leads.status.underReview',
  APPROVED: 'leads.status.approved',
  PAYMENT_SENT: 'leads.status.paymentSent',
  PAYMENT_COMPLETED: 'leads.status.paymentCompleted',
  ACCOUNT_CREATED: 'leads.status.accountCreated',
  REJECTED: 'leads.status.rejected',
};

export default function RegistrationLeadsView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  const pageHeader = {
    title: t('leads.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('leads.breadcrumb') },
    ],
  };

  const getStatusLabel = useCallback((status: string) => {
    const key = STATUS_TRANSLATION_KEYS[status];
    return key ? t(key) : status;
  }, [t]);

  const { data, isLoading } = useQuery({
    queryKey: [...QUERY_KEY, statusFilter, page],
    queryFn: async () => {
      const params: Record<string, string | number> = { page, pageSize: 20 };
      if (statusFilter) params.status = statusFilter;
      const response = await websiteApi.getLeads(params);
      return response.data.data;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, status, rejection_reason }: { id: string; status: 'APPROVED' | 'REJECTED'; rejection_reason?: string }) =>
      websiteApi.reviewLead(id, { status, rejection_reason }),
    onSuccess: (response) => {
      toast.success(response.data.message || t('leads.toast.statusUpdated'));
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.error'));
    },
  });

  const handleViewDetail = useCallback((lead: TRegistrationLead) => {
    openModal(
      <div className="px-5 pb-8 pt-5">
        <h3 className="mb-4 text-lg font-semibold">
          {lead.first_name} {lead.last_name}
        </h3>
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <span className="text-gray-500">{t('leads.detail.email')}</span>
            <span>{lead.email}</span>
            <span className="text-gray-500">{t('leads.detail.phone')}</span>
            <span>{lead.phone}</span>
            <span className="text-gray-500">{t('leads.detail.status')}</span>
            <Badge variant="flat" color={STATUS_COLORS[lead.status]}>{getStatusLabel(lead.status)}</Badge>
            {lead.address && (
              <>
                <span className="text-gray-500">{t('leads.detail.address')}</span>
                <span>{lead.address}, {lead.postcode} {lead.city}</span>
              </>
            )}
            {lead.message && (
              <>
                <span className="text-gray-500">{t('leads.detail.message')}</span>
                <span>{lead.message}</span>
              </>
            )}
            {lead.rejection_reason && (
              <>
                <span className="text-gray-500">{t('leads.detail.rejectionReason')}</span>
                <span className="text-red-600">{lead.rejection_reason}</span>
              </>
            )}
          </div>

          {lead.status === 'NEW' && (
            <div className="mt-4 flex gap-3 border-t pt-4">
              <Button
                size="sm"
                color="primary"
                onClick={() => {
                  reviewMutation.mutate({ id: lead.id, status: 'APPROVED' });
                  closeModal();
                }}
              >
                <PiCheckCircleBold className="me-1 h-4 w-4" />
                {t('leads.actions.approve')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                color="danger"
                onClick={() => {
                  closeModal();
                  openModal(
                    <RejectReasonModal
                      t={t}
                      onClose={closeModal}
                      onConfirm={(reason) => {
                        reviewMutation.mutate({ id: lead.id, status: 'REJECTED', rejection_reason: reason });
                        closeModal();
                      }}
                    />,
                    { size: 'sm' }
                  );
                }}
              >
                <PiXCircleBold className="me-1 h-4 w-4" />
                {t('leads.actions.reject')}
              </Button>
            </div>
          )}
        </div>
      </div>,
      { size: 'md' }
    );
  }, [openModal, closeModal, reviewMutation, t, getStatusLabel]);

  const columns = useMemo(() => [
    {
      title: t('leads.columns.name'),
      dataIndex: 'first_name',
      key: 'name',
      width: 180,
      render: (_: string, row: TRegistrationLead) => `${row.first_name} ${row.last_name}`,
    },
    {
      title: t('leads.columns.email'),
      dataIndex: 'email',
      key: 'email',
      width: 220,
    },
    {
      title: t('leads.columns.phone'),
      dataIndex: 'phone',
      key: 'phone',
      width: 150,
    },
    {
      title: t('leads.columns.status'),
      dataIndex: 'status',
      key: 'status',
      width: 160,
      render: (status: string) => (
        <Badge variant="flat" color={STATUS_COLORS[status] || 'secondary'}>
          {getStatusLabel(status)}
        </Badge>
      ),
    },
    {
      title: t('leads.columns.createdAt'),
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (date: string) => format(new Date(date), 'dd.MM.yyyy HH:mm', { locale: de }),
    },
    {
      title: <></>,
      dataIndex: 'id',
      key: 'actions',
      width: 80,
      render: (_: string, row: TRegistrationLead) => (
        <div className="flex items-center justify-end gap-3 pe-4">
          <Tooltip size="sm" content={() => t('common.actions.edit')} placement="top" color="invert">
            <ActionIcon tag="span" size="sm" variant="outline" className="hover:text-gray-700" onClick={() => handleViewDetail(row)}>
              <EyeIcon className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        </div>
      ),
    },
  ], [handleViewDetail, t, getStatusLabel]);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <SelectDropdown
          name="status-filter"
          options={[
            { name: t('leads.filter.allStatuses'), value: '' },
            ...Object.keys(STATUS_TRANSLATION_KEYS).map((key) => ({
              name: getStatusLabel(key),
              value: key,
            })),
          ]}
          value={statusFilter}
          onChange={(val) => { setStatusFilter(val as string); setPage(1); }}
          className="w-48"
        />
      </PageHeader>

      <ControlledTable
        scroll={{ x: 900 }}
        variant="modern"
        data={data?.leads || []}
        columns={columns}
        isLoading={isLoading}
        className="mt-4"
        showLoadingText={true}
      />
    </>
  );
}
