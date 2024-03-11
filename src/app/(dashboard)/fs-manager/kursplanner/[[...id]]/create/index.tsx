'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal as useModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';

const CreateCourseModal: React.FC = () => {
  const { openModal } = useModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const url = routes.fsManager.kursplanner.create;

  useEffect(() => {
    if (pathname === url) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (shouldOpenModal) {
      openModal({ view: <View /> });
    }
  }, [params, shouldOpenModal]);

  return null;
};

export default CreateCourseModal;
