'use client';

import PageHeader, { PageHeaderTypes } from '@/app/shared/page-header';
// import ImportButton from '@/app/shared/import-button';
import ExportButton from '@/app/shared/export-button';
import { PiPlusBold } from 'react-icons/pi';
import React from 'react';
import ModalButton from '@/app/shared/modal-button';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { invoiceData } from '@/data/invoice-data';
import VehicleContainerView from './create-edit/components/container';
import { PERMISSIONS } from '@/data/api/helper/auth';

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
          <ExportButton
            disabled
            data={invoiceData}
            fileName="fahrschulkurse"
            header="ID,Bezeichnung,Startdatum,Enddatum,Max Teilnehmer,Anzahl Teilnehmer,Status,Erstellungsdatum"
          />
          <ModalButton
            title="Fahrzeuge anlegen"
            label="Fahrzeuge anlegen"
            customSize="1710px"
            modalClassName="dark:bg-gray-30"
            icon={<PiPlusBold className="me-1.5 " />}
            color="primary"
            permission={PERMISSIONS.CREATE_VEHICLES}
            view={<VehicleContainerView onClose={closeModal} />}
            noPadding={false}
          />
        </div>
      </PageHeader>

      {children}
    </>
  );
}
