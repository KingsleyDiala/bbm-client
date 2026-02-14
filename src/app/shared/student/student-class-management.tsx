'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  PiPlus,
  PiTrash,
  PiWarning,
  PiX,
  PiCheckCircle,
  PiIdentificationCard,
  PiClock,
  PiPencilSimple,
  PiShieldCheck,
  PiProhibit,
  PiArrowClockwise,
  PiFileImage,
} from 'react-icons/pi';
import {
  useCommonTranslation,
  useFormsTranslation,
} from '@/hooks/use-translation';
import cn from '@/utils/class-names';
import type { TStudent } from 'store/fs-manager/types';
import toast from 'react-hot-toast';
import WarningModal from '@/components/modal/warning-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import useClassStore from 'store/fs-manager/master-data/class-store';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import studentClassApi, {
  type StudentClassWithProgress,
  type ExistingLicense,
  type CreateExistingLicensePayload,
  type UpdateExistingLicensePayload,
  type ValidateForClassData,
} from '@/data/api/fs-manager/student-class-api';
import { fetchClasses } from '@/data/api/fs-manager/stammdaten-api';
import { Loader } from '@/components/ui/loader';
import { getLocalizedTrainingType } from '@/utils/translation-helpers';
import { formatDate } from '@/utils/format-date';
import { Tooltip } from '@/components/ui/tooltip';
import { useAuth } from '@/hooks/use-auth';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';
import {
  ClassValidationResultsCard,
  ExistingLicenseFormModal,
  RejectLicenseModal,
  ProofDocumentViewer,
} from './components';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { PiShieldWarning } from 'react-icons/pi';

const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

const ConfirmationModal = dynamic(() => import('@/components/alert'), {
  ssr: false,
});

interface StudentClassManagementProps {
  student: TStudent;
  onClose?: () => void;
  onUpdate?: () => void;
}

export default function StudentClassManagement({
  student,
  onClose,
  onUpdate,
}: StudentClassManagementProps) {
  const { t } = useCommonTranslation();
  const { t: tForms } = useFormsTranslation();
  const { openModal, closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const classStore = useClassStore();
  const queryClient = useQueryClient();

  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [validationResults, setValidationResults] = useState<
    Array<{
      classId: string;
      className: string;
      validation: ValidateForClassData;
    }>
  >([]);

  // Fetch classes from API if store is empty
  const { data: classesFromApi } = useQuery({
    queryKey: ['all-classes'],
    queryFn: async () => {
      const response = await fetchClasses();
      return response.data;
    },
    enabled: classStore.classes.length === 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Use store classes if available, otherwise use fetched classes
  const allClasses = useMemo(() => {
    if (classStore.classes.length > 0) {
      return classStore.classes;
    }
    return classesFromApi ?? [];
  }, [classStore.classes, classesFromApi]);

  // Fetch student classes from API
  const { data: studentClassesResponse, isLoading } = useQuery({
    queryKey: ['student-classes', student.id],
    queryFn: () => studentClassApi.getStudentClasses(student.id),
    enabled: !!student.id,
  });

  const studentClassesArray = useMemo((): StudentClassWithProgress[] => {
    const classes = studentClassesResponse?.data?.classes;
    return Array.isArray(classes) ? classes : [];
  }, [studentClassesResponse]);

  const existingLicenses = useMemo((): ExistingLicense[] => {
    const licenses = studentClassesResponse?.data?.existing_licenses;
    return Array.isArray(licenses) ? licenses : [];
  }, [studentClassesResponse]);

  // Validation mutation - validates each selected class using the student's database records
  const validationMutation = useMutation({
    mutationFn: async (classIds: string[]) => {
      // Validate each class in parallel
      const results = await Promise.all(
        classIds.map(async (classId) => {
          const response = await studentClassApi.validateForClass(
            student.id,
            classId
          );
          const classInfo = allClasses.find((c) => c.id === classId);
          return {
            classId,
            className: classInfo?.name || classId,
            validation: response.data,
          };
        })
      );
      return results;
    },
    onSuccess: (data) => {
      setValidationResults(data);
    },
    onError: () => {
      setValidationResults([]);
    },
  });

  // Check eligibility when classes are selected
  const handleClassSelection = useCallback(
    (value: string[]) => {
      setSelectedClassIds(value);
      if (value.length > 0) {
        validationMutation.mutate(value);
      } else {
        setValidationResults([]);
      }
    },
    [validationMutation]
  );

  // Determine if submission should be disabled (invalid or has warnings)
  const isIneligible = useMemo(() => {
    if (validationResults.length === 0) return false;
    return validationResults.some(
      (r) => !r.validation.isValid || r.validation.warnings.length > 0
    );
  }, [validationResults]);

  // Assign classes mutation
  const assignMutation = useMutation({
    mutationFn: (classIds: string[]) =>
      studentClassApi.assignClasses(student.id, {
        classIds,
        generateDocuments: true,
      }),
    onSuccess: async (response) => {
      const result = response?.data;
      if (result?.warnings && result.warnings.length > 0) {
        setWarnings(result.warnings);
        setShowWarningModal(true);
      }
      // Invalidate the correct query key to refresh the list
      await queryClient.invalidateQueries({
        queryKey: ['student-classes', student.id],
      });
      setSelectedClassIds([]);
      setValidationResults([]);
      toast.success(t('success'));
      onUpdate?.();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || error?.message || t('error');
      showError(message, {
        title: t('error'),
      });
    },
  });

  // Remove class mutation
  const removeMutation = useMutation({
    mutationFn: (classId: string) =>
      studentClassApi.removeClass(student.id, classId, {
        archiveDocuments: true,
      }),
    onSuccess: async (response, classId) => {
      const result = response?.data;
      if (result?.warnings && result.warnings.length > 0) {
        setWarnings(result.warnings);
        setShowWarningModal(true);
      }
      // Remove the class from the cache immediately for instant UI update
      queryClient.setQueryData<typeof studentClassesResponse>(
        ['student-classes', student.id],
        (oldData) => {
          if (!oldData?.data?.classes) return oldData!;
          return {
            ...oldData,
            data: {
              ...oldData.data,
              classes: oldData.data.classes.filter(
                (c: StudentClassWithProgress) => c.id !== classId
              ),
            },
          };
        }
      );
      // Invalidate to ensure data is fresh before showing success
      await queryClient.invalidateQueries({
        queryKey: ['student-classes', student.id],
      });
      toast.success(t('success'));
      onUpdate?.();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || error?.message || t('error');
      showError(message, {
        title: t('error'),
      });
    },
  });

  // Create existing license mutation
  const createLicenseMutation = useMutation({
    mutationFn: (payload: CreateExistingLicensePayload) =>
      studentClassApi.createExistingLicense(student.id, payload),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ['student-classes', student.id],
      });
      const message = response?.message || t('success');
      toast.success(message);
      closeModal();
      onUpdate?.();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || error?.message || t('error');
      showError(message, {
        title: t('error'),
      });
    },
  });

  // Update existing license mutation
  const updateLicenseMutation = useMutation({
    mutationFn: ({
      licenseId,
      payload,
    }: {
      licenseId: string;
      payload: UpdateExistingLicensePayload;
    }) => studentClassApi.updateExistingLicense(student.id, licenseId, payload),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ['student-classes', student.id],
      });
      const message = response?.message || t('success');
      toast.success(message);
      closeModal();
      onUpdate?.();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || error?.message || t('error');
      showError(message, {
        title: t('error'),
      });
    },
  });

  // Delete existing license mutation
  const deleteLicenseMutation = useMutation({
    mutationFn: (licenseId: string) =>
      studentClassApi.deleteExistingLicense(student.id, licenseId),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ['student-classes', student.id],
      });
      const message = response?.message || t('success');
      toast.success(message);
      closeModal();
      onUpdate?.();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || error?.message || t('error');
      showError(message, {
        title: t('error'),
      });
    },
  });

  // Verify existing license mutation
  const verifyLicenseMutation = useMutation({
    mutationFn: (licenseId: string) =>
      studentClassApi.verifyExistingLicense(student.id, licenseId),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ['student-classes', student.id],
      });
      const message = response?.message || t('success');
      toast.success(message);
      closeModal();
      onUpdate?.();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || error?.message || t('error');
      showError(message, {
        title: t('error'),
      });
    },
  });

  // Reject existing license mutation
  const rejectLicenseMutation = useMutation({
    mutationFn: ({
      licenseId,
      reason,
    }: {
      licenseId: string;
      reason: string;
    }) => studentClassApi.rejectExistingLicense(student.id, licenseId, reason),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ['student-classes', student.id],
      });
      const message = response?.message || t('success');
      toast.success(message);
      closeModal();
      onUpdate?.();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || error?.message || t('error');
      showError(message, {
        title: t('error'),
      });
    },
  });

  // Get available classes (not already assigned to student and not existing licenses)
  const availableClasses = useMemo(() => {
    const assignedIds = studentClassesArray.map((c) => c.id);
    const existingLicenseClassIds = existingLicenses.map((l) => l.class.id);
    return allClasses.filter(
      (cls) =>
        cls.is_active &&
        !assignedIds.includes(cls.id) &&
        !existingLicenseClassIds.includes(cls.id)
    );
  }, [allClasses, studentClassesArray, existingLicenses]);

  const classOptions = availableClasses.map((cls) => ({
    value: cls.id,
    name: cls.name,
    label: cls.name,
    key: cls.id,
    ...(cls.category && { category: cls.category }),
  }));

  const handleAssignClasses = useCallback(() => {
    if (selectedClassIds.length === 0) {
      showError(
        t('forms.validation.selectAtLeastOne', {
          field: t('forms.labels.class'),
        }),
        {
          title: t('error'),
        }
      );
      return;
    }
    assignMutation.mutate(selectedClassIds);
  }, [selectedClassIds, assignMutation, t, showError]);

  const handleRemoveClass = useCallback(
    (classId: string, className: string) => {
      openModal(
        <ConfirmationModal
          title={t('dialogs.titles.removeClass')}
          description={t('dialogs.confirmations.removeClass', {
            className,
            studentName: `${student.first_name} ${student.last_name}`,
          })}
          actionButton={{
            isLoading: removeMutation.isPending,
            label: t('dialogs.buttons.remove'),
            onClick: async () => {
              await removeMutation.mutateAsync(classId);
              closeModal();
            },
            variant: 'solid',
            color: 'danger',
          }}
          cancelButton={{
            label: t('dialogs.buttons.cancel'),
            onClick: closeModal,
            variant: 'outline',
          }}
        />
      );
    },
    [openModal, closeModal, removeMutation, t, student]
  );

  // RBAC permissions - use entity permissions instead of role-based checks
  const { canUpdate, isLoading: isLoadingPermissions } =
    useEntityPermissions('students');

  // Get auth context for admin-only actions (verify/reject still needs admin role)
  const { isRole } = useAuth();
  const canManageLicenses = canUpdate && isRole.anyAdmin();

  // Get available classes for new license (excluding existing ones)
  const availableLicenseClasses = useMemo(() => {
    const existingLicenseClassIds = existingLicenses.map((l) => l.class.id);
    const assignedClassIds = studentClassesArray.map((c) => c.id);
    return allClasses.filter(
      (cls) =>
        cls.is_active &&
        !existingLicenseClassIds.includes(cls.id) &&
        !assignedClassIds.includes(cls.id)
    );
  }, [allClasses, existingLicenses, studentClassesArray]);

  const licenseClassOptions = availableLicenseClasses.map((cls) => ({
    value: cls.id,
    name: cls.name,
    label: cls.name,
    key: cls.id,
    ...(cls.category && { category: cls.category }),
  }));

  // Handler to open add license modal
  const handleAddLicense = useCallback(() => {
    openModal(
      <ExistingLicenseFormModal
        studentName={`${student.first_name} ${student.last_name}`}
        classOptions={licenseClassOptions}
        onSubmit={async (data) => {
          await createLicenseMutation.mutateAsync(data);
        }}
        onClose={closeModal}
      />,
      { size: 'xl' }
    );
  }, [
    openModal,
    closeModal,
    student,
    licenseClassOptions,
    createLicenseMutation,
  ]);

  // Handler to re-submit a rejected license (uses CREATE endpoint, not UPDATE)
  // The backend will detect the existing rejected license and update it
  const handleResubmitLicense = useCallback(
    (license: ExistingLicense) => {
      // Build class options including the current license's class for re-submission
      const resubmitClassOptions = [
        {
          value: license.class_id,
          name: license.class.name,
          label: license.class.name,
          key: license.class_id,
          ...(license.class.category && { category: license.class.category }),
        },
      ];

      openModal(
        <ExistingLicenseFormModal
          studentName={`${student.first_name} ${student.last_name}`}
          classOptions={resubmitClassOptions}
          license={license}
          isResubmit
          onSubmit={async (data) => {
            await createLicenseMutation.mutateAsync(data);
          }}
          onClose={closeModal}
        />,
        { size: 'xl' }
      );
    },
    [openModal, closeModal, student, createLicenseMutation]
  );

  // Handler to open edit license modal
  const handleEditLicense = useCallback(
    (license: ExistingLicense) => {
      openModal(
        <ExistingLicenseFormModal
          studentName={`${student.first_name} ${student.last_name}`}
          classOptions={licenseClassOptions}
          license={license}
          onSubmit={async (data) => {
            await updateLicenseMutation.mutateAsync({
              licenseId: license.id,
              payload: data,
            });
          }}
          onClose={closeModal}
        />,
        { size: 'xl' }
      );
    },
    [openModal, closeModal, student, licenseClassOptions, updateLicenseMutation]
  );

  // Handler to delete license
  const handleDeleteLicense = useCallback(
    (license: ExistingLicense) => {
      openModal(
        <ConfirmationModal
          title={t('dialogs.titles.deleteLicense')}
          description={t('dialogs.confirmations.deleteLicense', {
            className: license.class.name,
            studentName: `${student.first_name} ${student.last_name}`,
          })}
          actionButton={{
            isLoading: deleteLicenseMutation.isPending,
            label: t('dialogs.buttons.delete'),
            onClick: async () => {
              await deleteLicenseMutation.mutateAsync(license.id);
            },
            variant: 'solid',
            color: 'danger',
          }}
          cancelButton={{
            label: t('dialogs.buttons.cancel'),
            onClick: closeModal,
            variant: 'outline',
          }}
        />
      );
    },
    [openModal, closeModal, deleteLicenseMutation, t, student]
  );

  // Handler to verify license (admin only)
  const handleVerifyLicense = useCallback(
    (license: ExistingLicense) => {
      openModal(
        <ConfirmationModal
          title={t('studentClassManagement.verifyLicense')}
          description={t('studentClassManagement.confirmVerify', {
            className: license.class.name,
            studentName: `${student.first_name} ${student.last_name}`,
          })}
          actionButton={{
            isLoading: verifyLicenseMutation.isPending,
            label: t('dialogs.buttons.verify'),
            onClick: async () => {
              await verifyLicenseMutation.mutateAsync(license.id);
            },
            variant: 'solid',
            color: 'success',
          }}
          cancelButton={{
            label: t('dialogs.buttons.cancel'),
            onClick: closeModal,
            variant: 'outline',
          }}
        />
      );
    },
    [openModal, closeModal, verifyLicenseMutation, t, student]
  );

  // Handler to reject license (admin only)
  const handleRejectLicense = useCallback(
    (license: ExistingLicense) => {
      openModal(
        <RejectLicenseModal
          license={license}
          studentName={`${student.first_name} ${student.last_name}`}
          onSubmit={async (reason) => {
            await rejectLicenseMutation.mutateAsync({
              licenseId: license.id,
              reason,
            });
          }}
          onClose={closeModal}
        />,
        { size: 'md' }
      );
    },
    [openModal, closeModal, rejectLicenseMutation, student]
  );

  // Handler to view proof document with signed URL
  const handleViewProofDocument = useCallback(
    (license: ExistingLicense) => {
      if (!license.file_id || !license.file) {
        showError(t('studentClassManagement.errors.fileNotFound'), {
          title: t('error'),
        });
        return;
      }

      openModal(
        <ProofDocumentViewer
          fileId={license.file_id}
          file={{
            original_name: license.file.original_name,
            type: license.file.type,
          }}
        />,
        { size: '4xl', isDismissible: true }
      );
    },
    [openModal, t, showError]
  );

  const isMutating =
    assignMutation.isPending ||
    removeMutation.isPending ||
    createLicenseMutation.isPending ||
    updateLicenseMutation.isPending ||
    deleteLicenseMutation.isPending ||
    verifyLicenseMutation.isPending ||
    rejectLicenseMutation.isPending ||
    validationMutation.isPending;

  // Loading state for permissions
  if (isLoadingPermissions) {
    return (
      <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 rounded-2xl p-6 text-center">
        <Loader size="lg" />
        <p className="text-gray-600">{t('loading')}</p>
      </div>
    );
  }

  // RBAC guard - show permission denied message if user lacks update permission
  if (!canUpdate) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl p-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <PiShieldWarning className="h-8 w-8 text-red-600" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          {t('permissions.accessDenied')}
        </h3>
        <p className="mb-6 max-w-md text-sm text-gray-500">
          {t('permissions.noUpdatePermission')}
        </p>
        {onClose && (
          <Button variant="outline" onClick={onClose}>
            {t('dialogs.buttons.close')}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-2">
        <h2 className="text-xl font-semibold text-gray-900 ">
          {t('forms.labels.class')} - {student.first_name} {student.last_name}
        </h2>
        {onClose && (
          <Button variant="text" onClick={onClose} className="p-2">
            <PiX className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Content */}
      <SimpleBar className="max-h-[calc(100vh-200px)] flex-1 pt-5">
        <div className="space-y-6 pr-2">
          {/* Add Classes Section */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:bg-gray-30">
            <h3 className="mb-4 text-lg font-semibold text-gray-900 ">
              {t('forms.buttons.add')} {t('forms.labels.class')}
            </h3>

            <div className="space-y-4">
              <MultiSelect
                options={classOptions}
                label={t('forms.labels.class')}
                value={selectedClassIds}
                multiple={true}
                withCheckbox={true}
                withChips={true}
                onChange={(value) => handleClassSelection(value as string[])}
                withSection
                searchable
                clearable
                placeholder={t('search')}
                disabled={isMutating}
                disablePortal
              />

              {/* Eligibility Validation Results */}
              <AnimatePresence mode="wait">
                {validationMutation.isPending && (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center gap-2"
                  >
                    <Loader size="sm" />
                    <span className="text-sm text-gray-500">
                      {tForms('studentRegistration.eligibility.checking')}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                {validationResults.length > 0 &&
                  !validationMutation.isPending && (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                    >
                      <ClassValidationResultsCard results={validationResults} />
                    </motion.div>
                  )}
              </AnimatePresence>

              <Button
                onClick={handleAssignClasses}
                disabled={
                  selectedClassIds.length === 0 || isMutating || isIneligible
                }
                isLoading={assignMutation.isPending}
                className="w-full sm:w-auto"
                color="primary"
              >
                <PiPlus className="mr-2 h-4 w-4" />
                {t('forms.buttons.assign')} {t('forms.labels.class')}
              </Button>
            </div>
          </div>

          {/* Assigned Classes List */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:bg-gray-30">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">
              {t('forms.labels.class')} ({studentClassesArray.length})
            </h3>

            {isLoading ? (
              <div className="flex max-h-10 items-center justify-center py-8">
                <Loader size="lg" />
              </div>
            ) : studentClassesArray.length > 0 ? (
              <SimpleBar className="max-h-[300px]">
                <div className="space-y-3 pr-2">
                  <AnimatePresence mode="popLayout">
                    {studentClassesArray.map((classItem) => (
                      <motion.div
                        key={classItem.id}
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{
                          opacity: 0,
                          x: 100,
                          scale: 0.95,
                          transition: {
                            duration: 0.3,
                            ease: 'easeInOut',
                          },
                        }}
                        transition={{
                          duration: 0.3,
                          ease: 'easeOut',
                        }}
                        layout
                        className={cn(
                          'flex items-center justify-between rounded-lg border border-gray-200 p-4'
                        )}
                      >
                        <div className="flex-1 pr-2">
                          <div className="flex items-center gap-3">
                            <h4 className="font-medium text-gray-900 ">
                              {classItem.name}
                            </h4>
                            {classItem.category && (
                              <Badge variant="flat" color="info">
                                {classItem.category}
                              </Badge>
                            )}
                          </div>
                          {classItem.training_progress &&
                            classItem.training_progress.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-2">
                                {classItem.training_progress.map((progress) => (
                                  <span
                                    key={progress.id}
                                    className="text-xs text-gray-500"
                                  >
                                    {getLocalizedTrainingType(progress.type, t)}
                                    : {progress.completed_hours}/
                                    {progress.mandatory_hours}h
                                  </span>
                                ))}
                              </div>
                            )}
                        </div>

                        {studentClassesArray.length > 1 && (
                          <Button
                            variant="outline"
                            color="danger"
                            size="sm"
                            disabled={isMutating}
                            onClick={() =>
                              handleRemoveClass(classItem.id, classItem.name)
                            }
                          >
                            <PiTrash className="h-4 w-4" />
                          </Button>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </SimpleBar>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-8 text-center text-gray-500"
              >
                <PiWarning className="mx-auto mb-2 h-12 w-12 opacity-50" />
                <p>{t('noData')}</p>
              </motion.div>
            )}
          </div>

          {/* Existing Licenses Section */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:bg-gray-30">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PiIdentificationCard className="h-5 w-5 text-gray-500" />
                <h3 className="text-lg font-semibold text-gray-700">
                  {t('studentClassManagement.existingLicenses')} (
                  {existingLicenses.length})
                </h3>
              </div>
              <Button
                color="primary"
                variant="outline"
                size="sm"
                onClick={handleAddLicense}
                disabled={isMutating || licenseClassOptions.length === 0}
              >
                <PiPlus className="mr-1 h-4 w-4" />
                {t('forms.buttons.add')}
              </Button>
            </div>

            {existingLicenses.length > 0 ? (
              <SimpleBar className="max-h-[300px]">
                <div className="space-y-3 pr-2">
                  <AnimatePresence mode="popLayout">
                    {existingLicenses.map((license) => (
                      <motion.div
                        key={license.id}
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{
                          opacity: 0,
                          x: 100,
                          scale: 0.95,
                          transition: { duration: 0.3, ease: 'easeInOut' },
                        }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        layout
                        className="flex items-center justify-between rounded-lg border border-gray-300 bg-gray-30 px-4 py-3"
                      >
                        <div className="flex flex-1 flex-col">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-gray-800">
                              {license.class.name}
                            </span>
                            {license.class.category && (
                              <Badge variant="flat" color="secondary" size="sm">
                                {license.class.category}
                              </Badge>
                            )}
                            {license.status === 'VERIFIED' ? (
                              <Badge variant="flat" color="success" size="sm">
                                <PiCheckCircle className="mr-1 h-3 w-3" />
                                {t(
                                  'studentClassManagement.licenseStatus.verified'
                                )}
                              </Badge>
                            ) : license.status === 'PENDING' ? (
                              <Badge variant="flat" color="warning" size="sm">
                                <PiClock className="mr-1 h-3 w-3" />
                                {t(
                                  'studentClassManagement.licenseStatus.pending'
                                )}
                              </Badge>
                            ) : (
                              <Tooltip
                                content={() =>
                                  license.rejection_reason ||
                                  t('studentClassManagement.noReason')
                                }
                                placement="top"
                              >
                                <Badge variant="flat" color="danger" size="sm">
                                  <PiProhibit className="mr-1 h-3 w-3" />
                                  {t(
                                    'studentClassManagement.licenseStatus.rejected'
                                  )}
                                </Badge>
                              </Tooltip>
                            )}
                            {license.is_bf17 && (
                              <Badge variant="flat" color="info" size="sm">
                                BF17
                              </Badge>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                            {license.issue_date && (
                              <span>
                                {t('studentClassManagement.issuedOn')}:{' '}
                                {formatDate(license.issue_date, 'dd.MM.yyyy')}
                              </span>
                            )}
                            {license.expiry_date && (
                              <span>
                                {t('studentClassManagement.expiresOn')}:{' '}
                                {formatDate(license.expiry_date, 'dd.MM.yyyy')}
                              </span>
                            )}
                            {license.license_number && (
                              <span>#{license.license_number}</span>
                            )}
                            {license.issuing_authority && (
                              <span
                                className="max-w-[200px] truncate"
                                title={license.issuing_authority}
                              >
                                {license.issuing_authority}
                              </span>
                            )}
                            {license.restrictions && (
                              <span className="text-orange-600">
                                {license.restrictions}
                              </span>
                            )}
                            {license.file_id && license.file && (
                              <button
                                type="button"
                                onClick={() => handleViewProofDocument(license)}
                                className="flex items-center gap-1 text-primary hover:underline"
                                title={t(
                                  'studentClassManagement.proofDocument'
                                )}
                              >
                                <PiFileImage className="h-3.5 w-3.5" />
                                {t('studentClassManagement.proofDocument')}
                              </button>
                            )}
                          </div>
                          {/* Show rejection reason prominently for rejected licenses */}
                          {license.status === 'REJECTED' &&
                            license.rejection_reason && (
                              <div className="mt-2 rounded-md border border-red-200 bg-red-50 p-2">
                                <p className="text-xs font-medium text-red-700">
                                  {t('studentClassManagement.rejectionReason')}:
                                </p>
                                <p className="mt-0.5 text-xs text-red-600">
                                  {license.rejection_reason}
                                </p>
                              </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="ml-3 flex items-center gap-2">
                          {/* Admin verify/reject actions for pending licenses */}
                          {canManageLicenses &&
                            license.status === 'PENDING' && (
                              <>
                                <Button
                                  variant="outline"
                                  color="success"
                                  size="sm"
                                  disabled={isMutating}
                                  onClick={() => handleVerifyLicense(license)}
                                  title={t(
                                    'studentClassManagement.verifyLicense'
                                  )}
                                >
                                  <PiShieldCheck className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  color="danger"
                                  size="sm"
                                  disabled={isMutating}
                                  onClick={() => handleRejectLicense(license)}
                                  title={t(
                                    'studentClassManagement.rejectLicense'
                                  )}
                                >
                                  <PiProhibit className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          {/* Re-submit button for rejected licenses */}
                          {license.status === 'REJECTED' ? (
                            <Button
                              color="warning"
                              variant="outline"
                              size="sm"
                              disabled={isMutating}
                              onClick={() => handleResubmitLicense(license)}
                              title={t(
                                'studentClassManagement.resubmitLicense'
                              )}
                            >
                              <PiArrowClockwise className="h-4 w-4" />
                              <span className="ml-1 hidden sm:inline">
                                {t('studentClassManagement.resubmit')}
                              </span>
                            </Button>
                          ) : (
                            <Button
                              color="primary"
                              variant="outline"
                              size="sm"
                              disabled={isMutating}
                              onClick={() => handleEditLicense(license)}
                            >
                              <PiPencilSimple className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            color="danger"
                            size="sm"
                            disabled={isMutating}
                            onClick={() => handleDeleteLicense(license)}
                          >
                            <PiTrash className="h-4 w-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </SimpleBar>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-8 text-center text-gray-500"
              >
                <PiIdentificationCard className="mx-auto mb-2 h-12 w-12 opacity-50" />
                <p>{t('studentClassManagement.noLicenses')}</p>
              </motion.div>
            )}
          </div>
        </div>
      </SimpleBar>

      {/* Warning Modal */}
      <WarningModal
        isOpen={showWarningModal}
        onClose={() => setShowWarningModal(false)}
        title={t('dialogs.titles.warning')}
        warnings={warnings}
        confirmText={t('dialogs.buttons.ok')}
      />
    </div>
  );
}
