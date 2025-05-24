'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import useInstructorStore from 'store/fs-manager/instructors';
import { TInstructor } from 'store/fs-manager/types';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { useTheme } from 'next-themes';

const CreateInstructorModal: React.FC = () => {
  const { openModal } = useCustomModal();
  const [shouldOpenRegisterForm, setShouldOpenRegisterForm] = useState(false);
  const [shouldOpenEditForm, setShouldOpenEditForm] = useState(false);
  const [id, setId] = useState<string>('');
  const theme = useTheme();

  // Initialize hooks
  const pathname = usePathname();
  const params = useParams();
  const instructorStore = useInstructorStore();

  // Routes
  const registerUrl = routes.fsManager.fahrlehrer.create;
  const editUrl = routes.fsManager.fahrlehrer.update(id);

  // Fetch instructor data and open the modal
  // Only if the user is on the Update page
  // and the instructor data is not already fetched
  async function fetchInstructor() {
    const instructors = await instructorApi.getAll();
    instructorStore.setInstructor(instructors.data);
    // Open the modal with the instructor data
    openModal({
      view: (
        <View
          instructor={
            instructorStore?.getInstructor(id) as TInstructor & {
              vehicles: TVehicle[];
            }
          }
        />
      ),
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
    const instructor = instructorStore.getInstructor(id);

    if (pathname === registerUrl) {
      setShouldOpenRegisterForm(true);
      setShouldOpenEditForm(false);
    } else if (pathname === editUrl && !!instructor) {
      setShouldOpenEditForm(true);
      setShouldOpenRegisterForm(false);
    } else {
      setShouldOpenRegisterForm(false);
      setShouldOpenEditForm(false);
    }
  }, [pathname, id, instructorStore.instructors]);

  useEffect(() => {
    if (shouldOpenRegisterForm) {
      openModal({
        view: <View />,
        size: '5xl',
        className: 'max-w-[1600px]',
        isDismissible: false,
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      });
    } else if (shouldOpenEditForm) {
      if (instructorStore.instructors) {
        openModal({
          view: (
            <View
              instructor={
                instructorStore?.getInstructor(id) as TInstructor & {
                  vehicles: TVehicle[];
                }
              }
            />
          ),
          size: '5xl',
          className: 'max-w-[1600px]',
          isDismissible: false,
        });
      } else {
        fetchInstructor();
      }
    }
  }, [shouldOpenRegisterForm, shouldOpenEditForm]);

  return null;
};

export default CreateInstructorModal;
