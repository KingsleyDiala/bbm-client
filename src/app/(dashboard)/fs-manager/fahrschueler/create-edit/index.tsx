'use client';
import React, { useEffect, useState } from 'react';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';
import useStudentStore from 'store/fs-manager/students';
import studentApi from '@/data/api/fs-manager/students-api';
import { TStudent } from 'store/fs-manager/types';
import { isEmpty } from 'lodash';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import StudentRegistrationForm from '../register';

const CreateStudentModal: React.FC = () => {
  const { openModal, closeModal } = useStackedModal();
  const router = useRouter();
  const [shouldOpenRegisterForm, setShouldOpenRegisterForm] = useState(false);
  const [shouldOpenEditForm, setShouldOpenEditForm] = useState(false);
  const [id, setId] = useState<string>('');

  // Initialize hooks
  const pathname = usePathname();
  const params = useParams();
  const studentStore = useStudentStore();

  // Routes
  const registerUrl = routes.fsManager.fahrschueler.create;
  const editUrl = routes.fsManager.fahrschueler.update(id);

  // Handle successful registration
  const handleRegistrationSuccess = (student: TStudent) => {
    closeModal();
    // Add the newly created student to the store and open the view modal
    studentStore.addStudent(student);
    openModal(<View student={student} />, {
      className: 'max-w-[1900px] dark:bg-gray-30',
      isDismissible: false,
    });
  };

  // Handle cancel
  const handleCancel = () => {
    closeModal();
    router.back();
  };

  // Fetch student data and open the modal
  // Only if the user is on the Update page
  // and the student data is not already fetched
  async function fetchStudent() {
    const students = await studentApi.getAll();
    studentStore.setStudents(students.data);
    // Open the modal with the student data
    openModal(<View student={studentStore?.getStudent(id) as TStudent} />, {
      size: '5xl',
      className: 'max-w-[1600px] dark:bg-gray-30',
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
      // Use the new multi-step registration form for creating students
      openModal(
        <StudentRegistrationForm
          onSuccess={handleRegistrationSuccess}
          onCancel={handleCancel}
        />,
        {
          className: 'max-w-[1500px]',
          isDismissible: false,
        }
      );
    } else if (shouldOpenEditForm) {
      // Keep using the old form for editing existing students
      if (!isEmpty(studentStore.students)) {
        openModal(<View student={studentStore?.getStudent(id) as TStudent} />, {
          className: 'max-w-[1600px] dark:bg-gray-30',
          isDismissible: false,
        });
      } else {
        fetchStudent();
      }
    }
  }, [shouldOpenRegisterForm, shouldOpenEditForm]);

  return null;
};

export default CreateStudentModal;
