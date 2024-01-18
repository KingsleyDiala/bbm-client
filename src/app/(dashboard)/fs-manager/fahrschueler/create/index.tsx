'use client';
import React, { useEffect, useState } from 'react';
import { useModal } from '@/app/shared/modal-views/use-modal';
import { usePathname, useParams} from 'next/navigation';
import { routes } from '@/config/routes';
import View from '../create/components/container';


const CreateStudentModal: React.FC = () => {
  const { openModal } = useModal();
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
      openModal({ view: <View />, customSize: '1720px' });
    }
  }, [params, shouldOpenModal]);

  return null;
};

export default CreateStudentModal;