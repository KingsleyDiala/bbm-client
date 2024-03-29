'use client';
import React, { useEffect, useState } from 'react';
import { useModal } from '@/app/shared/modal-views/use-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import Footer from './components/footer';
import StudentDetailsBody from './components/body';
import StudentDetailsHeader from './components/header';

const StudentDetailView = () => {
  const { openModal, closeModal } = useModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();

  useEffect(() => {
    if (
      (pathname as string) === routes.fsManager.fahrschueler.details(params['id'] as string)
    ) {
      setShouldOpenModal(false);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (shouldOpenModal) {
      openModal({
        view: <View closeModal={closeModal} />,
        customSize: '1720px',
      });
    }
  }, [params, shouldOpenModal]);

  return null;
};

export default StudentDetailView;

function View({ closeModal }: { closeModal: () => void }) {

  return (
    <>
      <div
        className=" h-[90vh] min-h-[800px] w-[100%] px-[2%] py-[10px]"
      >
        <StudentDetailsHeader />
        <StudentDetailsBody closeModal={closeModal} />
        <Footer />
      </div>
    </>
  );
}
