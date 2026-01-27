'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/components/ui/loader';
import { Progressbar } from '@/components/ui/progressbar';
import { RadioGroup } from '@/components/ui/radio-group';
import { AdvancedRadio } from '@/components/ui/advanced-radio';
import MultiSelect, { MultiSelectOption } from '@/components/ui/multi-select';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { documentTemplatesApi } from '@/data/api/fs-manager/finSuite/document-templates-api';
import studentApi from '@/data/api/fs-manager/students-api';
import { TDocumentTemplate } from '@/types/document-templates';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { isAxiosError } from 'axios';
import cn from '@/utils/class-names';
import {
  PiArrowLeftBold,
  PiArrowRightBold,
  PiCheckCircleBold,
  PiWarningBold,
  PiXCircleBold,
  PiSpinnerGapBold,
  PiUsersBold,
  PiFileBold,
  PiSignatureBold,
} from 'react-icons/pi';
import CheckboxComponent from '@/components/ui/checkbox-component';

// =============================================================================
// Types
// =============================================================================

type Step = 'filters' | 'students' | 'preview' | 'progress';

type SelectionMode = 'all' | 'specific';

type JobStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

interface BulkRegenerateModalProps {
  template: TDocumentTemplate;
  onClose: () => void;
  onSuccess?: () => void;
}

interface PreviewData {
  totalStudents: number;
  students: Array<{
    id: string;
    name: string;
    currentDocumentStatus: string | null;
    documentId: string | null;
  }>;
  templateName: string;
  templateVersion: string;
  templateType: string;
}

interface JobStatusData {
  id: string;
  status: JobStatus;
  totalCount: number;
  processedCount: number;
  successCount: number;
  errorCount: number;
  errorDetails: Array<{
    studentId: string;
    studentName: string;
    error: string;
  }> | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

// =============================================================================
// Component
// =============================================================================

export default function BulkRegenerateModal({
  template,
  onClose,
  onSuccess,
}: BulkRegenerateModalProps) {
  const { t: tCommon } = useCommonTranslation();
  const t = tCommon as (
    key: string,
    options?: Record<string, unknown>
  ) => string;
  const queryClient = useQueryClient();
  const { showError, showSuccess } = useFeedbackModal();

  // State
  const [currentStep, setCurrentStep] = useState<Step>('filters');
  const [includeSignedDocuments, setIncludeSignedDocuments] = useState(false);
  const [includeUnsignedDocuments, setIncludeUnsignedDocuments] =
    useState(true);
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<JobStatusData | null>(null);
  const [pollCount, setPollCount] = useState(0);
  const [isPollingTimedOut, setIsPollingTimedOut] = useState(false);

  // Maximum poll count: 300 polls * 2 seconds = 10 minutes
  const MAX_POLL_COUNT = 300;

  // Student selection state
  const [selectionMode, setSelectionMode] = useState<SelectionMode>('all');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);

  // Get ALL branch IDs from the template's branches
  const branchIds = useMemo(() => {
    return template.branches?.map((branch) => branch.id) || [];
  }, [template.branches]);

  // Fetch ALL students query (for student selection step)
  const studentsQuery = useQuery({
    queryKey: [QUERY_KEYS.STUDENTS],
    queryFn: () => studentApi.getAll(),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Transform students to MultiSelect options - filter by branches
  const studentOptions: MultiSelectOption[] = useMemo(() => {
    if (!studentsQuery.data?.data) return [];
    // Filter students to only include those from any of the template's branches
    // The backend also filters by branchId, so we need to match
    const filteredStudents =
      branchIds.length > 0
        ? studentsQuery.data.data.filter(
            (student) =>
              student.branch_id && branchIds.includes(student.branch_id)
          )
        : studentsQuery.data.data;

    return filteredStudents.map((student) => ({
      value: student.id,
      name: `${student.first_name} ${student.last_name}`,
      label: `${student.first_name} ${student.last_name}`,
      email: student.email || undefined,
      avatar: student.image?.url || undefined,
    }));
  }, [studentsQuery.data?.data, branchIds]);

  // Get all student IDs for "All Students" mode
  const allStudentIds = useMemo(() => {
    return studentOptions.map((option) => option.value as string);
  }, [studentOptions]);

  // Preview mutation
  const previewMutation = useMutation({
    mutationFn: () =>
      documentTemplatesApi.getBulkRegenerationPreview(template.id, {
        includeSignedDocuments,
        includeUnsignedDocuments,
        studentIds:
          selectionMode === 'specific' ? selectedStudentIds : allStudentIds,
        branchIds,
      }),
    onSuccess: (response) => {
      setPreviewData(response.data);
      setCurrentStep('preview');
    },
    onError: (error) => {
      if (isAxiosError(error)) {
        showError(
          error.response?.data?.message ||
            t('table.documentTemplates.bulkRegenerate.previewFailed')
        );
      } else {
        showError(t('table.documentTemplates.bulkRegenerate.previewFailed'));
      }
    },
  });

  // Start regeneration mutation
  const startMutation = useMutation({
    mutationFn: () =>
      documentTemplatesApi.startBulkRegeneration(template.id, {
        includeSignedDocuments,
        includeUnsignedDocuments,
        studentIds:
          selectionMode === 'specific' ? selectedStudentIds : allStudentIds,
        branchIds,
      }),
    onSuccess: (response) => {
      setJobId(response.data.jobId);
      setCurrentStep('progress');
    },
    onError: (error) => {
      if (isAxiosError(error)) {
        showError(
          error.response?.data?.message ||
            t('table.documentTemplates.bulkRegenerate.startFailed')
        );
      } else {
        showError(t('table.documentTemplates.bulkRegenerate.startFailed'));
      }
    },
  });

  // Cancel mutation
  const cancelMutation = useMutation({
    mutationFn: (id: string) => documentTemplatesApi.cancelBulkRegeneration(id),
    onSuccess: (response) => {
      showSuccess(
        response.message ||
          t('table.documentTemplates.bulkRegenerate.cancelled')
      );
    },
    onError: (error) => {
      if (isAxiosError(error)) {
        showError(
          error.response?.data?.message ||
            t('table.documentTemplates.bulkRegenerate.cancelFailed')
        );
      } else {
        showError(t('table.documentTemplates.bulkRegenerate.cancelFailed'));
      }
    },
  });

  // Poll for job status when in progress
  const statusQuery = useQuery({
    queryKey: [QUERY_KEYS.BULK_REGENERATION_STATUS, jobId],
    queryFn: async () => {
      const result = await documentTemplatesApi.getBulkRegenerationStatus(
        jobId!
      );
      // Increment poll count on each successful fetch
      setPollCount((prev) => prev + 1);
      return result;
    },
    enabled: !!jobId && currentStep === 'progress' && !isPollingTimedOut,
    refetchInterval: (query) => {
      const status = query.state.data?.data?.status;
      // Stop polling if max count reached
      if (pollCount >= MAX_POLL_COUNT) {
        setIsPollingTimedOut(true);
        return false;
      }
      // Poll every 2 seconds while in progress or pending
      if (status === 'IN_PROGRESS' || status === 'PENDING') {
        return 2000;
      }
      // Stop polling when completed, failed, or cancelled
      return false;
    },
  });

  // Update job status from query
  useEffect(() => {
    if (statusQuery.data?.data) {
      setJobStatus(statusQuery.data.data);
    }
  }, [statusQuery.data]);

  // Invalidate document queries when job completes
  useEffect(() => {
    if (
      jobStatus?.status === 'COMPLETED' ||
      jobStatus?.status === 'FAILED' ||
      jobStatus?.status === 'CANCELLED'
    ) {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT_DOCUMENTS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES],
      });
    }
  }, [jobStatus?.status, queryClient]);

  // Handlers
  const handleNext = useCallback(() => {
    if (currentStep === 'filters') {
      // Go directly to students step (students are already loaded via query)
      setCurrentStep('students');
    } else if (currentStep === 'students') {
      // Go to preview with selected students
      previewMutation.mutate();
    } else if (currentStep === 'preview') {
      startMutation.mutate();
    }
  }, [currentStep, previewMutation, startMutation]);

  const handleBack = useCallback(() => {
    if (currentStep === 'students') {
      setCurrentStep('filters');
    } else if (currentStep === 'preview') {
      setCurrentStep('students');
    }
  }, [currentStep]);

  const handleCancel = useCallback(() => {
    if (
      jobId &&
      (jobStatus?.status === 'IN_PROGRESS' || jobStatus?.status === 'PENDING')
    ) {
      cancelMutation.mutate(jobId);
    }
  }, [jobId, jobStatus?.status, cancelMutation]);

  const handleClose = useCallback(() => {
    if (jobStatus?.status === 'COMPLETED') {
      onSuccess?.();
    }
    onClose();
  }, [jobStatus?.status, onSuccess, onClose]);

  // Computed values
  const isJobDone = useMemo(() => {
    return (
      jobStatus?.status === 'COMPLETED' ||
      jobStatus?.status === 'FAILED' ||
      jobStatus?.status === 'CANCELLED' ||
      isPollingTimedOut
    );
  }, [jobStatus?.status, isPollingTimedOut]);

  const progressPercentage = useMemo(() => {
    if (!jobStatus || jobStatus.totalCount === 0) return 0;
    return Math.round((jobStatus.processedCount / jobStatus.totalCount) * 100);
  }, [jobStatus]);

  const canProceed = useMemo(() => {
    if (currentStep === 'filters') {
      return includeSignedDocuments || includeUnsignedDocuments;
    }
    if (currentStep === 'students') {
      // Can proceed if "all" is selected (with students available), or if at least one student is selected
      return (
        (selectionMode === 'all' && studentOptions.length > 0) ||
        selectedStudentIds.length > 0
      );
    }
    if (currentStep === 'preview') {
      return previewData && previewData.totalStudents > 0;
    }
    return false;
  }, [
    currentStep,
    includeSignedDocuments,
    includeUnsignedDocuments,
    selectionMode,
    selectedStudentIds.length,
    studentOptions.length,
    previewData,
  ]);

  // =============================================================================
  // Render Functions
  // =============================================================================

  const renderFiltersStep = () => (
    <div className="space-y-6">
      {/* Description */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-start gap-3">
          <PiFileBold className="mt-0.5 h-5 w-5 text-primary" />
          <div>
            <Text className="font-medium text-gray-900">
              {t('table.documentTemplates.bulkRegenerate.templateInfo')}
            </Text>
            <Text className="mt-1 text-sm text-gray-600">
              {template.name} (v{template.version})
            </Text>
          </div>
        </div>
      </div>

      {/* Filter Options */}
      <div className="space-y-4">
        <Text className="font-medium text-gray-900">
          {t('table.documentTemplates.bulkRegenerate.selectDocuments')}
        </Text>

        <div className="space-y-3">
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50">
            <CheckboxComponent
              checked={includeUnsignedDocuments}
              onChange={() =>
                setIncludeUnsignedDocuments(!includeUnsignedDocuments)
              }
              className="mt-0.5"
            />
            <div className="flex-1">
              <Text className="font-medium text-gray-900">
                {t('table.documentTemplates.bulkRegenerate.includeUnsigned')}
              </Text>
              <Text className="mt-0.5 text-sm text-gray-500">
                {t(
                  'table.documentTemplates.bulkRegenerate.includeUnsignedDesc'
                )}
              </Text>
            </div>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50">
            <CheckboxComponent
              checked={includeSignedDocuments}
              onChange={() =>
                setIncludeSignedDocuments(!includeSignedDocuments)
              }
              className="mt-0.5"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Text className="font-medium text-gray-900">
                  {t('table.documentTemplates.bulkRegenerate.includeSigned')}
                </Text>
                <PiSignatureBold className="h-4 w-4 text-orange-500" />
              </div>
              <Text className="mt-0.5 text-sm text-gray-500">
                {t('table.documentTemplates.bulkRegenerate.includeSignedDesc')}
              </Text>
            </div>
          </label>
        </div>

        {includeSignedDocuments && (
          <div className="flex items-start gap-2 rounded-lg border border-orange-200 bg-orange-50 p-3">
            <PiWarningBold className="mt-0.5 h-5 w-5 text-orange-600" />
            <Text className="text-sm text-orange-800">
              {t('table.documentTemplates.bulkRegenerate.signedWarning')}
            </Text>
          </div>
        )}
      </div>
    </div>
  );

  const renderStudentsStep = () => (
    <div className="space-y-6">
      {/* Selection Mode */}
      <div className="space-y-4">
        <Text className="font-medium text-gray-900">
          {t('table.documentTemplates.bulkRegenerate.selectStudentsTitle')}
        </Text>

        <RadioGroup
          value={selectionMode}
          setValue={(value) => {
            setSelectionMode(value as SelectionMode);
            if (value === 'all') {
              setSelectedStudentIds([]);
            }
          }}
          className="space-y-3"
        >
          <AdvancedRadio
            name="selectionMode"
            value="all"
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors',
              selectionMode === 'all'
                ? 'border-primary bg-primary/5'
                : 'border-gray-200 hover:bg-gray-50'
            )}
          >
            <div className="flex-1">
              <Text className="font-medium text-gray-900">
                {t('table.documentTemplates.bulkRegenerate.allStudents')}
              </Text>
              <Text className="mt-0.5 text-sm text-gray-500">
                {t('table.documentTemplates.bulkRegenerate.allStudentsDesc', {
                  count: studentOptions.length,
                })}
              </Text>
            </div>
          </AdvancedRadio>

          <AdvancedRadio
            name="selectionMode"
            value="specific"
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors',
              selectionMode === 'specific'
                ? 'border-primary bg-primary/5'
                : 'border-gray-200 hover:bg-gray-50'
            )}
          >
            <div className="flex-1">
              <Text className="font-medium text-gray-900">
                {t('table.documentTemplates.bulkRegenerate.specificStudents')}
              </Text>
              <Text className="mt-0.5 text-sm text-gray-500">
                {t(
                  'table.documentTemplates.bulkRegenerate.specificStudentsDesc'
                )}
              </Text>
            </div>
          </AdvancedRadio>
        </RadioGroup>
      </div>

      {/* Student Picker (only shown when specific mode is selected) */}
      {selectionMode === 'specific' && (
        <div className="space-y-4">
          <MultiSelect
            label={t(
              'table.documentTemplates.bulkRegenerate.selectStudentsLabel'
            )}
            placeholder={t(
              'table.documentTemplates.bulkRegenerate.searchStudents'
            )}
            options={studentOptions}
            value={selectedStudentIds}
            onChange={(values) => setSelectedStudentIds(values as string[])}
            isLoading={studentsQuery.isLoading}
            searchable
            multiple
            withCheckbox
            withChips
            clearable
            disablePortal
            className="w-full"
          />
          {selectedStudentIds.length > 0 && (
            <Text className="text-sm text-gray-500">
              {t('table.documentTemplates.bulkRegenerate.studentsSelected', {
                count: selectedStudentIds.length,
              })}
            </Text>
          )}
        </div>
      )}

      {/* Loading state */}
      {studentsQuery.isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader size="lg" />
        </div>
      )}

      {/* Error state */}
      {studentsQuery.isError && (
        <div className="flex flex-col items-center justify-center py-8">
          <PiUsersBold className="h-8 w-8 text-gray-300" />
          <Text className="mt-2 text-sm text-red-500">
            {t('table.documentTemplates.bulkRegenerate.fetchStudentsFailed')}
          </Text>
        </div>
      )}
    </div>
  );

  const renderPreviewStep = () => (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center gap-2">
            <PiUsersBold className="h-5 w-5 text-primary" />
            <Text className="font-medium text-gray-900">
              {t('table.documentTemplates.bulkRegenerate.affectedStudents')}
            </Text>
          </div>
          <Text className="mt-2 text-2xl font-bold text-primary">
            {previewData?.totalStudents || 0}
          </Text>
        </div>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center gap-2">
            <PiFileBold className="h-5 w-5 text-primary" />
            <Text className="font-medium text-gray-900">
              {t('table.documentTemplates.bulkRegenerate.template')}
            </Text>
          </div>
          <Text className="mt-2 text-sm font-medium text-gray-700">
            {previewData?.templateName}
          </Text>
          <Text className="text-xs text-gray-500">
            v{previewData?.templateVersion}
          </Text>
        </div>
      </div>

      {/* Student List */}
      {previewData && previewData.students.length > 0 && (
        <div>
          <Text className="mb-2 font-medium text-gray-900">
            {t('table.documentTemplates.bulkRegenerate.studentList')}
          </Text>
          <div className="max-h-60 overflow-y-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                    {t('table.documentTemplates.bulkRegenerate.studentName')}
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                    {t('table.documentTemplates.bulkRegenerate.currentStatus')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-gray-0">
                {previewData.students.map((student) => (
                  <tr key={student.id}>
                    <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-900">
                      {student.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-sm">
                      {student.currentDocumentStatus ? (
                        <Badge
                          variant="outline"
                          color={
                            student.currentDocumentStatus === 'SIGNED' ||
                            student.currentDocumentStatus === 'COMPLETED'
                              ? 'success'
                              : 'info'
                          }
                          size="sm"
                        >
                          {student.currentDocumentStatus}
                        </Badge>
                      ) : (
                        <Badge variant="outline" color="DEFAULT" size="sm">
                          {t(
                            'table.documentTemplates.bulkRegenerate.noDocument'
                          )}
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {previewData?.totalStudents === 0 && (
        <div className="flex flex-col items-center justify-center py-8">
          <PiUsersBold className="h-12 w-12 text-gray-300" />
          <Text className="mt-2 text-gray-500">
            {t('table.documentTemplates.bulkRegenerate.noStudentsMatch')}
          </Text>
        </div>
      )}
    </div>
  );

  const renderProgressStep = () => (
    <div className="space-y-6">
      {/* Status Badge */}
      <div className="flex items-center justify-center">
        {jobStatus?.status === 'PENDING' && (
          <Badge color="info" size="lg" className="gap-2">
            <PiSpinnerGapBold className="h-4 w-4 animate-spin" />
            {t('table.documentTemplates.bulkRegenerate.pending')}
          </Badge>
        )}
        {jobStatus?.status === 'IN_PROGRESS' && (
          <Badge color="primary" size="lg" className="gap-2">
            <PiSpinnerGapBold className="h-4 w-4 animate-spin" />
            {t('table.documentTemplates.bulkRegenerate.inProgress')}
          </Badge>
        )}
        {jobStatus?.status === 'COMPLETED' && (
          <Badge color="success" size="lg" className="gap-2">
            <PiCheckCircleBold className="h-4 w-4" />
            {t('table.documentTemplates.bulkRegenerate.completed')}
          </Badge>
        )}
        {jobStatus?.status === 'FAILED' && (
          <Badge color="danger" size="lg" className="gap-2">
            <PiXCircleBold className="h-4 w-4" />
            {t('table.documentTemplates.bulkRegenerate.failed')}
          </Badge>
        )}
        {jobStatus?.status === 'CANCELLED' && (
          <Badge color="warning" size="lg" className="gap-2">
            <PiWarningBold className="h-4 w-4" />
            {t('table.documentTemplates.bulkRegenerate.cancelledStatus')}
          </Badge>
        )}
        {isPollingTimedOut &&
          jobStatus?.status !== 'COMPLETED' &&
          jobStatus?.status !== 'FAILED' &&
          jobStatus?.status !== 'CANCELLED' && (
            <Badge color="warning" size="lg" className="gap-2">
              <PiWarningBold className="h-4 w-4" />
              {t('table.documentTemplates.bulkRegenerate.timedOut')}
            </Badge>
          )}
      </div>

      {/* Timeout Warning */}
      {isPollingTimedOut &&
        jobStatus?.status !== 'COMPLETED' &&
        jobStatus?.status !== 'FAILED' &&
        jobStatus?.status !== 'CANCELLED' && (
          <div className="flex items-start gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
            <PiWarningBold className="mt-0.5 h-5 w-5 text-orange-600" />
            <Text className="text-sm text-gray-700">
              {t('table.documentTemplates.bulkRegenerate.timeoutMessage')}
            </Text>
          </div>
        )}

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>
            {t('table.documentTemplates.bulkRegenerate.processed', {
              processed: jobStatus?.processedCount || 0,
              total: jobStatus?.totalCount || 0,
            })}
          </span>
          <span>{progressPercentage}%</span>
        </div>
        <Progressbar
          value={progressPercentage}
          size="DEFAULT"
          color={
            jobStatus?.status === 'COMPLETED'
              ? 'success'
              : jobStatus?.status === 'FAILED'
              ? 'danger'
              : 'primary'
          }
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-center">
          <Text className="text-2xl font-bold text-gray-900">
            {jobStatus?.totalCount || 0}
          </Text>
          <Text className="text-xs text-gray-500">
            {t('table.documentTemplates.bulkRegenerate.total')}
          </Text>
        </div>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-center">
          <div className="flex items-center justify-center gap-2">
            <PiCheckCircleBold className="h-5 w-5 text-green-600" />
            <Text className="text-2xl font-bold text-gray-900">
              {jobStatus?.successCount || 0}
            </Text>
          </div>
          <Text className="text-xs text-gray-500">
            {t('table.documentTemplates.bulkRegenerate.success')}
          </Text>
        </div>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-center">
          <div className="flex items-center justify-center gap-2">
            <PiXCircleBold className="h-5 w-5 text-red-600" />
            <Text className="text-2xl font-bold text-gray-900">
              {jobStatus?.errorCount || 0}
            </Text>
          </div>
          <Text className="text-xs text-gray-500">
            {t('table.documentTemplates.bulkRegenerate.errors')}
          </Text>
        </div>
      </div>

      {/* Error Details */}
      {jobStatus?.errorDetails && jobStatus.errorDetails.length > 0 && (
        <div>
          <div className="mb-2 flex items-center gap-2">
            <PiXCircleBold className="h-4 w-4 text-red-600" />
            <Text className="font-medium text-gray-900">
              {t('table.documentTemplates.bulkRegenerate.errorDetails')}
            </Text>
          </div>
          <div className="max-h-40 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-3">
            {jobStatus.errorDetails.map((error, index) => (
              <div key={index} className="mb-2 last:mb-0">
                <Text className="text-sm font-medium text-gray-900">
                  {error.studentName}
                </Text>
                <Text className="text-xs text-gray-500">{error.error}</Text>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // =============================================================================
  // Main Render
  // =============================================================================

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <PiFileBold className="h-5 w-5 text-primary" />
          </div>
          <div>
            <Title as="h4" className="text-lg font-semibold">
              {t('table.documentTemplates.bulkRegenerate.title')}
            </Title>
            <Text className="text-sm text-gray-500">
              {currentStep === 'filters' &&
                t('table.documentTemplates.bulkRegenerate.step1')}
              {currentStep === 'students' &&
                t('table.documentTemplates.bulkRegenerate.step2')}
              {currentStep === 'preview' &&
                t('table.documentTemplates.bulkRegenerate.step3')}
              {currentStep === 'progress' &&
                t('table.documentTemplates.bulkRegenerate.step4')}
            </Text>
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="min-h-[300px]">
        {currentStep === 'filters' && renderFiltersStep()}
        {currentStep === 'students' && renderStudentsStep()}
        {currentStep === 'preview' && renderPreviewStep()}
        {currentStep === 'progress' && renderProgressStep()}

        {/* Loading overlay for mutations */}
        {(previewMutation.isPending || startMutation.isPending) && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-0/80">
            <Loader size="lg" />
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 flex justify-between border-t border-gray-200 pt-4">
        <div>
          {(currentStep === 'students' || currentStep === 'preview') && (
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={previewMutation.isPending || startMutation.isPending}
            >
              <PiArrowLeftBold className="mr-2 h-4 w-4" />
              {t('table.documentTemplates.bulkRegenerate.back')}
            </Button>
          )}
        </div>

        <div className="flex gap-3">
          {currentStep !== 'progress' && (
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={previewMutation.isPending || startMutation.isPending}
            >
              {t('table.documentTemplates.form.cancel')}
            </Button>
          )}

          {currentStep === 'filters' && (
            <Button
              type="button"
              color="primary"
              onClick={handleNext}
              disabled={!canProceed || studentsQuery.isLoading}
              isLoading={studentsQuery.isLoading}
            >
              {t('table.documentTemplates.bulkRegenerate.next')}
              <PiArrowRightBold className="ml-2 h-4 w-4" />
            </Button>
          )}

          {currentStep === 'students' && (
            <Button
              type="button"
              color="primary"
              onClick={handleNext}
              disabled={!canProceed || previewMutation.isPending}
              isLoading={previewMutation.isPending}
            >
              {t('table.documentTemplates.bulkRegenerate.preview')}
              <PiArrowRightBold className="ml-2 h-4 w-4" />
            </Button>
          )}

          {currentStep === 'preview' && (
            <Button
              type="button"
              color="primary"
              onClick={handleNext}
              disabled={!canProceed || startMutation.isPending}
              isLoading={startMutation.isPending}
            >
              {t('table.documentTemplates.bulkRegenerate.startRegeneration')}
              <PiArrowRightBold className="ml-2 h-4 w-4" />
            </Button>
          )}

          {currentStep === 'progress' && !isJobDone && (
            <Button
              type="button"
              color="danger"
              variant="outline"
              onClick={handleCancel}
              disabled={cancelMutation.isPending}
              isLoading={cancelMutation.isPending}
            >
              {t('table.documentTemplates.bulkRegenerate.cancel')}
            </Button>
          )}

          {currentStep === 'progress' && isJobDone && (
            <Button type="button" color="primary" onClick={handleClose}>
              {t('table.documentTemplates.bulkRegenerate.close')}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
