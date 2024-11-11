import { invoiceData } from '@/data/invoice-data';
import TableLayout from '../table-layout';
import { metaObject } from '@/config/site.config';
import InstructorTable from '@/app/shared/instructors/instructor-list/instructor-table';
import { setAuthorization } from '@/utils/api-core';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/auth-options';
import InstructorDetailView from '../details';
import CreateEditInstructorModal from '../create-edit';

export const metadata = {
  ...metaObject('Instructor Table'),
};

const pageHeader = {
  title: 'Fahrlehrer',
  breadcrumb: [
    {
      name: 'Apps',
    },
    {
      name: 'FS Manager',
    },
    {
      name: 'Fahrlehrer',
    },
  ],
};

export default async function FahrlehrerPage() {
  const session: any = await getServerSession(authOptions);

  // Set Authorization header
  setAuthorization(session?.user?.apiToken);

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
