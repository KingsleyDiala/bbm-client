'use client';

import { Button } from '@/components/ui/button';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { useCustomModal as useModal } from '../modal-views/use-custom-modal';
import { PiPlusBold } from 'react-icons/pi';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import TrainingDetailsTable from './training-details/table';
import { useQuery } from 'react-query';
import trainingDetailApi from '@/data/api/fs-manager/finSuite/training-details';
import useTrainingDetailsStore from 'store/fs-manager/finsuite/training-details-stroe';
import toast from 'react-hot-toast';

const PriceListFormModalView = dynamic(
  () => import('./modal/price-lists/create-edit-price-list')
);

const PriceListItemFormModalView = dynamic(
  () => import('./modal/price-lists/create-edit-price-list-item')
);

export default function TrainingDetailsView() {
  const { openModal, closeModal } = useModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] =
    useState<boolean>(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] =
    useState<boolean>(false);
  const [id, setId] = useState<string>('');
  const [openEditItemModal, setOpenEditItemModal] = useState<boolean>(false);
  const store = useTrainingDetailsStore();
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();

  const trainingQuery = useQuery({
    queryKey: 'training-details',
    queryFn: trainingDetailApi.getAll,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    onSuccess: (data) => {
      store.setTrainingDetails(data.data);
    },
    onError: () => {
      toast.error(
        'Beim Abrufen der Daten ist ein Problem aufgetreten. Versuch es noch einmal!'
      );
    },
  });

  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params, pathname]);

  useEffect(() => {
    if (pathname === routes.fsManager.finSuite.trainingDetails.create) {
      setShouldOpenCreateModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }

    if (pathname === routes.fsManager.finSuite.trainingDetails.update(id)) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenEditModal(false);
    }
  }, [id]);

  useEffect(() => {
    if (shouldOpenCreateModal) {
      openModal({ view: <PriceListFormModalView /> });
    }
    if (shouldOpenEditModal) {
      // openModal({
      //   view: <PriceListFormModalView priceList={priceList} />,
      // });
    }
  }, [shouldOpenCreateModal, shouldOpenEditModal, params]);

  useEffect(() => {
    if (openEditItemModal) {
      openModal({
        view: <PriceListItemFormModalView onClose={setOpenEditItemModal} />,
      });
    } else closeModal();
  }, [openEditItemModal]);

  return (
    <div className="@container">
      <div className="col-span-2 mt-11 flex justify-end gap-4">
        <Button
          type="button"
          className="bg-primary hover:bg-primary-dark dark:text-white"
          onClick={() =>
            router.push(routes.fsManager.finSuite.trainingDetails.create)
          }
        >
          <PiPlusBold className="me-1.5 h-4 w-4" />
          Detail anlegen
        </Button>
      </div>
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="Ausbildungsdetails"
        description="Übersicht über die Ausbildungsdetails, wobei jede Klasse als eigene Kategorie organisiert ist, die sowohl obligatorische als auch nicht obligatorische Stunden enthält. Schulungskategorien (Klassen) können kopiert und geändert werden, um die Dateneingabe zu rationalisieren, sodass nicht jedes Detail manuell neu erstellt werden muss."
        descriptionClassName="max-w-[352px]"
        className="border-0 pb-20"
      >
        <TrainingDetailsTable
          className="mt-9 w-full @xs:col-span-full"
          data={trainingQuery.data?.data ?? []}
          isLoading={trainingQuery.isLoading}
        />
      </HorizontalFormBlockWrapper>
    </div>
  );
}
