import TableLayout from '../../../tables/table-layout';
import { metaObject } from '@/config/site.config';
import StudentsTable from '../student-table';
import StudentDetailView from '../details';
import CreateEditStudentModal from '../create-edit';

export const metadata = {
  ...metaObject('Daten der Schüler'),
};

const pageHeader = {
  title: 'Fahrschüler',
  breadcrumb: [
    {
      name: 'Apps',
    },
    {
      name: 'FS Manager',
    },
    {
      name: 'Fahrschüler',
    },
  ],
};

export default async function FahrschuelerPage() {
  return (
    <TableLayout title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
      <StudentsTable />
      <StudentDetailView />
      <CreateEditStudentModal />
    </TableLayout>
  );
}
