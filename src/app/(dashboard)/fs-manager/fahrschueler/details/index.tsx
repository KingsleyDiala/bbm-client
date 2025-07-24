'use client';
import React, { useEffect, useState } from 'react';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import useStudentStore from 'store/fs-manager/students';
import { useTheme } from 'next-themes';
import dynamic from 'next/dynamic';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

const StudentDetailsView = dynamic(() => import('./student-details-view'), {
  ssr: false,
});

const StudentDetailView = () => {
  const { openModal } = useStackedModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const store = useStudentStore();
  const theme = useTheme();

  useEffect(() => {
    const student = store.getStudent(params?.id?.[0]);
    if (
      pathname === routes.fsManager.fahrschueler.details(params?.id?.[0]) &&
      !!student
    ) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname, store.students]);

  useEffect(() => {
    if (shouldOpenModal) {
      openModal(<StudentDetailsView />, {
        size: '5xl',
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
        className: 'max-w-[1900px] dark:bg-gray-30',
        isDismissible: false,
      });
    }
  }, [shouldOpenModal]);

  return null;
};

// Export StudentDetailView as a named export for route logic
export default StudentDetailView;
