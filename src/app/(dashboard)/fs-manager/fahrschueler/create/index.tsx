'use client';
import React, { useEffect, useState } from 'react';
// import { useModal } from '@/app/shared/modal-views/use-modal';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams} from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';


const CreateStudentModal: React.FC = () => {
  // const { openModal } = useModal();
  const { openModal } = useCustomModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const url = routes.fsManager.fahrschueler.create;

  useEffect(() => {
    if (pathname  === url) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (shouldOpenModal) {
      openModal({ view: <View />, size: '5xl', className: 'max-w-[1600px]', isDismissible: false });
    }
  }, [params, shouldOpenModal]);

  return null;
};

export default CreateStudentModal;