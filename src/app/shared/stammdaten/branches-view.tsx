'use client';

import { Button } from '@/components/ui/button';
import BranchTable from './branches-template/table';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { useCustomModal as useModal } from '../modal-views/use-custom-modal';
import { PiPlusBold } from 'react-icons/pi';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { Empty, EmptyProductBoxIcon } from 'rizzui';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';

const CreateUpdateBranchModal = dynamic(
  () => import('./modal/branches/create-update-branch')
);

export default function BranchesView() {
  const { openModal } = useModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] =
    useState<boolean>(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] =
    useState<boolean>(false);
  const [id, setId] = useState<string>('');
  const store = useBranchStore();
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();

  const isLoading = store.isBranchLoading;
  const error = store.branchError;
  const data = store.branches;

  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params, pathname]);

  useEffect(() => {
    if (pathname === routes.fsManager.stammdaten.branches.create) {
      setShouldOpenCreateModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }

    if (pathname === routes.fsManager.stammdaten.branches.update(id)) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenEditModal(false);
    }
  }, [id]);

  useEffect(() => {
    if (shouldOpenCreateModal) {
      openModal({ view: <CreateUpdateBranchModal /> });
    }
    if (shouldOpenEditModal) {
      const branch = store.getBranch(id);
      if (branch) {
        openModal({ view: <CreateUpdateBranchModal branch={branch} /> });
      }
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
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Empty
          image={<EmptyProductBoxIcon />}
          text="Es ist ein Fehler aufgetreten. Bitte versuche es noch einmal."
        />
      </div>
    );
  }

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="Branches"
        description="Manage your business branches"
        titleClassName="text-xl font-semibold"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <Button
            type="button"
            className="bg-primary hover:bg-primary-dark dark:bg-primary dark:text-white"
            onClick={() =>
              router.push(routes.fsManager.stammdaten.branches.create)
            }
          >
            <PiPlusBold className="me-1.5 h-4 w-4" />
            Filiale anlegen
          </Button>
        </div>
      </HorizontalFormBlockWrapper>

      <BranchTable data={data} className="mt-9 @xs:col-span-full" />
    </div>
  );
}
