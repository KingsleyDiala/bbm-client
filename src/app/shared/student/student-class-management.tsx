'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PiPlus, PiTrash, PiWarning, PiX } from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';
import cn from '@/utils/class-names';
import type { TStudent } from 'store/fs-manager/types';
import toast from 'react-hot-toast';
import WarningModal from '@/components/modal/warning-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import studentClassApi, {
  type StudentClassWithProgress,
} from '@/data/api/fs-manager/student-class-api';
import { fetchClasses } from '@/data/api/fs-manager/stammdaten-api';
import { Loader } from '@/components/ui/loader';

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
  const { openModal, closeModal } = useStackedModal();
  const classStore = useClassStore();
  const queryClient = useQueryClient();

  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [showWarningModal, setShowWarningModal] = useState(false);

  // Fetch classes from API if store is empty
  const { data: classesFromApi } = useQuery(
    ['all-classes'],
    async () => {
      const response = await fetchClasses();
      return response.data;
    },
    {
      enabled: classStore.classes.length === 0,
      staleTime: 5 * 60 * 1000, // 5 minutes
      onSuccess: (data) => {
        if (data && data.length > 0) {
          classStore.setClasses(data);
        }
      },
    }
  );

  // Use store classes if available, otherwise use fetched classes
  const allClasses = useMemo(() => {
    if (classStore.classes.length > 0) {
      return classStore.classes;
    }
    return classesFromApi ?? [];
  }, [classStore.classes, classesFromApi]);

  // Fetch student classes from API
  const { data: studentClassesResponse, isLoading } = useQuery(
    ['student-classes', student.id],
    () => studentClassApi.getStudentClasses(student.id),
    {
      enabled: !!student.id,
      onError: () => toast.error(t('error')),
    }
  );

  const studentClassesArray = useMemo((): StudentClassWithProgress[] => {
    const classes = studentClassesResponse?.data?.classes;
    return Array.isArray(classes) ? classes : [];
  }, [studentClassesResponse]);

  // Assign classes mutation
  const assignMutation = useMutation(
    (classIds: string[]) =>
      studentClassApi.assignClasses(student.id, {
        classIds,
        generateDocuments: true,
      }),
    {
      onSuccess: async (response) => {
        const result = response?.data;
        if (result?.warnings && result.warnings.length > 0) {
          setWarnings(result.warnings);
          setShowWarningModal(true);
        }
        await queryClient.invalidateQueries(['student', student.id, 'classes']);
        setSelectedClassIds([]);
        toast.success(t('success'));
        onUpdate?.();
      },
      onError: () => {
        toast.error(t('error'));
      },
    }
  );

  // Remove class mutation
  const removeMutation = useMutation(
    (classId: string) =>
      studentClassApi.removeClass(student.id, classId, {
        archiveDocuments: true,
      }),
    {
      onSuccess: async (response, classId) => {
        const result = response?.data;
        if (result?.warnings && result.warnings.length > 0) {
          setWarnings(result.warnings);
          setShowWarningModal(true);
        }
        toast.success(t('success'));
        // Remove the class from the cache immediately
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
        await queryClient.invalidateQueries(['student', student.id]);
        onUpdate?.();
      },
      onError: () => {
        toast.error(t('error'));
      },
    }
  );

  // Get available classes (not already assigned to student)
  const availableClasses = useMemo(() => {
    const assignedIds = studentClassesArray.map((c) => c.id);
    return allClasses.filter(
      (cls) => cls.is_active && !assignedIds.includes(cls.id)
    );
  }, [allClasses, studentClassesArray]);

  const classOptions = availableClasses.map((cls) => ({
    value: cls.id,
    name: cls.name,
    label: cls.name,
    key: cls.id,
    ...(cls.category && { category: cls.category }),
  }));

  const handleAssignClasses = useCallback(() => {
    if (selectedClassIds.length === 0) {
      toast.error(
        t('forms.validation.selectAtLeastOne', {
          field: t('forms.labels.class'),
        })
      );
      return;
    }
    assignMutation.mutate(selectedClassIds);
  }, [selectedClassIds, assignMutation, t]);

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
            isLoading: removeMutation.isLoading,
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

  const isMutating = assignMutation.isLoading || removeMutation.isLoading;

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
      <div className="flex-1 space-y-6 overflow-y-auto pt-5">
        {/* Add Classes Section */}
        <div className="rounded-lg border border-gray-200 bg-gray-30 p-4">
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
              onChange={(value) => setSelectedClassIds(value as string[])}
              withSection
              searchable
              clearable
              placeholder={t('search')}
              disabled={isMutating}
            />

            <Button
              onClick={handleAssignClasses}
              disabled={selectedClassIds.length === 0 || isMutating}
              isLoading={assignMutation.isLoading}
              className="w-full sm:w-auto"
              color="primary"
            >
              <PiPlus className="mr-2 h-4 w-4" />
              {t('forms.buttons.assign')} {t('forms.labels.class')}
            </Button>
          </div>
        </div>

        {/* Assigned Classes List */}
        <div className="rounded-lg border border-gray-200 bg-gray-30 p-4">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">
            {t('forms.labels.class')} ({studentClassesArray.length})
          </h3>

          {isLoading ? (
            <div className="flex max-h-10 items-center justify-center py-8">
              <Loader size="lg" />
            </div>
          ) : studentClassesArray.length > 0 ? (
            <div className="space-y-3">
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
                                {progress.type}: {progress.completed_hours}/
                                {progress.mandatory_hours}h
                              </span>
                            ))}
                          </div>
                        )}
                    </div>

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
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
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
      </div>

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
