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
import { useTranslations } from 'next-intl';
import { useAuth } from '@/hooks/use-auth';
import { PERMISSIONS } from '@/data/api/helper/auth';

const PriceListFormModalView = dynamic(
  () => import('./modal/price-lists/create-edit-price-list')
);

const PriceListItemFormModalView = dynamic(
  () => import('./modal/price-lists/create-edit-price-list-item')
);

export default function PriceListsView() {
  const { openModal, closeModal } = useStackedModal();
  const t = useTranslations('pages.priceLists');
  const { can } = useAuth();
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

  // RBAC permission checks
  const canCreatePriceLists = can.hasPermission(PERMISSIONS.CREATE_INVOICES);
  const canUpdatePriceLists = can.hasPermission(PERMISSIONS.UPDATE_INVOICES);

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
      openModal(<PriceListFormModalView onClose={closeModal} />, {
        noPadding: false,
      });
    }
    if (shouldOpenEditModal) {
      openModal(
        <PriceListFormModalView priceList={priceList} onClose={closeModal} />,
        { noPadding: false }
      );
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
        <Empty image={<EmptyProductBoxIcon />} text={t('errorMessage')} />
      </div>
    );
  }

  return (
    <div className="@container">
      {canCreatePriceLists && (
        <div className="col-span-2 mt-11 flex justify-end gap-4">
          <ModalButton
            title={t('createPriceListButton')}
            label={t('createPriceListButton')}
            modalClassName="dark:bg-gray-30"
            icon={<PiPlusBold className="me-1.5 " />}
            color="primary"
            noPadding={false}
            view={<PriceListFormModalView onClose={closeModal} />}
          />
        </div>
      )}
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('priceListsTitle')}
        description={t('priceListsDescription')}
        descriptionClassName="max-w-[352px]"
        className="border-0 pb-20"
      >
        <PriceListTable
          className="mt-9 w-full @xs:col-span-full"
          canEditItem={canUpdatePriceLists}
          canAddItem={canCreatePriceLists}
          canArchiveItem={canUpdatePriceLists}
        />
      </HorizontalFormBlockWrapper>

      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('priceListItemsTitle')}
        description={t('priceListItemsDescription')}
        className="border-0 border-t border-dashed border-gray-300 pb-0 pt-10"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <ExportButton
            disabled
            variant="solid"
            data={[]}
            fileName={t('exportFileName')}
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
