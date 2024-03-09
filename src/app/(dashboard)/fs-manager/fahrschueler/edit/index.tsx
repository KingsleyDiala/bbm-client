'use client';
import React, { useEffect, useState } from 'react';
import { useModal } from '@/app/shared/modal-views/use-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from '../edit/components/container';
import { useQuery, useQueryClient } from 'react-query';
import { InstructorData } from '@/utils/api/fs-manager/instructor-api';
import useStudentStore from 'store/fs-manager/students';
import useDrivingInstructorStore from 'store/fs-manager/driving-instructors';

const EditStudentModal = () => {
  const { openModal } = useModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const store = useStudentStore();
  const instructorStore = useDrivingInstructorStore();
  const clientQuery = useQueryClient();
  const [id, setId] = useState<string>('');

  const student: any = store?.students?.find(
    (student: any) => student.id === id
  );

  const {
    data,
    isLoading,
    error,
  }: { data: any; isLoading: boolean; error: any } = useQuery('formValues', {
    queryFn: async () => {
      const instructors = !instructorStore.instructors.length
        ? await InstructorData.getAll()
        : instructorStore.instructors;
      return { instructors };
    },
    retry: 3,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: true,
    onSuccess: () => {
      clientQuery.setQueryData('formValues', data);
    },
  });

  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params]);

  useEffect(() => {
    if (pathname === routes.fsManager.fahrschueler.update(id)) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname, id]);

  useEffect(() => {
    if (shouldOpenModal) {
      openModal({ view: <View student={student} />, customSize: '1720px' });
    }
  }, [params, shouldOpenModal]);

  return null;
};

export default EditStudentModal;
