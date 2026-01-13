'use client';

import TuvTable from './tuv-template/table';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { PiPlusBold } from 'react-icons/pi';
import useTuvStore from 'store/fs-manager/master-data/tuv-store';
import { usePathname, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import { useQuery } from '@tanstack/react-query';
import tuvApi from '@/data/api/fs-manager/stammdaten/tuv-api';
import ModalButton from '../modal-button';
import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '../modal-views/modal-stack/use-modal-stack';

const CreateUpdateTuvModalView = dynamic(
  () => import('./modal/tuvs/create-update-tuv')
);

export default function TuvView() {
  const { openModal, closeModal } = useStackedModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] =
    useState<boolean>(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] =
    useState<boolean>(false);
  const [id, setId] = useState<string>('');
  const store = useTuvStore();
  const params = useParams();
  const pathname = usePathname();

  // Fetch TUV branches
  const tuvs = useQuery({
    queryKey: [QUERY_KEYS.TUVS],
    queryFn: tuvApi.getAll,
  });

  // Update store when data is fetched
  useEffect(() => {
    if (tuvs.data) {
      store.setTuvs(tuvs.data.data);
    }
  }, [tuvs.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle error
  useEffect(() => {
    if (tuvs.error) {
      store.setTuvError(tuvs.error);
    }
  }, [tuvs.error]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params, pathname]);

  useEffect(() => {
    if (pathname === routes.fsManager.masterData.tuv.create) {
      setShouldOpenCreateModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }

    if (pathname === routes.fsManager.masterData.tuv.update(id)) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenEditModal(false);
    }
  }, [id]);

  useEffect(() => {
    if (shouldOpenCreateModal) {
      openModal(<CreateUpdateTuvModalView />, {
        size: '2xl',
      });
    }
    if (shouldOpenEditModal) {
      const tuv = store.getTuv(id);
      if (tuv) {
        openModal(<CreateUpdateTuvModalView tuv={tuv} />, {
          size: '2xl',
        });
      }
    }
  }, [shouldOpenCreateModal, shouldOpenEditModal, params, store.tuvs]);

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="TÜVs"
        description="TÜV-Standorte verwalten."
        titleClassName="text-xl font-semibold"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <ModalButton
            title="Tüv anlegen"
            label="Tüv anlegen"
            modalClassName="max-w-[700px]"
            icon={<PiPlusBold className="me-1.5 " />}
            color="primary"
            view={<CreateUpdateTuvModalView onClose={closeModal} />}
          />
        </div>
      </HorizontalFormBlockWrapper>

      <TuvTable
        isDataLoading={tuvs.isPending}
        data={tuvs.isError ? [] : store.tuvs}
        className="mt-9 @xs:col-span-full"
      />
    </div>
  );
}
