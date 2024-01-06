'use client';
import React, { useEffect, useState } from 'react';
import { useModal } from '@/app/shared/modal-views/use-modal';
import { usePathname, useParams, useSearchParams } from 'next/navigation';
import { routes } from '@/config/routes';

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
      openModal({ view: View(), customSize: '1720px' });
    }
  }, [params, shouldOpenModal]);

  return null;
};

export default StudentDetailView;


function View() {
  
  return (
    <>
      <div className=" h-[1000px] w-[100%]">
        <h1>Student View</h1>
      </div>
    </>
  );
}
