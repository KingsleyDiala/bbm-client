'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal as useModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';

const CreateCourseModal: React.FC = () => {
  const { openModal } = useModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] = useState(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] = useState(false);
  const [id, setId] = useState<string>('');
  const pathname = usePathname();
  const params = useParams();
  const createUrl = routes.fsManager.kursplanner.create;
  const editUrl = routes.fsManager.kursplanner.update(id);

  const data = {
    name: 'Weiterbildung',
    start_date: '2024-03-12T14:00:00.000Z',
    end_date: '2024-03-30T19:00:00.000Z',
    max_participants: '38',
    overbooking: true,
    bookable_online: true,
    class: ['B','BF17','BE','C1','C1E','CE'],
  };

  useEffect(() => {
    if (pathname === createUrl) {
      setShouldOpenCreateModal(true);
    } else if (pathname === editUrl) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }
  }, [editUrl, createUrl]);

  useEffect(() => {
    // Set the id if it exists
    if (params['id']) {
      setId(params['id'][0]);
    }

    // If the url is the create or edit url, open the modal respectively
    if (shouldOpenCreateModal) {
      openModal({ view: <View /> });
    } else if (shouldOpenEditModal) {
      openModal({ view: <View course={data} /> });
    }

  }, [params, shouldOpenCreateModal, shouldOpenEditModal]);

  return null;
};

export default CreateCourseModal;
