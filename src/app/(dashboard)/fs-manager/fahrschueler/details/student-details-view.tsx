import studentApi from '@/data/api/fs-manager/students-api';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import { TStudent } from 'store/fs-manager/types';
import StudentEntries from '../new-entries/new-entries';
import StudentDetailsBody from './components/body';
import Footer from './components/footer';
import StudentDetailsHeader from './components/header';

// StudentDetailsView is now the default export for dynamic import
export default function StudentDetailsView(props: {
  student?: TStudent;
  onClose?: VoidFunction;
}) {
  // Fetch the student from database
  const studentQuery = useQuery({
    queryKey: ['student', props.student?.id ?? ''],
    queryFn: () => studentApi.getOne(props.student?.id ?? ''),
    onError: () => toast.error('Fehler beim Laden des Schülers.'),
    enabled: !!props.student?.id,
  });

  const isLoading =
    studentQuery.isLoading ||
    studentQuery.isFetching ||
    studentQuery.isRefetching;

  return (
    <StudentEntries>
      <div className=" relative h-[86vh] min-h-[800px] w-[100%] px-[5px]">
        <StudentDetailsHeader
          isLoading={isLoading}
          student={studentQuery.data?.data}
          refresh={studentQuery.refetch}
        />
        <StudentDetailsBody
          error={studentQuery.error}
          refetch={studentQuery.refetch}
          student={studentQuery.data?.data}
          isLoading={isLoading}
          isError={studentQuery.isError}
        />
        <Footer student={studentQuery.data?.data} onClose={props.onClose} />
      </div>
    </StudentEntries>
  );
}
