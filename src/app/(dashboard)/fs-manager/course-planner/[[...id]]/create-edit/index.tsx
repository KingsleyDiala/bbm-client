'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal as useModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';
import useTrainingCourseStore from 'store/fs-manager/course-planner';
import { useTheme } from 'next-themes';

const CreateCourseModal: React.FC = () => {
  const { openModal } = useModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] = useState(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] = useState(false);
  const [id, setId] = useState<string>('');
  const pathname = usePathname();
  const params = useParams();
  const store = useTrainingCourseStore();
  const createUrl = routes.fsManager.coursePlanner.create;
  const editUrl = routes.fsManager.coursePlanner.update(id);
  const theme = useTheme();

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
      openModal({
        view: <View />,
        size: '4xl',
        className: 'dark:bg-gray-30',
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
        noPadding: false,
      });
    } else if (shouldOpenEditModal && course) {
      openModal({
        view: <View course={course} />,
        size: '4xl',
        className: 'dark:bg-gray-30',
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
        noPadding: false,
      });
    }
  }, [params, shouldOpenCreateModal, shouldOpenEditModal, store.courses]);

  return null;
};

export default CreateCourseModal;
