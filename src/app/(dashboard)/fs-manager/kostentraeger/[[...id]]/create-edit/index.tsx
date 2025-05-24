'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal as useModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';
import useBenefactorStore from 'store/fs-manager/benefactors';
import { useTheme } from 'next-themes';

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
  const theme = useTheme();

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
      openModal({
        view: <View />,
        size: '5xl',
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      });
    } else if (shouldOpenEditModal && benefactor) {
      openModal({
        view: <View benefactor={benefactor} />,
        size: '5xl',
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      });
    }
  }, [params, shouldOpenCreateModal, shouldOpenEditModal, store.benefactors]);

  return null;
};

export default CreateEditBenefactorModal;
