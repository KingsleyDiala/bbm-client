'use client';

import { routes } from '@/config/routes';
import CourseTable from '@/app/shared/kursplanner/course-list/table';
import { invoiceData } from '@/data/invoice-data';
import { useTranslations } from 'next-intl';

// Modal components
import CreateCourseModal from './create-edit';
import TableLayout from '../table-layout';

export default function CoursePlannerPage() {
  const t = useTranslations('common');

  const pageHeader = {
    title: t('pageHeaders.coursePlanner'),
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
        name: t('pageHeaders.coursePlanner'),
      },
    ],
  };

  return (
    <TableLayout
      title={pageHeader.title}
      breadcrumb={pageHeader.breadcrumb}
      data={invoiceData}
      fileName="fahrschulkurse"
      header="ID,Bezeichnung,Startdatum,Enddatum,Max Teilnehmer,Anzahl Teilnehmer,Status,Erstellungsdatum"
    >
      <CourseTable />

      <CreateCourseModal />
    </TableLayout>
  );
}
