'use client';
import React, { useEffect, useState, useRef } from 'react';
import { useModal } from '@/app/shared/modal-views/use-modal';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useClickAway } from '@/hooks/use-click-away';

const EditStudentModal = () => {
  const { openModal } = useModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const url =
    params['id'] &&
    routes.fsManager.fahrschueler.edit((params['id'][0] as string) || '');

  useEffect(() => {
    if (pathname === url) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (shouldOpenModal) {
      openModal({ view: <View />, customSize: '1720px' });
    }
  }, [params, shouldOpenModal]);

  return null;
};

export default EditStudentModal;

const View = () => {
  const ref = useRef(null);
  const router = useRouter();

  useClickAway(ref, () => {
    router.push(routes.fsManager.fahrschueler.dashboard);
  });

  return (
    <>
      <div ref={ref} className=" h-[1000px] w-[100%]">
        <h1>Edit Student Modal</h1>
      </div>
    </>
  );
};
