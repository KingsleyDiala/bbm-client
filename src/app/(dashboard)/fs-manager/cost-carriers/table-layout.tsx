'use client';

import PageHeader, { PageHeaderTypes } from '@/app/shared/page-header';
import { PiPlusBold } from 'react-icons/pi';
import React from 'react';
import ModalButton from '@/app/shared/modal-button';
import BenefactorContainerView from './[[...id]]/create-edit/components/container';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';

export default function TableLayout({
  children,
  ...props
}: React.PropsWithChildren<PageHeaderTypes>) {
  const { t } = useCommonTranslation();
  const { closeModal } = useStackedModal();

  return (
    <>
      <PageHeader title={props.title} breadcrumb={props.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ModalButton
            title={t('operations.benefactor.create')}
            label={t('operations.benefactor.create')}
            customSize="1000px"
            noPadding={false}
            icon={<PiPlusBold className="me-1.5 " />}
            color="primary"
            view={<BenefactorContainerView onClose={closeModal} />}
          />
        </div>
      </PageHeader>

      {children}
    </>
  );
}
