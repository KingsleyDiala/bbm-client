'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import Footer from './components/footer';
import StudentDetailsBody from './components/body';
import StudentDetailsHeader from './components/header';
import StudentEntries from '../new-entries/new-entries';
import useStudentStore from 'store/fs-manager/students';
import { TStudent } from 'store/fs-manager/types';
import { useTheme } from 'next-themes';

const StudentDetailView = () => {
  const { openModal } = useCustomModal();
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
      openModal({
        view: <StudentDetailsView />,
        size: '5xl',
        backdrop: theme.resolvedTheme === 'dark' ? 'transparent' : 'opaque',
        className: 'max-w-[1900px] dark:bg-gray-0',
        isDismissible: false,
      });
    }
  }, [shouldOpenModal]);

  return null;
};

export default StudentDetailView;

export function StudentDetailsView(props: {
  student?: TStudent;
  onClose?: VoidFunction;
}) {
  return (
    <StudentEntries>
      <div className=" relative h-[86vh] min-h-[800px] w-[100%] px-[5px]">
        <StudentDetailsHeader student={props.student} />
        <StudentDetailsBody student={props.student} />
        <Footer student={props.student} onClose={props.onClose} />
      </div>
    </StudentEntries>
  );
}
