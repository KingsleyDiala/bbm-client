import { routes } from '@/config/routes';
import CourseTable from '@/app/shared/kursplanner/course-list/table';
import { invoiceData } from '@/data/invoice-data';
import { metaObject } from '@/config/site.config';

// Modal components
import CreateCourseModal from './create-edit';
import TableLayout from '../table-layout';

export const metadata = {
  ...metaObject('Kursplanner'),
};

const pageHeader = {
  title: 'Kursplanner',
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
      name: 'Kursplanner',
    },
  ],
};

export default function CoursePlannerPage() {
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
