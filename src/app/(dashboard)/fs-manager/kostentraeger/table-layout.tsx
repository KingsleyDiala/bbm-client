'use client';

import PageHeader, { PageHeaderTypes } from '@/app/shared/page-header';
// import ImportButton from '@/app/shared/import-button';
import ExportButton from '@/app/shared/export-button';
import { PiPlusBold } from 'react-icons/pi';
import React from 'react';
import ModalButton from '@/app/shared/modal-button';
import BenefactorContainerView from './[[...id]]/create-edit/components/container';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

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
  const { closeModal } = useStackedModal();

  return (
    <>
      <PageHeader title={props.title} breadcrumb={props.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton data={data} fileName={fileName} header={header} />
          <ModalButton
            title="Kostenträger anlegen"
            label="Kostenträger anlegen"
            customSize="1000px"
            modalClassName="dark:bg-gray-30"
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
