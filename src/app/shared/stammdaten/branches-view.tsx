'use client';

import BranchTable from './branches-template/table';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { useCustomModal as useModal } from '../modal-views/use-custom-modal';
import { PiPlusBold } from 'react-icons/pi';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import { usePathname, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import { useQuery } from 'react-query';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import toast from 'react-hot-toast';
import { useTheme } from 'next-themes';
import ModalButton from '../modal-button';
import CreateUpdateBranchForm from './modal/branches/create-update-branch';
import { QUERY_KEYS } from '@/config/query-config';

const CreateUpdateBranchModal = dynamic(
  () => import('./modal/branches/create-update-branch')
);

export default function BranchesView() {
  const { openModal, closeModal } = useModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] =
    useState<boolean>(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] =
    useState<boolean>(false);
  const [id, setId] = useState<string>('');
  const store = useBranchStore();
  const params = useParams();
  const pathname = usePathname();
  const theme = useTheme();

  // Fetch branches
  const branches = useQuery(QUERY_KEYS.BRANCHES, branchApi.getAll, {
    onSuccess: (data) => {
      store.setBranches(data.data);
    },
    onError: () => {
      toast.error('Fehler beim Laden von Filialen!');
    },
  });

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
      openModal({
        view: <CreateUpdateBranchModal />,
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
        size: '3xl',
      });
    }
    if (shouldOpenEditModal) {
      const branch = store.getBranch(id);
      if (branch) {
        openModal({
          view: <CreateUpdateBranchModal branch={branch} />,
          backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
          size: '3xl',
        });
      }
    }
  }, [shouldOpenCreateModal, shouldOpenEditModal, params]);

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="Niederlassungen"
        description="Geschäftsstellen verwalten"
        titleClassName="text-xl font-semibold"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <ModalButton
            title="Filiale anlegen"
            label="Filiale anlegen"
            modalClassName="dark:bg-gray-30 max-w-[700px]"
            icon={<PiPlusBold className="me-1.5 " />}
            color="primary"
            view={<CreateUpdateBranchForm onClose={closeModal} />}
          />
        </div>
      </HorizontalFormBlockWrapper>

      <BranchTable
        isDataLoading={branches.isLoading}
        data={branches.isError ? [] : store.branches}
        className="mt-9 @xs:col-span-full"
      />
    </div>
  );
}
