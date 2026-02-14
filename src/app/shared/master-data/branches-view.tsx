'use client';

import BranchTable from './branches-template/table';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { PiPlusBold } from 'react-icons/pi';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import { usePathname, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import { useQuery } from '@tanstack/react-query';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import ModalButton from '../modal-button';
import CreateUpdateBranchForm from './modal/branches/create-update-branch';
import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '../modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const CreateUpdateBranchModal = dynamic(
  () => import('./modal/branches/create-update-branch')
);

export default function BranchesView() {
  const { openModal, closeModal } = useStackedModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] =
    useState<boolean>(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] =
    useState<boolean>(false);
  const [id, setId] = useState<string>('');
  const store = useBranchStore();
  const params = useParams();
  const pathname = usePathname();
  const formsT = useTranslations('forms');
  const { showError } = useFeedbackModal();

  // Fetch branches
  const branches = useQuery({
    queryKey: [QUERY_KEYS.BRANCHES],
    queryFn: branchApi.getAll,
  });

  // Update store when data is fetched
  useEffect(() => {
    if (branches.data) {
      store.setBranches(branches.data.data);
    }
  }, [branches.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle error
  useEffect(() => {
    if (branches.isError) {
      showError(formsT('branch.errors.loadingBranches'), {
        title: formsT('error'),
      });
    }
  }, [branches.isError, formsT, showError]);

  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params, pathname]);

  useEffect(() => {
    if (pathname === routes.fsManager.masterData.branches.create) {
      setShouldOpenCreateModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }

    if (pathname === routes.fsManager.masterData.branches.update(id)) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenEditModal(false);
    }
  }, [id]);

  useEffect(() => {
    if (shouldOpenCreateModal) {
      openModal(<CreateUpdateBranchModal />, {
        size: '3xl',
        noPadding: false,
      });
    }
    if (shouldOpenEditModal) {
      const branch = store.getBranch(id);
      if (branch) {
        openModal(<CreateUpdateBranchModal branch={branch} />, {
          size: '3xl',
          noPadding: false,
        });
      }
    }
  }, [shouldOpenCreateModal, shouldOpenEditModal, params]);

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={formsT('branchesView.title')}
        description={formsT('branchesView.description')}
        titleClassName="text-xl font-semibold"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <ModalButton
            title={formsT('branchesView.createButton')}
            label={formsT('branchesView.createButton')}
            modalClassName="dark:bg-gray-30 max-w-[700px]"
            icon={<PiPlusBold className="me-1.5 " />}
            color="primary"
            noPadding={false}
            view={<CreateUpdateBranchForm onClose={closeModal} />}
          />
        </div>
      </HorizontalFormBlockWrapper>

      <BranchTable
        isDataLoading={branches.isPending}
        data={branches.isError ? [] : store.branches}
        className="mt-9 @xs:col-span-full"
      />
    </div>
  );
}
