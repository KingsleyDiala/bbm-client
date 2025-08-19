'use client';

import { invoiceData } from '@/data/invoice-data';
import dynamic from 'next/dynamic';
import { useNavigationTranslation } from '@/hooks/use-enhanced-translation';

// Dynamically import heavy UI components for performance
const TableLayout = dynamic(() => import('../table-layout'), { ssr: false });
const InstructorTable = dynamic(
  () => import('@/app/shared/instructors/instructor-list/instructor-table'),
  { ssr: false }
);
const InstructorDetailView = dynamic(() => import('../details'), {
  ssr: false,
});
const CreateEditInstructorModal = dynamic(() => import('../create-edit'), {
  ssr: false,
});

export default function PageWrapper() {
  const { t } = useNavigationTranslation();

  const pageHeader = {
    title: t('pageHeaders.fahrlehrer'),
    breadcrumb: [
      {
        name: t('breadcrumbs.apps'),
      },
      {
        name: t('breadcrumbs.fsManager'),
      },
      {
        name: t('breadcrumbs.fahrlehrer'),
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
      <InstructorTable />
      <InstructorDetailView />
      <CreateEditInstructorModal />
    </TableLayout>
  );
}
