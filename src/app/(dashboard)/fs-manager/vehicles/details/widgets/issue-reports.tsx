'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  PiCaretUpBold,
  PiTrashBold,
  PiCheckCircleBold,
  PiXBold,
} from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import { TVehicleIssueReport } from '@/data/api/helper/fahrschule/vehicle';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { Title } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import SelectLoader from '@/components/loader/select-loader';
import { toast } from 'react-hot-toast';
import { Empty } from 'rizzui';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  { ssr: false, loading: () => <SelectLoader /> }
);

const CATEGORIES = [
  'mechanical',
  'electrical',
  'body_damage',
  'interior',
  'safety',
  'cleanliness',
  'other',
] as const;

const SEVERITIES = ['low', 'medium', 'high', 'critical'] as const;

interface IssueReportsProps {
  vehicleId: string;
}

const IssueReports: React.FC<IssueReportsProps> = ({ vehicleId }) => {
  const { t } = useCommonTranslation();
  const disclosureName = 'issue-reports';
  const localStorageKey = 'vehicle-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  const { data: issues, isLoading } = useQuery({
    queryKey: ['vehicle-issue-reports', vehicleId],
    queryFn: async () => {
      const response = await vehicleApi.getIssueReports(vehicleId);
      return response.data;
    },
    enabled: !!vehicleId,
  });

  const openIssues = (issues as TVehicleIssueReport[] | undefined)?.filter(
    (i) => i.status === 'open' || i.status === 'in_progress'
  );
  const resolvedIssues = (
    issues as TVehicleIssueReport[] | undefined
  )?.filter((i) => i.status === 'resolved' || i.status === 'dismissed');

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <div className="flex items-center gap-2">
                <h2>{t('vehicleDetails.issueReports')}</h2>
                {openIssues && openIssues.length > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-bold text-gray-0">
                    {openIssues.length}
                  </span>
                )}
              </div>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="issue-reports"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="px-5 py-6">
                    {isLoading ? (
                      <div className="py-4 text-center text-sm text-gray-500">
                        ...
                      </div>
                    ) : !issues?.length ? (
                      <Empty
                        className="py-5"
                        textClassName="mt-2 text-sm"
                        text={t('vehicleDetails.noIssues')}
                      />
                    ) : (
                      <div className="space-y-3">
                        {openIssues?.map((issue) => (
                          <IssueRow
                            key={issue.id}
                            issue={issue}
                            vehicleId={vehicleId}
                          />
                        ))}
                        {resolvedIssues && resolvedIssues.length > 0 && (
                          <>
                            {openIssues && openIssues.length > 0 && (
                              <hr className="border-gray-200" />
                            )}
                            {resolvedIssues.map((issue) => (
                              <IssueRow
                                key={issue.id}
                                issue={issue}
                                vehicleId={vehicleId}
                              />
                            ))}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

function getStatusColor(
  status: string
): 'danger' | 'warning' | 'success' | 'secondary' {
  switch (status) {
    case 'open':
      return 'danger';
    case 'in_progress':
      return 'warning';
    case 'resolved':
      return 'success';
    case 'dismissed':
      return 'secondary';
    default:
      return 'secondary';
  }
}

function getSeverityColor(
  severity: string
): 'danger' | 'warning' | 'success' | 'secondary' {
  switch (severity) {
    case 'critical':
      return 'danger';
    case 'high':
      return 'warning';
    case 'medium':
      return 'secondary';
    case 'low':
      return 'success';
    default:
      return 'secondary';
  }
}

function IssueRow({
  issue,
  vehicleId,
}: {
  issue: TVehicleIssueReport;
  vehicleId: string;
}) {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();
  const { openModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const [isConfirming, setIsConfirming] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => vehicleApi.deleteIssueReport(vehicleId, issue.id),
    onSuccess: (response) => {
      toast.success(
        (response as any).data?.message || t('toast.success.issueDeleted')
      );
      queryClient.invalidateQueries({
        queryKey: ['vehicle-issue-reports', vehicleId],
      });
      queryClient.invalidateQueries({
        queryKey: ['vehicle', vehicleId],
      });
      setIsConfirming(false);
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message || t('toast.errors.deleteFailed')
      );
    },
  });

  const handleResolve = () => {
    openModal(
      <ResolveIssueModal vehicleId={vehicleId} issueId={issue.id} />,
      { size: 'md' }
    );
  };

  const dateStr = new Date(issue.created_at).toLocaleDateString('de-DE');
  const categoryLabel =
    t(`vehicleDetails.categories.${issue.category}` as any) || issue.category;
  const severityLabel =
    t(`vehicleDetails.severities.${issue.severity}` as any) || issue.severity;
  const statusLabel =
    t(`vehicleDetails.statuses.${issue.status}` as any) || issue.status;
  const isResolvable =
    issue.status === 'open' || issue.status === 'in_progress';

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-0 p-3">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              renderAsDot
              color={getStatusColor(issue.status)}
              className="mr-1"
            />
            <span className="text-xs font-medium">{statusLabel}</span>
            <span className="rounded-md bg-gray-200 px-2 py-0.5 text-xs">
              {categoryLabel}
            </span>
            <Badge color={getSeverityColor(issue.severity)} size="sm">
              {severityLabel}
            </Badge>
            <span className="text-xs text-gray-500">{dateStr}</span>
          </div>
          <p className="mt-1 text-sm">{issue.description}</p>
          {issue.resolution_notes && (
            <p className="mt-1 text-xs text-gray-500">
              {t('vehicleDetails.resolutionNotes')}: {issue.resolution_notes}
            </p>
          )}
          {issue.reporter && (
            <p className="mt-1 text-xs text-gray-400">
              {issue.reporter.email}
            </p>
          )}
        </div>
        <div className="ml-4 flex items-center gap-1">
          {isConfirming ? (
            <>
              <Button
                size="sm"
                color="danger"
                variant="flat"
                onClick={() => deleteMutation.mutate()}
                isLoading={deleteMutation.isPending}
              >
                {t('actions.delete')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsConfirming(false)}
              >
                {t('actions.cancel')}
              </Button>
            </>
          ) : (
            <>
              {isResolvable && (
                <ActionIcon
                  size="sm"
                  variant="text"
                  className="text-green-500 hover:text-green-700"
                  onClick={handleResolve}
                  title={t('vehicleDetails.resolveIssue')}
                >
                  <PiCheckCircleBold className="h-4 w-4" />
                </ActionIcon>
              )}
              <ActionIcon
                size="sm"
                variant="text"
                className="text-gray-500 hover:text-red-500"
                onClick={() => setIsConfirming(true)}
              >
                <PiTrashBold className="h-4 w-4" />
              </ActionIcon>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function ReportIssueModal({ vehicleId }: { vehicleId: string }) {
  const { t } = useCommonTranslation();
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const queryClient = useQueryClient();

  const [category, setCategory] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [description, setDescription] = useState('');

  const isFormValid = !!category && !!severity && description.trim().length > 0;

  const categoryOptions = CATEGORIES.map((cat) => ({
    name: t(`vehicleDetails.categories.${cat}` as any) || cat,
    value: cat,
    label: t(`vehicleDetails.categories.${cat}` as any) || cat,
  }));

  const severityOptions = SEVERITIES.map((sev) => ({
    name: t(`vehicleDetails.severities.${sev}` as any) || sev,
    value: sev,
    label: t(`vehicleDetails.severities.${sev}` as any) || sev,
  }));

  const createMutation = useMutation({
    mutationFn: (data: Record<string, any>) =>
      vehicleApi.createIssueReport(vehicleId, data),
    onSuccess: (response) => {
      toast.success(
        (response as any).data?.message || t('toast.success.issueReported')
      );
      queryClient.invalidateQueries({
        queryKey: ['vehicle-issue-reports', vehicleId],
      });
      queryClient.invalidateQueries({
        queryKey: ['vehicle', vehicleId],
      });
      closeModal();
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message || t('toast.errors.createFailed')
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !description.trim()) return;
    createMutation.mutate({
      category,
      severity,
      description: description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 pb-4">
        <Title as="h4" className="font-semibold">
          {t('vehicleDetails.reportIssue')}
        </Title>
        <ActionIcon size="sm" variant="text" onClick={closeModal}>
          <PiXBold className="h-auto w-5" />
        </ActionIcon>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto py-4">
        <div className="flex flex-col gap-4">
          <SelectDropdown
            name="issue-category"
            label={`${t('vehicleDetails.issueCategory')} *`}
            options={categoryOptions}
            value={category}
            onChange={(val) => setCategory(val as string)}
            returnType="string"
            placeholder={t('vehicleDetails.issueCategory')}
          />
          <SelectDropdown
            name="issue-severity"
            label={`${t('vehicleDetails.issueSeverity')} *`}
            options={severityOptions}
            value={severity}
            onChange={(val) => setSeverity((val as string) || 'medium')}
            returnType="string"
            placeholder={t('vehicleDetails.issueSeverity')}
          />
        </div>
        <Textarea
          label={`${t('vehicleDetails.issueDescription')} *`}
          color="primary"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          required
        />
      </div>

      <div className="flex shrink-0 items-center justify-end gap-4 border-t border-gray-200 pt-4">
        <Button
          variant="outline"
          onClick={closeModal}
          disabled={createMutation.isPending}
        >
          {t('actions.cancel')}
        </Button>
        <Button
          type="submit"
          color="primary"
          isLoading={createMutation.isPending}
          disabled={!isFormValid}
        >
          {t('actions.save')}
        </Button>
      </div>
    </form>
  );
}

function ResolveIssueModal({
  vehicleId,
  issueId,
}: {
  vehicleId: string;
  issueId: string;
}) {
  const { t } = useCommonTranslation();
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const queryClient = useQueryClient();
  const [resolutionNotes, setResolutionNotes] = useState('');

  const resolveMutation = useMutation({
    mutationFn: (data: { resolution_notes?: string }) =>
      vehicleApi.resolveIssueReport(vehicleId, issueId, data),
    onSuccess: (response) => {
      toast.success(
        (response as any).data?.message || t('toast.success.issueResolved')
      );
      queryClient.invalidateQueries({
        queryKey: ['vehicle-issue-reports', vehicleId],
      });
      queryClient.invalidateQueries({
        queryKey: ['vehicle', vehicleId],
      });
      closeModal();
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message || t('toast.errors.updateFailed')
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    resolveMutation.mutate({
      resolution_notes: resolutionNotes.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 pb-4">
        <Title as="h4" className="font-semibold">
          {t('vehicleDetails.resolveIssue')}
        </Title>
        <ActionIcon size="sm" variant="text" onClick={closeModal}>
          <PiXBold className="h-auto w-5" />
        </ActionIcon>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto py-4">
        <Textarea
          label={`${t('vehicleDetails.resolutionNotes')} (optional)`}
          color="primary"
          value={resolutionNotes}
          onChange={(e) => setResolutionNotes(e.target.value)}
          rows={4}
          placeholder={t('vehicleDetails.resolutionNotes')}
        />
      </div>

      <div className="flex shrink-0 items-center justify-end gap-4 border-t border-gray-200 pt-4">
        <Button
          variant="outline"
          onClick={closeModal}
          disabled={resolveMutation.isPending}
        >
          {t('actions.cancel')}
        </Button>
        <Button
          type="submit"
          color="success"
          isLoading={resolveMutation.isPending}
        >
          {t('vehicleDetails.resolveIssue')}
        </Button>
      </div>
    </form>
  );
}

export default IssueReports;
