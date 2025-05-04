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
import { useQuery } from 'react-query';
import studentApi from '@/data/api/fs-manager/students-api';
import toast from 'react-hot-toast';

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
  // Fetch the student from database
  const studentQuery = useQuery(props.student?.id ?? '', {
    queryFn: () => studentApi.getOne(props.student?.id ?? ''),
    onError: () => toast.error('Fehler beim Laden des Schülers.'),
    enabled: !!props.student?.id,
    retry: 3,
    refetchInterval: 60 * 1000,
    refetchOnReconnect: true,
  });

  return (
    <StudentEntries>
      <div className=" relative h-[86vh] min-h-[800px] w-[100%] px-[5px]">
        <StudentDetailsHeader
          isLoading={studentQuery.isLoading}
          student={studentQuery.data?.data}
        />
        <StudentDetailsBody
          error={studentQuery.error}
          refetch={studentQuery.refetch}
          student={studentQuery.data?.data}
          isLoading={studentQuery.isLoading}
          isError={studentQuery.isError}
        />
        <Footer student={studentQuery.data?.data} onClose={props.onClose} />
      </div>
    </StudentEntries>
  );
}
