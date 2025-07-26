'use client';

import PriceListItemTable from './price-list-item/table';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { PiPlusBold } from 'react-icons/pi';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { Empty, EmptyProductBoxIcon } from 'rizzui';
import usePriceListStore, {
  TPriceList,
} from 'store/fs-manager/finsuite/price-list-store';
import { usePathname, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import PriceListTable from './price-list-item/price-lists-templates/table';
import ExportButton from '../export-button';
import ModalButton from '../modal-button';
import { useStackedModal } from '../modal-views/modal-stack/use-modal-stack';

const PriceListFormModalView = dynamic(
  () => import('./modal/price-lists/create-edit-price-list')
);

const PriceListItemFormModalView = dynamic(
  () => import('./modal/price-lists/create-edit-price-list-item')
);

export default function PriceListsView() {
  const { openModal, closeModal } = useStackedModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] =
    useState<boolean>(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] =
    useState<boolean>(false);
  const [id, setId] = useState<string>('');
  const [openEditItemModal, setOpenEditItemModal] = useState<boolean>(false);
  const [priceList, setPriceList] = useState<TPriceList>();
  const store = usePriceListStore();
  const params = useParams();
  const pathname = usePathname();

  const isLoading = store.isLoading;
  const error = store.error;

  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params, pathname]);

  useEffect(() => {
    if (pathname === routes.fsManager.finSuite.priceList.create) {
      setShouldOpenCreateModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }

    if (pathname === routes.fsManager.finSuite.priceList.update(id)) {
      setPriceList(store.getPriceListById(id));
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenEditModal(false);
    }
  }, [id]);

  useEffect(() => {
    if (shouldOpenCreateModal) {
      openModal(<PriceListFormModalView />);
    }
    if (shouldOpenEditModal) {
      openModal(<PriceListFormModalView priceList={priceList} />);
    }
  }, [shouldOpenCreateModal, shouldOpenEditModal, params]);

  useEffect(() => {
    if (openEditItemModal) {
      openModal(<PriceListItemFormModalView onClose={setOpenEditItemModal} />);
    } else closeModal();
  }, [openEditItemModal]);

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
          text="Something went wrong. Please try again later."
        />
      </div>
    );
  }

  return (
    <div className="@container">
      <div className="col-span-2 mt-11 flex justify-end gap-4">
        <ModalButton
          title="Preislist anlegen"
          label="Preislist anlegen"
          modalClassName="dark:bg-gray-30"
          icon={<PiPlusBold className="me-1.5 " />}
          color="primary"
          view={<PriceListFormModalView onClose={closeModal} />}
        />
      </div>
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="Preisliste"
        description="Übersicht über alle Preislisten. Hier werde mehrere Artikel gruppiert, die unter die Preisliste fallen."
        descriptionClassName="max-w-[352px]"
        className="border-0 pb-20"
      >
        <PriceListTable className="mt-9 w-full @xs:col-span-full" />
      </HorizontalFormBlockWrapper>

      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="Artikel der Preisliste"
        description="Übersicht über alle Artikel der Preislisten. Hier kannst du Preislisten Artikel verwalten."
        className="border-0 border-t border-dashed border-gray-300 pb-0 pt-10"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <ExportButton
            disabled
            variant="solid"
            data={[]}
            fileName="Preisliste Artikeln"
            header=""
            color={'primary'}
          />
        </div>
      </HorizontalFormBlockWrapper>

      <div>
        <PriceListItemTable className="mt-9 @xs:col-span-full" />
      </div>
    </div>
  );
}
