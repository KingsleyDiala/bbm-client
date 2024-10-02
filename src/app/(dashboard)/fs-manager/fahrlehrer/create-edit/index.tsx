'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';
import useStudentStore from 'store/fs-manager/students';
import studentApi from '@/data/api/fs-manager/students-api';

const CreateInstructorModal: React.FC = () => {
  const { openModal } = useCustomModal();
  const [shouldOpenRegisterForm, setShouldOpenRegisterForm] = useState(false);
  const [shouldOpenEditForm, setShouldOpenEditForm] = useState(false);
  const [id, setId] = useState<string>('');

  // Initialize hooks
  const pathname = usePathname();
  const params = useParams();
  const studentStore = useStudentStore();

  // Routes
  const registerUrl = routes.fsManager.fahrlehrer.create;
  const editUrl = routes.fsManager.fahrlehrer.update(id);

  // Fetch instructor data and open the modal
  // Only if the user is on the Update page
  // and the instructor data is not already fetched
  async function fetchStudent() {
    const students = await studentApi.getAll();
    studentStore.setStudents(students.data);
    // Open the modal with the instructor data
    openModal({
      view: <View instructor={studentStore?.getStudent(id)} />,
      size: '5xl',
      className: 'max-w-[1600px]',
      isDismissible: false,
    });
  }

  // Check if the user is on the Update page and set the id
  useEffect(() => {
    if (params.id) {
      setId(params.id[0]);
    }
  }, [params]);

  useEffect(() => {
    if (pathname === registerUrl) {
      setShouldOpenRegisterForm(true);
      setShouldOpenEditForm(false);
    } else if (pathname === editUrl) {
      setShouldOpenEditForm(true);
      setShouldOpenRegisterForm(false);
    } else {
      setShouldOpenRegisterForm(false);
      setShouldOpenEditForm(false);
    }
  }, [pathname, id]);

  useEffect(() => {
    if (shouldOpenRegisterForm) {
      openModal({
        view: <View />,
        size: '5xl',
        className: 'max-w-[1600px]',
        isDismissible: false,
      });
    } else if (shouldOpenEditForm) {
      if (studentStore.students) {
        openModal({
          view: <View instructor={studentStore?.getStudent(id)} />,
          size: '5xl',
          className: 'max-w-[1600px]',
          isDismissible: false,
        });
      } else {
        fetchStudent();
      }
    }
  }, [shouldOpenRegisterForm, shouldOpenEditForm]);

  return null;
};

export default CreateInstructorModal;
