'use client';

import { Button } from '@/components/ui/button';
import TuvTable from './tuv-template/table';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { useCustomModal as useModal } from '../modal-views/use-custom-modal';
import { PiPlusBold } from 'react-icons/pi';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import { useQuery } from 'react-query';
import tuvApi from '@/data/api/fs-manager/stammdaten/tuv-api';
import { useTheme } from 'next-themes';

const CreateUpdateTuvModalView = dynamic(
  () => import('./modal/tuvs/create-update-tuv')
);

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
  const theme = useTheme();

  // Fetch TUV branches
  const tuvs = useQuery('tuvBranches', tuvApi.getAll, {
    onSuccess: (data) => {
      store.setTuvs(data.data);
    },
    onError: (error) => {
      store.setTuvError(error);
    },
    refetchOnWindowFocus: true,
    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s
  });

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
      openModal({
        view: <CreateUpdateTuvModalView />,
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
        size: '2xl',
      });
    }
    if (shouldOpenEditModal) {
      const tuv = store.getTuv(id);
      if (tuv) {
        openModal({
          view: <CreateUpdateTuvModalView tuv={tuv} />,
          backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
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

      <TuvTable
        isDataLoading={tuvs.isLoading}
        data={tuvs.isError ? [] : store.tuvs}
        className="mt-9 @xs:col-span-full"
      />
    </div>
  );
}
