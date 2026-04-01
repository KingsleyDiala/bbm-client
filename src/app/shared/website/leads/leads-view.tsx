'use client';

import { useCallback, useMemo, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Badge, Textarea, Input } from 'rizzui';
import {
  PiCheckCircleBold,
  PiXCircleBold,
  PiX,
  PiCurrencyDollar,
  PiUserPlus,
  PiLink,
  PiFile,
  PiUser,
  PiMapPin,
  PiGraduationCap,
  PiShieldCheck,
  PiClipboardText,
  PiClock,
  PiSpinner,
} from 'react-icons/pi';
import { EmptyState } from '@/components/ui/empty-state';
import EyeIcon from '@/components/icons/eye';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  websiteApi,
  TRegistrationLead,
} from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import { HeaderCell } from '@/components/ui/table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import AlertComponent from '@/components/alert';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { useTranslations } from 'next-intl';
import SelectDropdown from '@/components/ui/select-dropdown';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import useClassStore from 'store/fs-manager/class-store';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import { QUERY_KEYS } from '@/config/query-config';
import { useEffect } from 'react';
import { useColumn } from '@/hooks/use-column';
import { useTable, type FilterState } from '@/hooks/use-table';

const QUERY_KEY = ['website-leads'];
const PAGE_SIZE = 20;

/* ------------------------------------------------------------------ */
/* Status helpers                                                      */
/* ------------------------------------------------------------------ */

const STATUS_COLORS: Record<
  string,
  'info' | 'success' | 'warning' | 'danger' | 'secondary'
> = {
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

const ISSUE_TYPE_TRANSLATION_KEYS: Record<string, string> = {
  FIRST_ISSUE: 'leads.issueType.firstIssue',
  EXTENSION: 'leads.issueType.extension',
  SCHOOL_TRANSFER: 'leads.issueType.schoolTransfer',
  OTHER: 'leads.issueType.other',
};

/* ------------------------------------------------------------------ */
/* Detail section helper                                               */
/* ------------------------------------------------------------------ */

function DetailRow({
  label,
  value,
  notProvided,
}: {
  label: string;
  value?: string | null;
  notProvided: string;
}) {
  return (
    <div className="flex justify-between gap-2 py-1.5">
      <span className="shrink-0 text-gray-500">{label}</span>
      <span className="text-end font-medium text-gray-900">
        {value || <span className="italic text-gray-400">{notProvided}</span>}
      </span>
    </div>
  );
}

function DetailSection({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
      </div>
      <div className="divide-y divide-gray-100 text-sm">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sub-modals                                                          */
/* ------------------------------------------------------------------ */

function RejectReasonModal({
  onClose,
  onConfirm,
  isPending,
  t,
}: {
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isPending: boolean;
  t: (key: string) => string;
}) {
  const reasonRef = useRef('');

  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold">{t('leads.reject.title')}</h3>
      <Textarea
        color="primary"
        label={t('leads.reject.reasonLabel')}
        placeholder={t('leads.reject.reasonPlaceholder')}
        rows={3}
        onChange={(e) => {
          reasonRef.current = e.target.value;
        }}
        className="mb-4"
      />
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={isPending}>
          {t('leads.reject.cancel')}
        </Button>
        <Button
          color="danger"
          isLoading={isPending}
          disabled={isPending}
          onClick={() => {
            const reason = reasonRef.current.trim();
            if (reason) onConfirm(reason);
          }}
        >
          {t('leads.reject.confirm')}
        </Button>
      </div>
    </div>
  );
}

function PaymentLinkModal({
  onClose,
  onConfirm,
  isPending,
  t,
}: {
  onClose: () => void;
  onConfirm: (url: string) => void;
  isPending: boolean;
  t: (key: string) => string;
}) {
  const urlRef = useRef('');

  return (
    <div className="px-5 pb-6 pt-5">
      <h3 className="mb-2 text-lg font-semibold">
        {t('leads.paymentLinkModal.title')}
      </h3>
      <p className="mb-4 text-sm text-gray-500">
        {t('leads.paymentLinkModal.description')}
      </p>
      <Input
        label={t('leads.paymentLinkModal.urlLabel')}
        placeholder={t('leads.paymentLinkModal.urlPlaceholder')}
        type="url"
        onChange={(e) => {
          urlRef.current = e.target.value;
        }}
        className="mb-4"
      />
      <div className="flex justify-end gap-3">
        <Button size="sm" variant="outline" onClick={onClose}>
          {t('leads.paymentLinkModal.cancel')}
        </Button>
        <Button
          size="sm"
          color="primary"
          disabled={isPending}
          onClick={() => {
            const url = urlRef.current.trim();
            if (url) onConfirm(url);
          }}
        >
          {isPending ? (
            <>
              <PiSpinner className="me-1 h-4 w-4 animate-spin" />
              {t('leads.paymentLinkModal.sending')}
            </>
          ) : (
            <>
              <PiLink className="me-1 h-4 w-4" />
              {t('leads.paymentLinkModal.send')}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Approve Confirmation Modal                                          */
/* ------------------------------------------------------------------ */

function ApproveConfirmModal({
  leadName,
  onSendPaymentLink,
  onSkipPayment,
  onJustApprove,
  onCancel,
  isPending,
  t,
}: {
  leadName: string;
  onSendPaymentLink: () => void;
  onSkipPayment: () => void;
  onJustApprove: () => void;
  onCancel: () => void;
  isPending: boolean;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="px-5 pb-6 pt-5">
      <h3 className="mb-2 text-lg font-semibold">
        {t('leads.approveConfirm.title')}
      </h3>
      <p className="mb-1 text-sm text-gray-600">
        {t('leads.approveConfirm.description', { name: leadName })}
      </p>
      <p className="mb-5 text-sm font-medium text-gray-700">
        {t('leads.approveConfirm.whatNext')}
      </p>
      <div className="flex flex-col gap-3">
        <Button
          color="primary"
          disabled={isPending}
          onClick={onSendPaymentLink}
          className="w-full justify-start"
        >
          {isPending ? (
            <PiSpinner className="me-2 h-4 w-4 animate-spin" />
          ) : (
            <PiLink className="me-2 h-4 w-4" />
          )}
          {t('leads.approveConfirm.sendPaymentLink')}
        </Button>
        <Button
          variant="outline"
          color="primary"
          disabled={isPending}
          onClick={onSkipPayment}
          className="w-full justify-start"
        >
          {isPending ? (
            <PiSpinner className="me-2 h-4 w-4 animate-spin" />
          ) : (
            <PiUserPlus className="me-2 h-4 w-4" />
          )}
          {t('leads.approveConfirm.skipPayment')}
        </Button>
        <Button
          variant="flat"
          disabled={isPending}
          onClick={onJustApprove}
          className="w-full justify-start"
        >
          {isPending ? (
            <PiSpinner className="me-2 h-4 w-4 animate-spin" />
          ) : (
            <PiCheckCircleBold className="me-2 h-4 w-4" />
          )}
          {t('leads.approveConfirm.justApprove')}
        </Button>
      </div>
      <div className="mt-4 flex justify-end">
        <Button variant="outline" size="sm" onClick={onCancel}>
          {t('leads.approveConfirm.cancel')}
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Lead Detail Modal Content                                           */
/* ------------------------------------------------------------------ */

function LeadDetailContent({
  lead,
  t,
  getStatusLabel,
  branchName,
  className: classDisplayName,
  onClose,
  onApprove,
  onReject,
  onSendPaymentLink,
  onMarkPaid,
  onCreateStudent,
  isReviewPending,
  isPaymentLinkPending,
  isMarkPaidPending,
  isCreateStudentPending,
}: {
  lead: TRegistrationLead;
  t: ReturnType<typeof useTranslations>;
  getStatusLabel: (status: string) => string;
  branchName?: string | null;
  className?: string | null;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
  onSendPaymentLink: () => void;
  onMarkPaid: () => void;
  onCreateStudent: () => void;
  isReviewPending: boolean;
  isPaymentLinkPending: boolean;
  isMarkPaidPending: boolean;
  isCreateStudentPending: boolean;
}) {
  const np = t('leads.detail.notProvided');
  const formatDate = (date?: string | null) =>
    date ? format(new Date(date), 'dd.MM.yyyy HH:mm', { locale: de }) : null;

  // Parse languages JSON
  let languages: string[] = [];
  if (lead.languages) {
    try {
      languages = JSON.parse(lead.languages) as string[];
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="relative max-h-[80vh] space-y-4 overflow-y-auto">
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute right-4 top-4 z-10 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
      >
        <PiX className="h-5 w-5" />
      </button>

      {/* Header */}
      <div className="pr-10">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-gray-900">
            {lead.salutation ? `${lead.salutation} ` : ''}
            {lead.first_name} {lead.middle_name ? `${lead.middle_name} ` : ''}
            {lead.last_name}
          </h3>
          <Badge
            variant="flat"
            color={STATUS_COLORS[lead.status]}
            className="shrink-0"
          >
            {getStatusLabel(lead.status)}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          {t('leads.detail.createdAt')}: {formatDate(lead.created_at)}
        </p>
      </div>

      {/* Personal Info */}
      <DetailSection icon={PiUser} title={t('leads.detail.personalInfo')}>
        <DetailRow
          label={t('leads.detail.email')}
          value={lead.email}
          notProvided={np}
        />
        <DetailRow
          label={t('leads.detail.phone')}
          value={lead.phone}
          notProvided={np}
        />
        <DetailRow
          label={t('leads.detail.birthday')}
          value={lead.birthday}
          notProvided={np}
        />
        <DetailRow
          label={t('leads.detail.placeOfBirth')}
          value={lead.place_of_birth}
          notProvided={np}
        />
        {languages.length > 0 && (
          <DetailRow
            label={t('leads.detail.languages')}
            value={languages.join(', ')}
            notProvided={np}
          />
        )}
      </DetailSection>

      {/* Address */}
      {(lead.address || lead.city || lead.country) && (
        <DetailSection icon={PiMapPin} title={t('leads.detail.addressInfo')}>
          <DetailRow
            label={t('leads.detail.address')}
            value={lead.address}
            notProvided={np}
          />
          <DetailRow
            label={t('leads.detail.cityPostcode')}
            value={
              lead.city || lead.postcode
                ? [lead.postcode, lead.city].filter(Boolean).join(' ')
                : null
            }
            notProvided={np}
          />
          <DetailRow
            label={t('leads.detail.country')}
            value={lead.country}
            notProvided={np}
          />
        </DetailSection>
      )}

      {/* Training Info */}
      {(lead.class_id || lead.branch_id || lead.issue_type) && (
        <DetailSection
          icon={PiGraduationCap}
          title={t('leads.detail.trainingInfo')}
        >
          <DetailRow
            label={t('leads.detail.class')}
            value={classDisplayName || lead.class_id}
            notProvided={np}
          />
          <DetailRow
            label={t('leads.detail.branch')}
            value={branchName || lead.branch_id}
            notProvided={np}
          />
          {lead.issue_type && (
            <DetailRow
              label={t('leads.detail.issueType')}
              value={
                ISSUE_TYPE_TRANSLATION_KEYS[lead.issue_type]
                  ? t(ISSUE_TYPE_TRANSLATION_KEYS[lead.issue_type])
                  : lead.issue_type
              }
              notProvided={np}
            />
          )}
        </DetailSection>
      )}

      {/* Guardian Info */}
      {lead.guardian_name && (
        <DetailSection
          icon={PiShieldCheck}
          title={t('leads.detail.guardianInfo')}
        >
          <DetailRow
            label={t('leads.detail.guardianName')}
            value={lead.guardian_name}
            notProvided={np}
          />
          <DetailRow
            label={t('leads.detail.guardianPhone')}
            value={lead.guardian_phone}
            notProvided={np}
          />
          <DetailRow
            label={t('leads.detail.guardianEmail')}
            value={lead.guardian_email}
            notProvided={np}
          />
          <DetailRow
            label={t('leads.detail.guardianRelationship')}
            value={lead.guardian_relationship}
            notProvided={np}
          />
        </DetailSection>
      )}

      {/* Documents */}
      <DetailSection icon={PiFile} title={t('leads.detail.documents')}>
        {lead.documents && lead.documents.length > 0 ? (
          <div className="space-y-2 pt-1">
            {lead.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between rounded-md border border-gray-100 bg-gray-50 px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <PiFile className="h-4 w-4 text-gray-400" />
                  <span className="text-sm">
                    {doc.label || doc.file.original_name}
                  </span>
                </div>
                <a
                  href={doc.file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <EyeIcon className="h-3.5 w-3.5" />
                  {t('leads.detail.previewDocument')}
                </a>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-2 text-sm italic text-gray-400">
            {t('leads.detail.noDocuments')}
          </p>
        )}
      </DetailSection>

      {/* Message */}
      {lead.message && (
        <DetailSection icon={PiClipboardText} title={t('leads.detail.message')}>
          <p className="whitespace-pre-wrap py-1 text-sm text-gray-700">
            {lead.message}
          </p>
        </DetailSection>
      )}

      {/* Rejection reason */}
      {lead.rejection_reason && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">
          <h4 className="mb-1 text-sm font-semibold text-red-800 dark:text-red-100">
            {t('leads.detail.rejectionReason')}
          </h4>
          <p className="text-sm text-red-700 dark:text-red-300">
            {lead.rejection_reason}
          </p>
        </div>
      )}

      {/* Audit / Payment info */}
      {(lead.reviewed_at ||
        lead.payment_link_url ||
        lead.payment_completed_at ||
        lead.student_id) && (
        <DetailSection icon={PiClock} title={t('leads.detail.auditInfo')}>
          {lead.reviewed_at && (
            <DetailRow
              label={t('leads.detail.reviewedAt')}
              value={formatDate(lead.reviewed_at)}
              notProvided={np}
            />
          )}
          {lead.payment_link_url && (
            <DetailRow
              label={t('leads.detail.paymentLink')}
              value={lead.payment_link_url}
              notProvided={np}
            />
          )}
          {lead.payment_link_sent_at && (
            <DetailRow
              label={t('leads.detail.paymentSentAt')}
              value={formatDate(lead.payment_link_sent_at)}
              notProvided={np}
            />
          )}
          {lead.payment_completed_at && (
            <DetailRow
              label={t('leads.detail.paymentCompletedAt')}
              value={formatDate(lead.payment_completed_at)}
              notProvided={np}
            />
          )}
          {lead.student_id && (
            <DetailRow
              label={t('leads.detail.studentId')}
              value={lead.student_id}
              notProvided={np}
            />
          )}
        </DetailSection>
      )}

      {/* Action Buttons — context-aware per status */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex flex-wrap justify-end gap-3">
          {/* NEW → Approve / Reject */}
          {lead.status === 'NEW' && (
            <>
              <Button
                color="primary"
                disabled={isReviewPending}
                onClick={onApprove}
              >
                {isReviewPending ? (
                  <PiSpinner className="me-1 h-4 w-4 animate-spin" />
                ) : (
                  <PiCheckCircleBold className="me-1 h-4 w-4" />
                )}
                {t('leads.actions.approve')}
              </Button>
              <Button
                variant="outline"
                color="danger"
                disabled={isReviewPending}
                onClick={onReject}
              >
                <PiXCircleBold className="me-1 h-4 w-4" />
                {t('leads.actions.reject')}
              </Button>
            </>
          )}

          {/* APPROVED → Send Payment Link */}
          {lead.status === 'APPROVED' && (
            <Button
              color="primary"
              disabled={isPaymentLinkPending}
              onClick={onSendPaymentLink}
            >
              {isPaymentLinkPending ? (
                <PiSpinner className="me-1 h-4 w-4 animate-spin" />
              ) : (
                <PiLink className="me-1 h-4 w-4" />
              )}
              {t('leads.actions.sendPaymentLink')}
            </Button>
          )}

          {/* PAYMENT_SENT → Mark as Paid */}
          {lead.status === 'PAYMENT_SENT' && (
            <Button
              color="primary"
              disabled={isMarkPaidPending}
              onClick={onMarkPaid}
            >
              {isMarkPaidPending ? (
                <PiSpinner className="me-1 h-4 w-4 animate-spin" />
              ) : (
                <PiCurrencyDollar className="me-1 h-4 w-4" />
              )}
              {t('leads.actions.markPaid')}
            </Button>
          )}

          {/* PAYMENT_COMPLETED → Create Student */}
          {lead.status === 'PAYMENT_COMPLETED' && (
            <Button
              color="primary"
              disabled={isCreateStudentPending}
              onClick={onCreateStudent}
            >
              {isCreateStudentPending ? (
                <PiSpinner className="me-1 h-4 w-4 animate-spin" />
              ) : (
                <PiUserPlus className="me-1 h-4 w-4" />
              )}
              {t('leads.actions.createAccount')}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main View                                                           */
/* ------------------------------------------------------------------ */

export default function RegistrationLeadsView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const { openModal, closeModal, closeAll } = useStackedModal();

  // Load branches and classes for filter dropdowns
  const branchStore = useBranchStore();
  const classStore = useClassStore();

  const branchesQuery = useQuery({
    queryKey: [QUERY_KEYS.BRANCHES],
    queryFn: branchApi.getAll,
    enabled: (branchStore.branches?.length ?? 0) === 0,
  });

  const classesQuery = useQuery({
    queryKey: [QUERY_KEYS.CLASSES],
    queryFn: classApi.getAll,
    enabled: (classStore.classes?.length ?? 0) === 0,
  });

  useEffect(() => {
    if (branchesQuery.data) branchStore.setBranches(branchesQuery.data.data);
  }, [branchesQuery.data]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (classesQuery.data) classStore.setClasses(classesQuery.data.data);
  }, [classesQuery.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch all leads once (no server-side filtering)
  const { data: allLeads, isLoading: isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await websiteApi.getLeads({ pageSize: 10000 });
      return response.data.data.leads ?? [];
    },
  });

  const leads = useMemo(() => allLeads ?? [], [allLeads]);

  const pageHeader = {
    title: t('leads.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('leads.breadcrumb') },
    ],
  };

  const getStatusLabel = useCallback(
    (status: string) => {
      const key = STATUS_TRANSLATION_KEYS[status];
      return key ? t(key) : status;
    },
    [t]
  );

  // Client-side filtering (same pattern as students table)
  const applyFilters = useCallback(
    (data: TRegistrationLead[], filters: FilterState, searchTerm: string) => {
      let filtered = [...data];

      // Search
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(
          (lead) =>
            lead.first_name.toLowerCase().includes(term) ||
            lead.last_name.toLowerCase().includes(term) ||
            lead.email.toLowerCase().includes(term) ||
            lead.phone?.toLowerCase().includes(term)
        );
      }

      // Status
      if (filters.status?.value) {
        filtered = filtered.filter(
          (lead) => lead.status === filters.status?.value
        );
      }

      // Branch
      if (filters.branch_id?.value) {
        filtered = filtered.filter(
          (lead) => lead.branch_id === filters.branch_id?.value
        );
      }

      // Class
      if (filters.class_id?.value) {
        filtered = filtered.filter(
          (lead) => lead.class_id === filters.class_id?.value
        );
      }

      // Issue type
      if (filters.issue_type?.value) {
        filtered = filtered.filter(
          (lead) => lead.issue_type === filters.issue_type?.value
        );
      }

      // Has documents
      if (filters.has_documents?.value === 'true') {
        filtered = filtered.filter(
          (lead) => lead.documents && lead.documents.length > 0
        );
      } else if (filters.has_documents?.value === 'false') {
        filtered = filtered.filter(
          (lead) => !lead.documents || lead.documents.length === 0
        );
      }

      return filtered;
    },
    []
  );

  const initialFilterState: FilterState = {
    status: { type: 'string', value: '' },
    branch_id: { type: 'string', value: '' },
    class_id: { type: 'string', value: '' },
    issue_type: { type: 'string', value: '' },
    has_documents: { type: 'string', value: '' },
  };

  const {
    isLoading: isTableLoading,
    isFiltered,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    filters,
    updateFilter,
    searchTerm,
    handleSearch,
    handleReset,
  } = useTable(leads, PAGE_SIZE, applyFilters, initialFilterState);

  // Mutations
  const reviewMutation = useMutation({
    mutationFn: ({
      id,
      status,
      rejection_reason,
    }: {
      id: string;
      status: 'APPROVED' | 'REJECTED';
      rejection_reason?: string;
    }) => websiteApi.reviewLead(id, { status, rejection_reason }),
    onSuccess: (response) => {
      toast.success(response.data.message || t('leads.toast.statusUpdated'));
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      closeAll();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.error'));
    },
  });

  const paymentLinkMutation = useMutation({
    mutationFn: ({ id, url }: { id: string; url: string }) =>
      websiteApi.sendPaymentLink(id, url),
    onSuccess: (response) => {
      toast.success(response.data.message || t('leads.toast.paymentLinkSent'));
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      closeModal();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.error'));
    },
  });

  const markPaidMutation = useMutation({
    mutationFn: (id: string) => websiteApi.markLeadPaid(id),
    onSuccess: (response) => {
      toast.success(response.data.message || t('leads.toast.markedPaid'));
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      closeModal();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.error'));
    },
  });

  const createStudentMutation = useMutation({
    mutationFn: (id: string) => websiteApi.createStudentFromLead(id),
    onSuccess: (response) => {
      toast.success(response.data.message || t('leads.toast.studentCreated'));
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      closeModal();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.error'));
    },
  });

  // Open detail modal
  const handleViewDetail = useCallback(
    (lead: TRegistrationLead) => {
      const openPaymentLinkModal = () => {
        openModal(
          <PaymentLinkModal
            t={t}
            isPending={paymentLinkMutation.isPending}
            onClose={closeModal}
            onConfirm={(url) =>
              paymentLinkMutation.mutate({ id: lead.id, url })
            }
          />,
          { size: 'sm' }
        );
      };

      const openMarkPaidConfirm = () => {
        openModal(
          <AlertComponent
            title={t('leads.confirmMarkPaid.title')}
            description={t('leads.confirmMarkPaid.description')}
            cancelButton={{
              onClick: closeModal,
              label: t('leads.confirmMarkPaid.cancel'),
              variant: 'outline',
              color: 'primary',
            }}
            actionButton={{
              onClick: () => {
                markPaidMutation.mutate(lead.id);
              },
              label: t('leads.confirmMarkPaid.confirm'),
              variant: 'solid',
              color: 'primary',
            }}
          />,
          { size: 'sm' }
        );
      };

      const openCreateStudentConfirm = () => {
        openModal(
          <AlertComponent
            title={t('leads.confirmCreateStudent.title')}
            description={t('leads.confirmCreateStudent.description')}
            cancelButton={{
              onClick: closeModal,
              label: t('leads.confirmCreateStudent.cancel'),
              variant: 'outline',
              color: 'primary',
            }}
            actionButton={{
              onClick: () => {
                createStudentMutation.mutate(lead.id);
              },
              label: t('leads.confirmCreateStudent.confirm'),
              variant: 'solid',
              color: 'primary',
            }}
          />,
          { size: 'sm' }
        );
      };

      openModal(
        <LeadDetailContent
          lead={lead}
          t={t}
          getStatusLabel={getStatusLabel}
          branchName={
            lead.branch_id
              ? branchStore.branches.find((b) => b.id === lead.branch_id)?.name
              : null
          }
          className={
            lead.class_id
              ? classStore.classes.find((c) => c.id === lead.class_id)?.name ||
                lead.class_id
              : null
          }
          onClose={closeModal}
          onApprove={() => {
            openModal(
              <ApproveConfirmModal
                leadName={`${lead.first_name} ${lead.last_name}`}
                isPending={reviewMutation.isPending}
                t={t}
                onCancel={closeModal}
                onSendPaymentLink={() => {
                  // Approve, then open payment link modal
                  reviewMutation.mutate(
                    { id: lead.id, status: 'APPROVED' },
                    {
                      onSuccess: () => {
                        closeModal(); // close approve confirm
                        openPaymentLinkModal();
                      },
                    }
                  );
                }}
                onSkipPayment={() => {
                  // Approve, then create student directly
                  reviewMutation.mutate(
                    { id: lead.id, status: 'APPROVED' },
                    {
                      onSuccess: () => {
                        closeModal(); // close approve confirm
                        createStudentMutation.mutate(lead.id);
                      },
                    }
                  );
                }}
                onJustApprove={() => {
                  reviewMutation.mutate({ id: lead.id, status: 'APPROVED' });
                }}
              />,
              { size: 'sm' }
            );
          }}
          onReject={() => {
            openModal(
              <RejectReasonModal
                t={t}
                onClose={closeModal}
                isPending={reviewMutation.isPending}
                onConfirm={(reason) =>
                  reviewMutation.mutate({
                    id: lead.id,
                    status: 'REJECTED',
                    rejection_reason: reason,
                  })
                }
              />,
              { size: 'sm' }
            );
          }}
          onSendPaymentLink={openPaymentLinkModal}
          onMarkPaid={openMarkPaidConfirm}
          onCreateStudent={openCreateStudentConfirm}
          isReviewPending={reviewMutation.isPending}
          isPaymentLinkPending={paymentLinkMutation.isPending}
          isMarkPaidPending={markPaidMutation.isPending}
          isCreateStudentPending={createStudentMutation.isPending}
        />,
        { className: 'max-w-[700px]' }
      );
    },
    [
      openModal,
      closeModal,
      reviewMutation,
      paymentLinkMutation,
      markPaidMutation,
      createStudentMutation,
      t,
      getStatusLabel,
      branchStore.branches,
      classStore.classes,
    ]
  );

  // Table columns
  const columns = useMemo(
    (): any[] => [
      {
        title: <HeaderCell title={t('leads.columns.name')} />,
        dataIndex: 'first_name',
        key: 'name',
        width: 200,
        render: (_: string, row: TRegistrationLead) => (
          <span className="whitespace-nowrap">{row.first_name} {row.last_name}</span>
        ),
      },
      {
        title: <HeaderCell title={t('leads.columns.email')} />,
        dataIndex: 'email',
        key: 'email',
        width: 250,
        render: (email: string) => (
          <span className="block max-w-[230px] truncate">{email}</span>
        ),
      },
      {
        title: <HeaderCell title={t('leads.columns.phone')} />,
        dataIndex: 'phone',
        key: 'phone',
        width: 160,
        render: (phone: string) => (
          <span className="whitespace-nowrap">{phone}</span>
        ),
      },
      {
        title: <HeaderCell title={t('leads.columns.status')} />,
        dataIndex: 'status',
        key: 'status',
        width: 180,
        render: (status: string) => (
          <Badge variant="flat" color={STATUS_COLORS[status] || 'secondary'}>
            {getStatusLabel(status)}
          </Badge>
        ),
      },
      {
        title: <HeaderCell title={t('leads.columns.branch')} />,
        dataIndex: 'branch_id',
        key: 'branch',
        width: 160,
        render: (branchId: string | null) => {
          if (!branchId) return <span className="text-gray-400">—</span>;
          const branch = branchStore.branches.find((b) => b.id === branchId);
          return <span className="whitespace-nowrap">{branch?.name || branchId}</span>;
        },
      },
      {
        title: <HeaderCell title={t('leads.columns.class')} />,
        dataIndex: 'class_id',
        key: 'class',
        width: 130,
        render: (classId: string | null) => {
          if (!classId) return <span className="text-gray-400">—</span>;
          const cls = classStore.classes.find((c) => c.id === classId);
          return cls?.name || classId;
        },
      },
      {
        title: <HeaderCell title={t('leads.columns.documents')} />,
        dataIndex: 'documents',
        key: 'documents',
        width: 120,
        render: (_: any, row: TRegistrationLead) => {
          const count = row.documents?.length || 0;
          return count > 0 ? (
            <Badge variant="flat" color="success" className="tabular-nums">
              {count}
            </Badge>
          ) : (
            <span className="text-gray-400">0</span>
          );
        },
      },
      {
        title: <HeaderCell title={t('leads.columns.issueType')} />,
        dataIndex: 'issue_type',
        key: 'issue_type',
        width: 170,
        hidden: true,
        render: (issueType: string | null) => {
          if (!issueType) return <span className="text-gray-400">—</span>;
          return ISSUE_TYPE_TRANSLATION_KEYS[issueType]
            ? t(ISSUE_TYPE_TRANSLATION_KEYS[issueType])
            : issueType;
        },
      },
      {
        title: <HeaderCell title={t('leads.columns.birthday')} />,
        dataIndex: 'birthday',
        key: 'birthday',
        width: 130,
        hidden: true,
        render: (birthday: string | null) =>
          birthday || <span className="text-gray-400">—</span>,
      },
      {
        title: <HeaderCell title={t('leads.columns.country')} />,
        dataIndex: 'country',
        key: 'country',
        width: 140,
        hidden: true,
        render: (country: string | null) =>
          country || <span className="text-gray-400">—</span>,
      },
      {
        title: <HeaderCell title={t('leads.columns.languages')} />,
        dataIndex: 'languages',
        key: 'languages',
        width: 160,
        hidden: true,
        render: (languages: string | null) => {
          if (!languages) return <span className="text-gray-400">—</span>;
          try {
            return (JSON.parse(languages) as string[]).join(', ');
          } catch {
            return languages;
          }
        },
      },
      {
        title: <HeaderCell title={t('leads.columns.guardian')} />,
        dataIndex: 'guardian_name',
        key: 'guardian',
        width: 180,
        hidden: true,
        render: (name: string | null) =>
          name || <span className="text-gray-400">—</span>,
      },
      {
        title: <HeaderCell title={t('leads.columns.createdAt')} />,
        dataIndex: 'created_at',
        key: 'created_at',
        width: 170,
        render: (date: string) => (
          <span className="whitespace-nowrap">
            {format(new Date(date), 'dd.MM.yyyy HH:mm', { locale: de })}
          </span>
        ),
      },
      {
        title: <></>,
        dataIndex: 'id',
        key: 'actions',
        width: 80,
        render: (_: string, row: TRegistrationLead) => (
          <div className="flex items-center justify-end gap-3 pe-4">
            <Tooltip
              size="sm"
              content={() => t('common.actions.edit')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                tag="span"
                size="sm"
                variant="outline"
                className="hover:text-gray-700"
                onClick={() => handleViewDetail(row)}
              >
                <EyeIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          </div>
        ),
      },
    ],
    [
      handleViewDetail,
      t,
      getStatusLabel,
      branchStore.branches,
      classStore.classes,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'website-leads'
  );

  const columnMinWidth = visibleColumns.reduce(
    (acc: number, col: any) => acc + (col.width || 0),
    0
  );

  const branchOptions = useMemo(
    () => [
      { name: t('leads.filter.all'), value: '' },
      ...branchStore.branches
        .filter((b) => b.is_active)
        .map((b) => ({ name: b.name, value: b.id })),
    ],
    [branchStore.branches, t]
  );

  const classOptions = useMemo(
    () => [
      { name: t('leads.filter.all'), value: '' },
      ...classStore.classes.map((c) => ({ name: c.name, value: c.id })),
    ],
    [classStore.classes, t]
  );

  const issueTypeOptions = useMemo(
    () => [
      { name: t('leads.filter.all'), value: '' },
      { name: t('leads.issueType.firstIssue'), value: 'FIRST_ISSUE' },
      { name: t('leads.issueType.extension'), value: 'EXTENSION' },
      { name: t('leads.issueType.schoolTransfer'), value: 'SCHOOL_TRANSFER' },
      { name: t('leads.issueType.other'), value: 'OTHER' },
    ],
    [t]
  );

  const documentOptions = useMemo(
    () => [
      { name: t('leads.filter.all'), value: '' },
      { name: t('leads.filter.withDocuments'), value: 'true' },
      { name: t('leads.filter.withoutDocuments'), value: 'false' },
    ],
    [t]
  );

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <ControlledTable
        scroll={{ x: columnMinWidth }}
        variant="modern"
        data={tableData}
        columns={visibleColumns}
        isLoading={isFetching || isTableLoading}
        className="mt-4"
        showLoadingText={true}
        filterOptions={{
          searchTerm,
          onSearchClear: () => handleSearch(''),
          onSearchChange: (event) => handleSearch(event.target.value),
          hasSearched: isFiltered,
          columns,
          checkedColumns,
          setCheckedColumns,
          hideIndex: 1,
        }}
        filterElement={
          <div className="flex w-full flex-col gap-5">
            <SelectDropdown
              name="status-filter"
              returnType="string"
              placeholder={t('leads.filter.statusPlaceholder')}
              options={[
                { name: t('leads.filter.allStatuses'), value: '' },
                ...Object.keys(STATUS_TRANSLATION_KEYS).map((key) => ({
                  name: getStatusLabel(key),
                  value: key,
                })),
              ]}
              value={filters.status?.value ?? ''}
              onChange={(val) =>
                updateFilter('status', val as string, 'string')
              }
              className="w-full"
            />
            <SelectDropdown
              name="branch-filter"
              returnType="string"
              placeholder={t('leads.filter.branchPlaceholder')}
              options={branchOptions}
              value={filters.branch_id?.value ?? ''}
              onChange={(val) =>
                updateFilter('branch_id', val as string, 'string')
              }
              className="w-full"
            />
            <SelectDropdown
              name="class-filter"
              returnType="string"
              placeholder={t('leads.filter.classPlaceholder')}
              options={classOptions}
              value={filters.class_id?.value ?? ''}
              onChange={(val) =>
                updateFilter('class_id', val as string, 'string')
              }
              className="w-full"
            />
            <SelectDropdown
              name="issue-type-filter"
              returnType="string"
              placeholder={t('leads.filter.issueTypePlaceholder')}
              options={issueTypeOptions}
              value={filters.issue_type?.value ?? ''}
              onChange={(val) =>
                updateFilter('issue_type', val as string, 'string')
              }
              className="w-full"
            />
            <SelectDropdown
              name="documents-filter"
              returnType="string"
              placeholder={t('leads.filter.documentsPlaceholder')}
              options={documentOptions}
              value={filters.has_documents?.value ?? ''}
              onChange={(val) =>
                updateFilter('has_documents', val as string, 'string')
              }
              className="w-full"
            />
            {isFiltered && (
              <Button
                size="sm"
                variant="flat"
                className="w-full"
                onClick={handleReset}
              >
                {t('leads.filter.reset')}
              </Button>
            )}
          </div>
        }
        paginatorOptions={{
          pageSize: PAGE_SIZE,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        tableFooter={
          !isFetching && leads.length === 0 ? (
            <EmptyState
              title={t('leads.emptyState.title')}
              description={t('leads.emptyState.description')}
            />
          ) : undefined
        }
      />
    </>
  );
}
