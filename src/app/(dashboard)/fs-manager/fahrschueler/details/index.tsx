'use client';
import React, { useEffect, useState, useRef } from 'react';
import { useModal } from '@/app/shared/modal-views/use-modal';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import Footer from './components/footer';
import StudentDetailsBody from './components/body';
import StudentDetailsHeader from './components/header';
import { useClickAway } from '@/hooks/use-click-away';

const StudentDetailView = () => {
  const { openModal, closeModal } = useModal();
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
        view: <View closeModal={closeModal} />,
        customSize: '1720px',
      });
    }
  }, [params, shouldOpenModal]);

  return null;
};

export default StudentDetailView;

function View({ closeModal }: { closeModal: () => void }) {
  const router = useRouter();
  const ref = useRef(null);

  useClickAway(ref, () => {
    // Go back to previous route
    router.push(routes.fsManager.fahrschueler.dashboard);
  });

  return (
    <>
      <div
        ref={ref}
        className=" h-[90vh] min-h-[800px] w-[100%] px-[2%] py-[10px]"
      >
        <StudentDetailsHeader />
        <StudentDetailsBody closeModal={closeModal} />
        <Footer studentId='3829385723' closeModal={closeModal} save={() => null} />
      </div>
    </>
  );
}
