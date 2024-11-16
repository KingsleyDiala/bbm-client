'use client';

import { Button } from '@/components/ui/button';
import TuvTable from './tuv-template/table';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { useCustomModal as useModal } from '../modal-views/use-custom-modal';
import { PiPlusBold } from 'react-icons/pi';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { Empty, EmptyProductBoxIcon } from 'rizzui';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';

const AddBranchModalView = dynamic(() => import('./modal/tuvs/add-tuv'));
const EditBranchModalView = dynamic(() => import('./modal/tuvs/edit-tuv'));

export default function TuvView() {
  const { openModal } = useModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] =
    useState<boolean>(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] =
    useState<boolean>(false);
  const [id, setId] = useState<string>('');
  const store = useTuvStore();
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();

  const isLoading = store.isTuvLoading;
  const error = store.tuvError;
  const data = store.tuvs;

  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params, pathname]);

  useEffect(() => {
    if (pathname === routes.fsManager.stammdaten.tuv.create) {
      setShouldOpenCreateModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }

    if (pathname === routes.fsManager.stammdaten.tuv.update(id)) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenEditModal(false);
    }
  }, [id]);

  useEffect(() => {
    if (shouldOpenCreateModal) {
      openModal({ view: <AddBranchModalView /> });
    }
    if (shouldOpenEditModal) {
      openModal({ view: <EditBranchModalView /> });
    }
  }, [shouldOpenCreateModal, shouldOpenEditModal, params]);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    console.log(error);
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Empty
          image={<EmptyProductBoxIcon />}
          text="Es ist ein Fehler aufgetreten. Bitte versuch es später noch einmal."
        />
      </div>
    );
  }

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="TÜVs"
        description="TÜV-Standorte verwalten."
        titleClassName="text-xl font-semibold"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <Button
            type="button"
            className="bg-primary hover:bg-primary-dark dark:bg-primary dark:text-white"
            onClick={() => router.push(routes.fsManager.stammdaten.tuv.create)}
          >
            <PiPlusBold className="me-1.5 h-4 w-4" />
            TÜV hinzufügen
          </Button>
        </div>
      </HorizontalFormBlockWrapper>

      <TuvTable data={data} className="mt-9 @xs:col-span-full" />
    </div>
  );
}
