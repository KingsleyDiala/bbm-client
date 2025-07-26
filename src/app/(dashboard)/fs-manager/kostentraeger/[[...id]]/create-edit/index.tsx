'use client';
import React, { useEffect, useState } from 'react';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import useBenefactorStore from 'store/fs-manager/benefactors';
import dynamic from 'next/dynamic';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

const View = dynamic(() => import('./components/container'), { ssr: false });

const CreateEditBenefactorModal: React.FC = () => {
  const { openModal } = useStackedModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] = useState(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] = useState(false);
  const [id, setId] = useState<string>('');
  const pathname = usePathname();
  const params = useParams();
  const store = useBenefactorStore();
  const createUrl = routes.fsManager.kostentraeger.create;
  const editUrl = routes.fsManager.kostentraeger.update(id);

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
      openModal(<View />, {
        size: '5xl',
      });
    } else if (shouldOpenEditModal && benefactor) {
      openModal(<View benefactor={benefactor} />, {
        size: '5xl',
      });
    }
  }, [params, shouldOpenCreateModal, shouldOpenEditModal, store.benefactors]);

  return null;
};

export default CreateEditBenefactorModal;
