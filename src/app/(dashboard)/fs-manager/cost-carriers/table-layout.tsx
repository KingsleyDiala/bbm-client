'use client';

import PageHeader, { PageHeaderTypes } from '@/app/shared/page-header';
// import ImportButton from '@/app/shared/import-button';
import ExportButton from '@/app/shared/export-button';
import { PiPlusBold } from 'react-icons/pi';
import React from 'react';
import ModalButton from '@/app/shared/modal-button';
import BenefactorContainerView from './[[...id]]/create-edit/components/container';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';

type TableLayoutProps = {
  data: unknown[];
  header: string;
  fileName: string;
} & PageHeaderTypes;

export default function TableLayout({
  data,
  header,
  fileName,
  children,
  ...props
}: React.PropsWithChildren<TableLayoutProps>) {
  const { t } = useCommonTranslation();
  const { closeModal } = useStackedModal();

  return (
    <>
      <PageHeader title={props.title} breadcrumb={props.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton data={data} fileName={fileName} header={header} />
          <ModalButton
            title={t('operations.benefactor.create')}
            label={t('operations.benefactor.create')}
            customSize="1000px"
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
