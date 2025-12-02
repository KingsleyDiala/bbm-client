import { routes } from '@/config/routes';
import VehiclesTable from '@/app/shared/fahrzeuge/vehicle-list/table';
import { invoiceData } from '@/data/invoice-data';
import { metaObject } from '@/config/site.config';

// Modal components
import React from 'react';
import TableLayout from '../table-layout';
import CreateEditVehicleModal from '../create-edit';
import VehicleDetailView from '../details';

export const metadata = {
  ...metaObject('Fahrzeuge'),
};

const pageHeader = {
  title: 'Fahrzeuge',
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
      name: 'Fahrzeuge',
    },
  ],
};

export default function VehiclesPage() {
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
