import { invoiceData } from '@/data/invoice-data';
import TableLayout from '../../../tables/table-layout';
import { metaObject } from '@/config/site.config';
import StudentsTable from '../student-table';
import { setAuthorization } from '@/utils/api-core';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/auth-options';
import StudentDetailView from '../details';
import CreateStudentModal from '../create';
import EditStudentModal from '../edit';

import { studentsData } from '@/utils/api/fs-manager/students-data';

export const metadata = {
  ...metaObject('Students Table'),
};

const pageHeader = {
  title: 'Students',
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
  const session: any = await getServerSession(authOptions);

  // Set Authorization header
  setAuthorization(session?.user?.apiToken);

  return (
    <TableLayout
      title={pageHeader.title}
      breadcrumb={pageHeader.breadcrumb}
      data={invoiceData}
      fileName="students_data"
      header="ID,Name,Email,Amount,Status,Created, Balance"
    >
      <StudentsTable />
      <StudentDetailView />
      <CreateStudentModal />
      <EditStudentModal />
    </TableLayout>
  );
}
