import { routes } from '@/config/routes';
import TestTable from '@/app/shared/preufungen/test-list/table';
import { invoiceData } from '@/data/invoice-data';
import { metaObject } from '@/config/site.config';

// Modal components
import CreateEditTestModal from './create-edit';
import React from 'react';
import TableLayout from '../table-layout';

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
    <TableLayout
      title={pageHeader.title}
      breadcrumb={pageHeader.breadcrumb}
      data={invoiceData}
      fileName="fahrschulPrüfungen"
      header="ID,Bezeichnung,Startdatum,Enddatum,Max Teilnehmer,Anzahl Teilnehmer,Status,Erstellungsdatum"
    >
      <TestTable />

      <CreateEditTestModal />
    </TableLayout>
  );
}
