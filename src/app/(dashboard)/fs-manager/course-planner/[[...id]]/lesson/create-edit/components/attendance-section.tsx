'use client';

import React from 'react';
import { Badge, Text, Tooltip, ActionIcon, Avatar, Loader } from 'rizzui';
import { Button } from '@/components/ui/button';
import {
  TLessonAttendance,
  AttendanceStatus,
  LessonStatus,
  TLesson,
} from '@/data/api/helper/fahrschule/lesson';
import attendanceApi from '@/data/api/fs-manager/attendance-api';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useLocale } from 'next-intl';
import {
  translateAttendanceStatus,
  getAttendanceStatusColor,
  getAttendanceStatusOptions,
} from '@/utils/translate-attendance-status';
import {
  HiMiniCheckCircle,
  HiMiniXCircle,
  HiMiniPencilSquare,
} from 'react-icons/hi2';
import {
  PiSignature,
  PiCheckCircle,
  PiXCircle,
  PiClock,
  PiWarningCircle,
  PiLock,
} from 'react-icons/pi';
import toast from 'react-hot-toast';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { SignatureCanvasComponent } from '@/components/signature-canvas';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import cn from '@/utils/class-names';
import { Popover } from '@/components/ui/popover';
import CheckboxComponent from '@/components/ui/checkbox-component';
import ActionPopover from '@/app/shared/delete-popover';
import { useMutation } from '@tanstack/react-query';
import { useAlert } from '@/hooks/use-alert';

interface AttendanceSectionProps {
  lessonId: string;
  lesson: TLesson;
  attendances: TLessonAttendance[];
  onAttendanceUpdate?: (updatedAttendances: TLessonAttendance[]) => void;
  readOnly?: boolean;
}

const getStatusIcon = (status: AttendanceStatus) => {
  switch (status) {
    case AttendanceStatus.PRESENT:
      return <PiCheckCircle className="h-4 w-4 text-green-500" />;
    case AttendanceStatus.ABSENT:
      return <PiXCircle className="h-4 w-4 text-red-500" />;
    case AttendanceStatus.EXCUSED:
      return <PiWarningCircle className="h-4 w-4 text-orange-500" />;
    case AttendanceStatus.PENDING:
    default:
      return <PiClock className="h-4 w-4 text-gray-400" />;
  }
};

export const AttendanceSection: React.FC<AttendanceSectionProps> = ({
  lessonId,
  lesson,
  attendances: initialAttendances,
  onAttendanceUpdate,
  readOnly = false,
}) => {
  const { t } = useCommonTranslation();
  const locale = useLocale() as 'de' | 'en';
  const { openModal, closeModal } = useStackedModal();
  const showAlert = useAlert();
  const { showError } = useFeedbackModal();
  const [attendances, setAttendances] =
    React.useState<TLessonAttendance[]>(initialAttendances);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());

  // Sync with props when they change
  React.useEffect(() => {
    setAttendances(initialAttendances);
  }, [initialAttendances]);

  const statusOptions = React.useMemo(
    () => getAttendanceStatusOptions(locale),
    [locale]
  );

  // Check if we have attendance records
  const hasAttendanceRecords = attendances && attendances.length > 0;

  // Check if lesson is in a completed or cancelled state (no modifications allowed)
  const isLessonLocked =
    lesson.status === LessonStatus.COMPLETED ||
    lesson.status === LessonStatus.CANCELLED ||
    lesson.status === LessonStatus.ARCHIVED;

  // Check if lesson has started (signing is only allowed after lesson start time)
  const lessonStartTime = new Date(lesson.start);
  const now = new Date();
  const canSignAttendance = now >= lessonStartTime;

  // Selection helpers
  const allSelected =
    attendances.length > 0 && selectedIds.size === attendances.length;
  const hasSelection = selectedIds.size > 0;

  // Check if all selected students have the same status
  const selectedAttendances = attendances.filter((a) => selectedIds.has(a.id));
  const allSelectedPresent =
    hasSelection &&
    selectedAttendances.every((a) => a.status === AttendanceStatus.PRESENT);
  const allSelectedAbsent =
    hasSelection &&
    selectedAttendances.every((a) => a.status === AttendanceStatus.ABSENT);

  const handleToggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(attendances.map((a) => a.id)));
    }
  };

  const handleToggleOne = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  // Individual status update mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({
      attendanceId,
      newStatus,
    }: {
      attendanceId: string;
      newStatus: AttendanceStatus;
    }) => {
      const response = await attendanceApi.update(attendanceId, {
        status: newStatus,
      });
      return {
        attendanceId,
        newStatus,
        data: response.data?.data,
        message: response.data?.message,
      };
    },
    onSuccess: ({ attendanceId, newStatus, data, message }) => {
      if (data) {
        const newAttendances = attendances.map((a) =>
          a.id === attendanceId ? { ...a, ...data } : a
        );
        setAttendances(newAttendances);
        onAttendanceUpdate?.(newAttendances);

        const student = attendances.find((a) => a.id === attendanceId)?.student;
        const studentName = student
          ? `${student.first_name} ${student.last_name}`
          : '';
        toast.success(
          message ||
            t('lessons.attendance.studentMarked', {
              name: studentName,
              status: translateAttendanceStatus(newStatus, locale),
            })
        );
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        t('lessons.attendance.attendanceError');
      const statusCode = error?.response?.status;

      if (statusCode === 400) {
        showAlert({
          title: t('dialogs.titles.error'),
          description: errorMessage,
        });
      } else {
        showError(errorMessage, { title: t('error') });
      }
    },
  });

  // Bulk update mutation
  const bulkUpdateMutation = useMutation({
    mutationFn: async (status: AttendanceStatus) => {
      const updates = attendances
        .filter((a) => selectedIds.has(a.id))
        .map((a) => ({
          studentId: a.student.id,
          status,
        }));
      const response = await attendanceApi.bulkUpdate(lessonId, updates);
      return {
        status,
        data: response.data?.data,
        message: response.data?.message,
        count: updates.length,
      };
    },
    onSuccess: ({ status, data, message, count }) => {
      if (data) {
        setAttendances(data);
        onAttendanceUpdate?.(data);
        setSelectedIds(new Set());
        toast.success(
          message ||
            t('lessons.attendance.selectedStudentsMarked', {
              count,
              status: translateAttendanceStatus(status, locale),
            })
        );
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        t('lessons.attendance.attendanceError');
      const statusCode = error?.response?.status;

      if (statusCode === 400) {
        showAlert({
          title: t('dialogs.titles.error'),
          description: errorMessage,
        });
      } else {
        showError(errorMessage, { title: t('error') });
      }
    },
  });

  // Signature update mutation
  const signatureMutation = useMutation({
    mutationFn: async ({
      attendanceId,
      file,
    }: {
      attendanceId: string;
      file: File;
    }) => {
      const response = await attendanceApi.sign(attendanceId, file);
      return {
        attendanceId,
        data: response.data?.data,
        message: response.data?.message,
      };
    },
    onSuccess: ({ attendanceId, data, message }) => {
      if (data) {
        const newAttendances = attendances.map((a) =>
          a.id === attendanceId ? { ...a, ...data } : a
        );
        setAttendances(newAttendances);
        onAttendanceUpdate?.(newAttendances);
        toast.success(message || t('lessons.attendance.attendanceRecorded'));
        closeModal();
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        t('lessons.attendance.attendanceError');
      const statusCode = error?.response?.status;

      if (statusCode === 400) {
        showAlert({
          title: t('dialogs.titles.error'),
          description: errorMessage,
        });
      } else {
        showError(errorMessage, { title: t('error') });
      }
    },
  });

  // Check if any mutation is in progress
  const isUpdating =
    updateStatusMutation.isPending ||
    bulkUpdateMutation.isPending ||
    signatureMutation.isPending;

  // Handle individual status update
  const handleStatusUpdate = (
    attendanceId: string,
    newStatus: AttendanceStatus
  ) => {
    updateStatusMutation.mutate({ attendanceId, newStatus });
  };

  // Handle bulk update for selected students only
  const handleBulkUpdate = (status: AttendanceStatus) => {
    if (selectedIds.size === 0) return;
    bulkUpdateMutation.mutate(status);
  };

  // Handle signature capture
  const handleOpenSignatureModal = (attendance: TLessonAttendance) => {
    const student = attendance.student;
    const studentName = student
      ? `${student.first_name} ${student.last_name}`
      : '';

    // Wrapper component to track loading state inside modal
    const SignatureModalContent = () => {
      const [isSaving, setIsSaving] = React.useState(false);

      return (
        <div className="w-full max-w-2xl">
          <h3 className="mb-4 text-lg font-semibold">
            {t('lessons.attendance.signature')} - {studentName}
          </h3>
          <SignatureCanvasComponent
            initialSignature={attendance.signature?.url || undefined}
            isLoading={isSaving}
            onSave={async (signatureDataUrl) => {
              setIsSaving(true);
              try {
                // Convert base64 data URL to Blob/File
                const response = await fetch(signatureDataUrl);
                const blob = await response.blob();
                const file = new File([blob], 'signature.png', {
                  type: 'image/png',
                });

                signatureMutation.mutate({
                  attendanceId: attendance.id,
                  file,
                });
              } catch {
                setIsSaving(false);
              }
            }}
            onCancel={() => closeModal()}
          />
        </div>
      );
    };

    openModal(<SignatureModalContent />, { size: '2xl' });
  };

  // If no attendance records exist, don't show the section
  if (!hasAttendanceRecords) {
    return null;
  }

  return (
    <div className="relative col-span-full">
      {/* Loading Overlay */}
      {isUpdating && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-gray-50/80">
          <div className="flex flex-col items-center gap-2">
            <Loader color="primary" size="lg" />
            <Text className="text-sm font-medium text-gray-600 ">
              {t('loadingStates.processing')}
            </Text>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-3 flex min-h-8  items-center justify-between pl-3">
        <div className="flex items-center gap-3">
          {!readOnly && (
            <CheckboxComponent
              checked={allSelected}
              value={allSelected}
              onChange={handleToggleAll}
            />
          )}
          <Text className="text-sm font-medium text-gray-700">
            {t('lessons.attendance.title')} ({attendances.length})
          </Text>
          {hasSelection && !readOnly && (
            <Badge variant="flat" color="primary" size="sm">
              {t('lessons.attendance.selected', { count: selectedIds.size })}
            </Badge>
          )}
        </div>
        {!readOnly && hasSelection && (
          <div className="flex gap-2">
            {/* Mark Selected Present - only show if not all selected are present */}
            {!allSelectedPresent && (
              <ActionPopover
                title={t('lessons.attendance.markPresent')}
                description={t('lessons.attendance.confirmMarkPresent', {
                  count: selectedIds.size,
                })}
                onClick={() => handleBulkUpdate(AttendanceStatus.PRESENT)}
                variant="success"
                placement="bottom-end"
              >
                <Button
                  size="sm"
                  variant="solid"
                  color="success"
                  disabled={isUpdating}
                  className="h-8"
                >
                  <HiMiniCheckCircle className="mr-1 h-4 w-4" />
                  {t('lessons.attendance.markPresent')}
                </Button>
              </ActionPopover>
            )}

            {/* Mark Selected Absent - only show if not all selected are absent */}
            {!allSelectedAbsent && (
              <ActionPopover
                title={t('lessons.attendance.markAbsent')}
                description={t('lessons.attendance.confirmMarkAbsent', {
                  count: selectedIds.size,
                })}
                onClick={() => handleBulkUpdate(AttendanceStatus.ABSENT)}
                variant="delete"
                placement="bottom-end"
              >
                <Button
                  size="sm"
                  variant="solid"
                  color="danger"
                  disabled={isUpdating}
                  className="h-8"
                >
                  <HiMiniXCircle className="mr-1 h-4 w-4" />
                  {t('lessons.attendance.markAbsent')}
                </Button>
              </ActionPopover>
            )}
          </div>
        )}
      </div>

      {/* Attendance List */}
      <div className="space-y-2 rounded-lg border border-gray-200 bg-gray-100 p-3  dark:bg-gray-0">
        {attendances.map((attendance) => {
          const student = attendance.student;
          const studentName = student
            ? `${student.first_name} ${student.last_name}`
            : 'Unknown Student';
          const hasSignature = !!attendance.signature;
          const isSelected = selectedIds.has(attendance.id);
          // Only allow signing for students with PENDING (pending) or PRESENT (present) status
          // AND lesson must have started AND lesson must not be locked
          const canSign =
            (attendance.status === AttendanceStatus.PENDING ||
              attendance.status === AttendanceStatus.PRESENT) &&
            canSignAttendance &&
            !isLessonLocked;

          return (
            <div
              key={attendance.id}
              className={cn(
                'flex items-center justify-between rounded-md bg-gray-0 p-3 px-6 shadow-sm transition-all dark:bg-gray-50',
                isUpdating && 'opacity-60',
                isSelected && 'ring-1 ring-primary '
              )}
            >
              {/* Checkbox + Student Info */}
              <div className="flex items-center gap-3">
                {!readOnly && (
                  <CheckboxComponent
                    checked={isSelected}
                    value={isSelected}
                    onChange={() => handleToggleOne(attendance.id)}
                    size="sm"
                  />
                )}
                <Avatar
                  src={student.image?.url || ''}
                  name={studentName}
                  size="sm"
                  className="shrink-0"
                />
                <div className="min-w-0">
                  <Text className="truncate font-medium text-gray-900">
                    {studentName}
                  </Text>
                  {hasSignature && attendance.signed_at && (
                    <Text className="text-xs text-gray-500">
                      {t('lessons.attendance.signedAt')}:{' '}
                      {new Date(attendance.signed_at).toLocaleString(locale)}
                    </Text>
                  )}
                </div>
              </div>

              {/* Status and Actions */}
              <div className="flex items-center gap-2">
                {/* Signature indicator - show green icon if signed, show sign button only if canSign and not readOnly */}
                {hasSignature ? (
                  <Tooltip content={() => t('lessons.attendance.signature')}>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                      <PiSignature className="h-4 w-4 text-green-600 " />
                    </div>
                  </Tooltip>
                ) : (
                  !readOnly &&
                  canSign && (
                    <Tooltip content={() => t('lessons.attendance.signature')}>
                      <ActionIcon
                        size="sm"
                        variant="outline"
                        onClick={() => handleOpenSignatureModal(attendance)}
                        className="border-gray-300 text-gray-600 hover:bg-gray-100"
                      >
                        <PiSignature className="h-4 w-4" />
                      </ActionIcon>
                    </Tooltip>
                  )
                )}

                {/* Status dropdown or badge - locked if signed or lesson is completed/cancelled */}
                {readOnly || hasSignature || isLessonLocked ? (
                  hasSignature ? (
                    <Tooltip
                      content={() => t('lessons.attendance.statusLockedSigned')}
                    >
                      <span>
                        <Badge
                          color={getAttendanceStatusColor(attendance.status)}
                          className="flex cursor-default items-center gap-1"
                        >
                          {getStatusIcon(attendance.status)}
                          <span className="ml-1">
                            {translateAttendanceStatus(
                              attendance.status,
                              locale
                            )}
                          </span>
                          <PiLock className="ml-1 h-3 w-3 opacity-60" />
                        </Badge>
                      </span>
                    </Tooltip>
                  ) : isLessonLocked ? (
                    <Tooltip
                      content={() => t('lessons.attendance.statusLockedLesson')}
                    >
                      <span>
                        <Badge
                          color={getAttendanceStatusColor(attendance.status)}
                          className="flex cursor-default items-center gap-1"
                        >
                          {getStatusIcon(attendance.status)}
                          <span className="ml-1">
                            {translateAttendanceStatus(
                              attendance.status,
                              locale
                            )}
                          </span>
                          <PiLock className="ml-1 h-3 w-3 opacity-60" />
                        </Badge>
                      </span>
                    </Tooltip>
                  ) : (
                    <Badge
                      color={getAttendanceStatusColor(attendance.status)}
                      className="flex items-center gap-1"
                    >
                      {getStatusIcon(attendance.status)}
                      <span className="ml-1">
                        {translateAttendanceStatus(attendance.status, locale)}
                      </span>
                    </Badge>
                  )
                ) : (
                  <Popover
                    placement="bottom-end"
                    className="z-[9999] px-2 py-1"
                    content={({ setOpen }) => (
                      <div className="w-56 rounded-lg py-1.5">
                        {statusOptions.map((option) => (
                          <button
                            type="button"
                            key={option.value}
                            onClick={() => {
                              handleStatusUpdate(
                                attendance.id,
                                option.value as AttendanceStatus
                              );
                              setOpen(false);
                            }}
                            className={cn(
                              'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                              'hover:bg-gray-100 ',
                              option.value === attendance.status &&
                                'bg-gray-50 font-medium'
                            )}
                          >
                            {getStatusIcon(option.value as AttendanceStatus)}
                            {option.label}
                          </button>
                        ))}
                      </div>
                    )}
                  >
                    <Button
                      size="sm"
                      disabled={isUpdating}
                      className={cn(
                        'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                        'hover:opacity-80 focus:outline-none',
                        attendance.status === AttendanceStatus.PRESENT &&
                          'bg-green-100 text-green-700 focus:ring-green-500 dark:bg-green-900/40 dark:text-green-300',
                        attendance.status === AttendanceStatus.ABSENT &&
                          'bg-red-100 text-red-700 focus:ring-red-500 dark:bg-red-900/40 dark:text-red-300',
                        attendance.status === AttendanceStatus.EXCUSED &&
                          'bg-orange-100 text-orange-700 focus:ring-orange-500 dark:bg-orange-900/40 dark:text-orange-300',
                        attendance.status === AttendanceStatus.PENDING &&
                          'bg-gray-100 text-gray-600 focus:ring-gray-500 dark:bg-gray-700/60 dark:text-gray-200'
                      )}
                    >
                      {getStatusIcon(attendance.status)}
                      {translateAttendanceStatus(attendance.status, locale)}
                      <HiMiniPencilSquare className="ml-1 h-3.5 w-3.5 opacity-60" />
                    </Button>
                  </Popover>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AttendanceSection;
