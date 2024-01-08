import { invoiceData } from '@/data/invoice-data';
import TableLayout from '../../../tables/table-layout';
import { metaObject } from '@/config/site.config';
import StudentsTable from '../student-table';
import { studentsData } from '@/data/fahrschule/students-data';
import { setAuthorization } from '@/utils/api-core';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/auth-options';
import StudentDetailView from '../details/student-details';
import CreateStudentModal from '../create-student';
import EditStudentModal from '../edit-student';

export const metadata = {
  ...metaObject('Students Table'),
};

const pageHeader = {
  title: 'Students Table',
  breadcrumb: [
    {
      name: 'Apps',
    },
    {
      name: 'FS Manager',
    },
    {
      name: 'Fahrschueler',
    },
  ],
};

export default async function FahrschuelerPage() {
  const session: any = await getServerSession(authOptions);

  // Set Auhorization header
  setAuthorization(session?.user?.apiToken);

  const students = async () => {
    const response = await studentsData.getAll();
    const data = response.data;

    // Add random number to each student in data array
    data.forEach((student: any) => {
      // Random number to 35
      const random = Math.floor(Math.random() * 35 + 1);
      student.amount = invoiceData[random].amount;
      student.avatar = invoiceData[random].avatar;
      student.status = invoiceData[random].status;
      student.class = student.class[0];
    });

    return data;
  };

  return (
    <TableLayout
      title={pageHeader.title}
      breadcrumb={pageHeader.breadcrumb}
      data={invoiceData}
      fileName="invoice_data"
      header="ID,Name,Username,Avatar,Email,Due Date,Amount,Status,Created At"
    >
      <StudentsTable data={await students()} />
      <StudentDetailView />
      <CreateStudentModal />
      <EditStudentModal />
    </TableLayout>
  );
}
