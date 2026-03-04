'use client';
import React, { useEffect, useState, useCallback } from 'react';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import StudentDetailsView from './student-details-view';

const StudentDetailView = () => {
  const { openModal, closeModal } = useStackedModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const studentId = params?.id?.[0] as string | undefined;

  useEffect(() => {
    if (
      studentId &&
      pathname === routes.fsManager.students.details(studentId)
    ) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname, studentId]);

  const handleClose = useCallback(() => {
    closeModal();
    router.push(routes.fsManager.students.index);
  }, [closeModal, router]);

  useEffect(() => {
    if (shouldOpenModal && studentId) {
      openModal(
        <StudentDetailsView studentId={studentId} onClose={handleClose} />,
        {
          className: 'max-w-[1900px]',
        }
      );
    }
  }, [shouldOpenModal, studentId]);

  return null;
};

export default StudentDetailView;
