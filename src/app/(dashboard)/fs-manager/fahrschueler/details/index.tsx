'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import Footer from './components/footer';
import StudentDetailsBody from './components/body';
import StudentDetailsHeader from './components/header';
import StudentEntries from '../new-entries/new-entries';

const StudentDetailView = () => {
  const { openModal } = useCustomModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();

  useEffect(() => {
    if (
      (pathname as string) ===
      routes.fsManager.fahrschueler.details(params['id'] as string)
    ) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (shouldOpenModal) {
      openModal({
        view: <View />,
        size: '5xl',
        className: 'max-w-[1710px]',
        isDismissible: false,
      });
    }
  }, [shouldOpenModal]);

  return null;
};

export default StudentDetailView;

function View() {
  return (
    <StudentEntries>
      <div className=" relative h-[86vh] min-h-[800px] w-[100%] px-[5px]">
        <StudentDetailsHeader />
        <StudentDetailsBody />
        <Footer />
      </div>
    </StudentEntries>
  );
}
