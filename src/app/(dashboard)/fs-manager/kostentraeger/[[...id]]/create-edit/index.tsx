'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal as useModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';
import { useQuery } from 'react-query';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';
import useBenefactorStore from 'store/fs-manager/benefactors';
import toast from 'react-hot-toast';

const CreateEditBenefactorModal: React.FC = () => {
  const { openModal } = useModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] = useState(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] = useState(false);
  const [id, setId] = useState<string>('');
  const pathname = usePathname();
  const params = useParams();
  const store = useBenefactorStore();
  const createUrl = routes.fsManager.kostentraeger.create;
  const editUrl = routes.fsManager.kostentraeger.update(id);

  // Fetch courses
  useQuery('benefactors', benefactorApi.getAll, {
    onSuccess: (data) => {
      store.setBenefactors(data.data);
    },
    onError: () => {
      toast.error('Fehler beim Abrufen von Daten.');
    },
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

  useEffect(() => {
    const benefactor = store.getBenefactor(id);
    if (pathname === createUrl) {
      setShouldOpenCreateModal(true);
    } else if (pathname === editUrl && !!benefactor) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }
  }, [editUrl, createUrl, store.benefactors, id]);

  useEffect(() => {
    // Set the id if it exists
    if (params['id']) {
      setId(params['id'][0]);
    }

    const benefactor = store.getBenefactor(id);

    // If the url is the create or edit url, open the modal respectively
    if (shouldOpenCreateModal) {
      openModal({ view: <View />, size: '3xl' });
    } else if (shouldOpenEditModal && benefactor) {
      openModal({ view: <View benefactor={benefactor} />, size: '3xl' });
    }
  }, [params, shouldOpenCreateModal, shouldOpenEditModal, store.benefactors]);

  return null;
};

export default CreateEditBenefactorModal;
