'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal as useModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';
import { useQuery } from 'react-query';
import testsPlanApi from '@/data/api/fs-manager/test-planner-api';
import useTestPlanStore from 'store/fs-manager/test-store';
import toast from 'react-hot-toast';

const CreateEditTestPlanModal: React.FC = () => {
  const { openModal } = useModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] = useState(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] = useState(false);
  const [id, setId] = useState<string>('');
  const pathname = usePathname();
  const params = useParams();
  const store = useTestPlanStore();
  const createUrl = routes.fsManager.pruefungsplaner.create;
  const editUrl = routes.fsManager.pruefungsplaner.update(id);

  // Fetch testPlans
  useQuery('testPlans', testsPlanApi.getAll, {
    onSuccess: (data) => {
      store.setTests(data.data);
    },
    onError: () => {
      toast.error('Fehler beim Abrufen von Daten.');
    },
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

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

    const testPlan = store.getTest(id);

    // If the url is the create or edit url, open the modal respectively
    if (shouldOpenCreateModal) {
      openModal({ view: <View />, size: '2xl' });
    } else if (shouldOpenEditModal && testPlan) {
      openModal({ view: <View testPlan={testPlan as any} />, size: '2xl' });
    }
  }, [params, shouldOpenCreateModal, shouldOpenEditModal, store.tests]);

  return null;
};

export default CreateEditTestPlanModal;
