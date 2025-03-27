import Link from 'next/link';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/button';
import PageHeader from '@/app/shared/page-header';
import TestTable from '@/app/shared/preufungen/test-list/table';
import { PiPlusBold } from 'react-icons/pi';
import { invoiceData } from '@/data/invoice-data';
import ExportButton from '@/app/shared/export-button';
import { metaObject } from '@/config/site.config';

// Modal components
import CreateEditTestModal from './create-edit';
import React from 'react';

export const metadata = {
  ...metaObject('Prüfungen'),
};

const pageHeader = {
  title: 'Prüfungen',
  breadcrumb: [
    {
      href: routes.fsManager.fahrschueler.index,
      name: 'Apps',
    },
    {
      href: routes.fsManager.fahrschule,
      name: 'FS Manager',
    },
    {
      name: 'Prüfungen',
    },
  ],
};

export default function TestsPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={invoiceData}
            fileName="fahrschulPrüfungen"
            header="ID,Bezeichnung,Startdatum,Enddatum,Max Teilnehmer,Anzahl Teilnehmer,Status,Erstellungsdatum"
          />
          <Link
            href={routes.fsManager.pruefungsplaner.create}
            className="w-full @lg:w-auto"
          >
            <Button
              tag="span"
              className="w-full bg-primary hover:bg-primary-dark @lg:w-auto dark:text-white dark:active:bg-gray-100"
            >
              <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
              Prüfung anlegen
            </Button>
          </Link>
        </div>
      </PageHeader>

      <TestTable />

      <CreateEditTestModal />
    </>
  );
}
