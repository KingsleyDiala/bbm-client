'use client';

/**
 * DriveView - Drive Booking Entry Point
 *
 * Entry point for booking drive appointments.
 * Uses the multi-step BookingWizard component.
 */

import React, { useCallback } from 'react';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';

import { useSafeBack } from '@/hooks/use-safe-back';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import useStudentStore from 'store/fs-manager/students';
import studentApi from '@/data/api/fs-manager/students-api';
import { TStudent, TInstructor } from 'store/fs-manager/types';

// Components
import BookingWizard from '@/components/booking/BookingWizard';
import StudentDetailsView from '../../details/student-details-view';

// ============================================================================
// Types
// ============================================================================

interface ViewProps {
  closeModal?: VoidFunction;
  student?: TStudent;
  instructor?: TInstructor;
}

// ============================================================================
// Component
// ============================================================================

const DriveView: React.FC<ViewProps> = (props) => {
  const safeBack = useSafeBack();
  const params = useParams();
  const { openModal, closeModal: closeStackedModal } = useStackedModal();
  const studentStore = useStudentStore();
  const { t } = useCommonTranslation();

  // Get student ID from props or URL params
  const studentId = props.student?.id ?? params?.id?.[0];

  // Get student from store
  const student = useStudentStore().getStudent(studentId);

  // Handle close - must be defined before early return
  const handleClose = useCallback(() => {
    if (props.closeModal) {
      props.closeModal();
    } else {
      safeBack();
    }
  }, [props.closeModal, safeBack]);

  // Handle successful booking - must be defined before early return
  const handleSuccess = useCallback(async () => {
    if (!studentId) return;
    try {
      // Fetch updated student data
      const response = await studentApi.getOne(studentId);
      studentStore.updateStudent(response.data);

      // Show success toast
      toast.success(t('studentEntries.successfullyBooked'));

      // Open student details view
      openModal(
        <StudentDetailsView
          onClose={closeStackedModal}
          student={response.data}
        />,
        {
          className: 'max-w-[1900px]',
        }
      );
    } catch {
      // If student fetch fails, just close the modal
      handleClose();
    }
  }, [studentId, studentStore, t, openModal, closeStackedModal, handleClose]);

  // If no student found, show error
  if (!studentId || !student) {
    return (
      <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 rounded-2xl bg-gray-0 p-6 text-center">
        <p className="text-gray-600">
          {t('studentEntries.studentLoadError' as any)}
        </p>
      </div>
    );
  }

  return (
    <BookingWizard
      student={student}
      instructor={props.instructor}
      onClose={handleClose}
      onSuccess={handleSuccess}
      className="w-full"
    />
  );
};

export default DriveView;
