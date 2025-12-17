'use client';

import { routes } from '@/config/routes';
import VehiclesTable from '@/app/shared/fahrzeuge/vehicle-list/table';
import { invoiceData } from '@/data/invoice-data';
import { useTranslations } from 'next-intl';

// Modal components
import React from 'react';
import TableLayout from '../table-layout';
import CreateEditVehicleModal from '../create-edit';
import VehicleDetailView from '../details';

export default function VehiclesPage() {
  const t = useTranslations('common');

  const pageHeader = {
    title: t('pageHeaders.vehicles'),
    breadcrumb: [
      {
        href: routes.fsManager.fahrschueler.index,
        name: t('pageHeaders.apps'),
      },
      {
        href: routes.fsManager.fahrschule,
        name: t('pageHeaders.fsManager'),
      },
      {
        name: t('pageHeaders.vehicles'),
      },
    ],
  };

  return (
    <TableLayout
      title={pageHeader.title}
      breadcrumb={pageHeader.breadcrumb}
      data={invoiceData}
      fileName="instructor_data"
      header="ID,Name,Email,Amount,Status,Created,Balance"
    >
      <VehiclesTable />
      <VehicleDetailView />
      <CreateEditVehicleModal />
    </TableLayout>
  );
}
