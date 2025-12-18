'use client';

import dynamic from 'next/dynamic';
import { useNavigationTranslation } from '@/hooks/use-translation';

// Dynamically import heavy UI components for performance
const TableLayout = dynamic(
  () => import('../../../../../(other-pages)/tables/table-layout'),
  {
    ssr: false,
  }
);
const StudentsTable = dynamic(() => import('../student-table'), { ssr: false });
const StudentDetailView = dynamic(() => import('../details'), { ssr: false });

export default function PageWrapper() {
  const { t } = useNavigationTranslation();

  const pageHeader = {
    title: t('pageHeaders.fahrschueler'),
    breadcrumb: [
      {
        name: t('breadcrumbs.apps'),
      },
      {
        name: t('breadcrumbs.fsManager'),
      },
      {
        name: t('breadcrumbs.fahrschueler'),
      },
    ],
  };

  return (
    <TableLayout title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
      <StudentsTable />
      <StudentDetailView />
    </TableLayout>
  );
}
