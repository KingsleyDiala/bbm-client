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
import filesApi from '@/data/api/fs-manager/files-api';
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
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';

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
  const confirmationModal = useConfirmationModal();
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

  // Unsigned PRESENT students (progress won't count until signed)
  const unsignedPresentStudents = React.useMemo(
    () =>
      attendances.filter(
        (a) => a.status === AttendanceStatus.PRESENT && !a.signature_id
      ),
    [attendances]
  );

  // Attendance summary stats
  const summary = React.useMemo(() => {
    const total = attendances.length;
    const present = attendances.filter(
      (a) => a.status === AttendanceStatus.PRESENT
    ).length;
    const absent = attendances.filter(
      (a) => a.status === AttendanceStatus.ABSENT
    ).length;
    const excused = attendances.filter(
      (a) => a.status === AttendanceStatus.EXCUSED
    ).length;
    const pending = attendances.filter(
      (a) => a.status === AttendanceStatus.PENDING
    ).length;
    const signed = attendances.filter((a) => !!a.signature_id).length;
    const signaturePercent =
      total > 0 ? Math.round((signed / total) * 100) : 0;
    return { total, present, absent, excused, pending, signed, signaturePercent };
  }, [attendances]);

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
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string }; status?: number } };
      const errorMessage =
        err?.response?.data?.message ||
        t('lessons.attendance.attendanceError');
      const statusCode = err?.response?.status;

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
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string }; status?: number } };
      const errorMessage =
        err?.response?.data?.message ||
        t('lessons.attendance.attendanceError');
      const statusCode = err?.response?.status;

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
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string }; status?: number } };
      const errorMessage =
        err?.response?.data?.message ||
        t('lessons.attendance.attendanceError');
      const statusCode = err?.response?.status;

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

  // Bulk sign mutation
  const bulkSignMutation = useMutation({
    mutationFn: async ({
      studentIds,
      file,
    }: {
      studentIds: string[];
      file: File;
    }) => {
      const response = await attendanceApi.bulkSign(
        lessonId,
        studentIds,
        file
      );
      return {
        data: response.data?.data,
        message: response.data?.message,
      };
    },
    onSuccess: ({ data, message }) => {
      if (data) {
        // Update local state with the signed attendances
        const signedMap = new Map(
          data.signed.map((a: TLessonAttendance) => [a.id, a])
        );
        const newAttendances = attendances.map((a) =>
          signedMap.has(a.id) ? { ...a, ...signedMap.get(a.id) } : a
        );
        setAttendances(newAttendances);
        onAttendanceUpdate?.(newAttendances);
        setSelectedIds(new Set());
        toast.success(
          message || t('lessons.attendance.bulkSignSuccess', { count: data.totalSigned })
        );
        closeModal();
      }
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string }; status?: number } };
      const errorMessage =
        err?.response?.data?.message ||
        t('lessons.attendance.attendanceError');
      const statusCode = err?.response?.status;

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
    signatureMutation.isPending ||
    bulkSignMutation.isPending;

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

  // Convert a base64 data URL to a File (avoids fetch on data: URLs which can fail silently)
  const dataURLtoFile = (dataUrl: string, filename: string): File => {
    const [header, base64Data] = dataUrl.split(',');
    const mimeMatch = header.match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';
    const byteString = atob(base64Data);
    const byteArray = new Uint8Array(byteString.length);
    for (let i = 0; i < byteString.length; i++) {
      byteArray[i] = byteString.charCodeAt(i);
    }
    return new File([byteArray], filename, { type: mime });
  };

  // Handle bulk sign for selected students
  const handleBulkSign = () => {
    // Filter eligible students: selected, unsigned, PRESENT or PENDING
    const eligible = attendances.filter(
      (a) =>
        selectedIds.has(a.id) &&
        !a.signature_id &&
        (a.status === AttendanceStatus.PRESENT ||
          a.status === AttendanceStatus.PENDING)
    );

    if (eligible.length === 0) {
      showAlert({
        title: t('lessons.attendance.bulkSignNoEligible'),
        description: t('lessons.attendance.bulkSignNoEligibleDesc'),
      });
      return;
    }

    const studentIds = eligible.map((a) => a.student_id);

    // Open signature modal
    const BulkSignatureModalContent = () => {
      const [isSaving, setIsSaving] = React.useState(false);

      return (
        <div className="w-full max-w-2xl">
          <h3 className="mb-2 text-lg font-semibold">
            {t('lessons.attendance.bulkSignTitle')}
          </h3>
          <Text className="mb-4 text-sm text-gray-500">
            {t('lessons.attendance.bulkSignDescription', {
              count: eligible.length,
            })}
          </Text>
          <SignatureCanvasComponent
            isLoading={isSaving}
            onSave={(signatureDataUrl) => {
              setIsSaving(true);
              try {
                const file = dataURLtoFile(signatureDataUrl, 'signature.png');
                bulkSignMutation.mutate({ studentIds, file });
              } catch (err) {
                console.error('Failed to process signature:', err);
                toast.error(t('lessons.attendance.attendanceError'));
                setIsSaving(false);
              }
            }}
            onCancel={() => closeModal()}
          />
        </div>
      );
    };

    openModal(<BulkSignatureModalContent />, { size: '2xl' });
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
            onSave={(signatureDataUrl) => {
              setIsSaving(true);
              try {
                const file = dataURLtoFile(signatureDataUrl, 'signature.png');
                signatureMutation.mutate({
                  attendanceId: attendance.id,
                  file,
                });
              } catch (err) {
                console.error('Failed to process signature:', err);
                toast.error(t('lessons.attendance.attendanceError'));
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

  // Handle viewing an existing signature
  const handleViewSignature = async (attendance: TLessonAttendance) => {
    if (!attendance.signature_id) return;

    const student = attendance.student;
    const studentName = student
      ? `${student.first_name} ${student.last_name}`
      : '';

    try {
      const signedUrl = await filesApi.getSignedUrl(attendance.signature_id);

      openModal(
        <div className="w-full max-w-2xl">
          <h3 className="mb-2 text-lg font-semibold">
            {t('lessons.attendance.viewSignature')} - {studentName}
          </h3>
          {attendance.signed_at && (
            <Text className="mb-4 text-sm text-gray-500">
              {t('lessons.attendance.signedAt')}:{' '}
              {new Date(attendance.signed_at).toLocaleString(locale)}
            </Text>
          )}
          <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={signedUrl}
              alt={`${studentName} ${t('lessons.attendance.signature')}`}
              className="mx-auto max-h-[200px] object-contain"
            />
          </div>
          <div className="mt-4 flex justify-end">
            <Button variant="outline" onClick={() => closeModal()}>
              {t('close')}
            </Button>
          </div>
        </div>,
        { size: 'lg' }
      );
    } catch {
      showError(t('lessons.attendance.signatureLoadError'), {
        title: t('error'),
      });
    }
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

            {/* Bulk sign - only when lesson has started and there are eligible unsigned selected students */}
            {canSignAttendance &&
              !isLessonLocked &&
              selectedAttendances.some(
                (a) =>
                  !a.signature_id &&
                  (a.status === AttendanceStatus.PRESENT ||
                    a.status === AttendanceStatus.PENDING)
              ) && (
                <Button
                  size="sm"
                  variant="solid"
                  color="primary"
                  disabled={isUpdating}
                  className="h-8"
                  onClick={handleBulkSign}
                >
                  <PiSignature className="mr-1 h-4 w-4" />
                  {t('lessons.attendance.bulkSign')}
                </Button>
              )}
          </div>
        )}
      </div>

      {/* Unsigned PRESENT warning banner */}
      {!readOnly &&
        !isLessonLocked &&
        unsignedPresentStudents.length > 0 && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5">
            <PiWarningCircle className="h-5 w-5 shrink-0 text-orange-500" />
            <Text className="text-sm text-orange-700">
              {t('lessons.attendance.unsignedPresentWarning', {
                count: unsignedPresentStudents.length,
              })}
            </Text>
          </div>
        )}

      {/* Attendance Summary Bar */}
      {attendances.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="flat" color="DEFAULT" size="sm">
              {t('lessons.attendance.summary.total')}: {summary.total}
            </Badge>
            {summary.present > 0 && (
              <Badge variant="flat" color="success" size="sm">
                <PiCheckCircle className="mr-1 h-3 w-3" />
                {t('lessons.attendance.summary.present')}: {summary.present}
              </Badge>
            )}
            {summary.absent > 0 && (
              <Badge variant="flat" color="danger" size="sm">
                <PiXCircle className="mr-1 h-3 w-3" />
                {t('lessons.attendance.summary.absent')}: {summary.absent}
              </Badge>
            )}
            {summary.excused > 0 && (
              <Badge variant="flat" color="warning" size="sm">
                <PiWarningCircle className="mr-1 h-3 w-3" />
                {t('lessons.attendance.summary.excused')}: {summary.excused}
              </Badge>
            )}
            {summary.pending > 0 && (
              <Badge variant="flat" color="secondary" size="sm">
                <PiClock className="mr-1 h-3 w-3" />
                {t('lessons.attendance.summary.pending')}: {summary.pending}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Text className="text-xs text-gray-500">
              {t('lessons.attendance.summary.signingProgress')}
            </Text>
            <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-green-500 transition-all"
                style={{ width: `${summary.signaturePercent}%` }}
              />
            </div>
            <Text className="text-xs font-medium text-gray-600">
              {summary.signed}/{summary.total}
            </Text>
          </div>
        </div>
      )}

      {/* Attendance List */}
      <div className="space-y-2 rounded-lg border border-gray-200 bg-gray-100 p-3">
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
                'flex items-center justify-between rounded-md bg-gray-0 p-3 px-6 shadow-sm transition-all',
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
                {/* Signature indicator - clickable to view if signed, sign button if unsigned */}
                {hasSignature ? (
                  <Tooltip
                    content={() => t('lessons.attendance.viewSignature')}
                  >
                    <button
                      type="button"
                      onClick={() => handleViewSignature(attendance)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 transition-colors hover:bg-green-200"
                    >
                      <PiSignature className="h-4 w-4 text-green-600" />
                    </button>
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

                {/* Warning icon for unsigned PRESENT students */}
                {!readOnly &&
                  !isLessonLocked &&
                  attendance.status === AttendanceStatus.PRESENT &&
                  !hasSignature && (
                    <Tooltip
                      content={() =>
                        t('lessons.attendance.unsignedPresentTooltip')
                      }
                    >
                      <div className="flex h-6 w-6 items-center justify-center">
                        <PiWarningCircle className="h-4 w-4 text-orange-500" />
                      </div>
                    </Tooltip>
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
                        {statusOptions.map((option) => {
                          const isCurrentStatus =
                            option.value === attendance.status;
                          return (
                            <button
                              type="button"
                              key={option.value}
                              disabled={isCurrentStatus}
                              onClick={() => {
                                setOpen(false);
                                confirmationModal({
                                  title: t(
                                    'lessons.attendance.confirmStatusChange'
                                  ),
                                  description: t(
                                    'lessons.attendance.confirmStatusChangeDescription',
                                    {
                                      name: studentName,
                                      status: option.label,
                                    }
                                  ),
                                  onConfirm: () =>
                                    handleStatusUpdate(
                                      attendance.id,
                                      option.value as AttendanceStatus
                                    ),
                                  confirmLabel: option.label,
                                });
                              }}
                              className={cn(
                                'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                                'hover:bg-gray-100',
                                isCurrentStatus &&
                                  'cursor-default bg-gray-50 font-medium opacity-60'
                              )}
                            >
                              {getStatusIcon(
                                option.value as AttendanceStatus
                              )}
                              {option.label}
                            </button>
                          );
                        })}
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
                          'bg-green-100 text-green-700 focus:ring-green-500',
                        attendance.status === AttendanceStatus.ABSENT &&
                          'bg-red-100 text-red-700 focus:ring-red-500',
                        attendance.status === AttendanceStatus.EXCUSED &&
                          'bg-orange-100 text-orange-700 focus:ring-orange-500',
                        attendance.status === AttendanceStatus.PENDING &&
                          'bg-gray-100 text-gray-600 focus:ring-gray-500'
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
