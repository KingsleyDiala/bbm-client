import { routes } from '@/config/routes';

import { invoiceData } from '@/data/invoice-data';
import { metaObject } from '@/config/site.config';

// Modal components
import TableLayout from '../table-layout';
import dynamic from 'next/dynamic';
const CreateBenefactorModal = dynamic(() => import('./create-edit'), {
  ssr: false,
});
const BenefactorsTable = dynamic(
  () => import('@/app/shared/kostentraeger/benefactor-list/table'),
  { ssr: false }
);

export const metadata = {
  ...metaObject('Kostenträger'),
};

const pageHeader = {
  title: 'Kostenträger',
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
      name: 'Kostenträger',
    },
  ],
};

export default function BenefactorsPage() {
  return (
    <TableLayout
      title={pageHeader.title}
      breadcrumb={pageHeader.breadcrumb}
      data={invoiceData}
      fileName="instructor_data"
      header="ID,Name,Email,Amount,Status,Created,Balance"
    >
      <BenefactorsTable />

      <CreateBenefactorModal />
    </TableLayout>
  );
}
