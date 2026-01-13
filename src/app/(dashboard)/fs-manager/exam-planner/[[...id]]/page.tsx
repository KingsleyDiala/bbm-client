'use client';

import { routes } from '@/config/routes';
import TestTable from '@/app/shared/exams/test-list/table';
import { invoiceData } from '@/data/invoice-data';
import { useTranslations } from 'next-intl';

// Modal components
import CreateEditTestModal from './create-edit';
import React from 'react';
import TableLayout from '../table-layout';

export default function TestsPage() {
  const t = useTranslations('common');

  const pageHeader = {
    title: t('pageHeaders.testPlanner'),
    breadcrumb: [
      {
        href: routes.fsManager.students.index,
        name: t('pageHeaders.apps'),
      },
      {
        href: routes.drivingSchool,
        name: t('pageHeaders.fsManager'),
      },
      {
        name: t('pageHeaders.testPlanner'),
      },
    ],
  };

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
