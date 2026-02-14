'use client';
import React, { useEffect, useState } from 'react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';
import useTrainingCourseStore from 'store/fs-manager/course-planner';

const CreateCourseModal: React.FC = () => {
  const { openModal, closeModal } = useStackedModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] = useState(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] = useState(false);
  const [id, setId] = useState<string>('');
  const pathname = usePathname();
  const params = useParams();
  const store = useTrainingCourseStore();
  const createUrl = routes.fsManager.coursePlanner.create;
  const editUrl = routes.fsManager.coursePlanner.update(id);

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

    const course = store.getCourse(id);

    // If the url is the create or edit url, open the modal respectively
    if (shouldOpenCreateModal) {
      openModal(<View onClose={closeModal} />, {
        className: 'max-w-[1000px]',
      });
    } else if (shouldOpenEditModal && course) {
      openModal(<View course={course} onClose={closeModal} />, {
        className: 'max-w-[1000px]',
      });
    }
  }, [params, shouldOpenCreateModal, shouldOpenEditModal, store.courses]);

  return null;
};

export default CreateCourseModal;
