import React, {useState, useEffect} from 'react'
import NewRecord from '../new-record-button';
import { useParams } from 'next/navigation';
import useFsManagerStore from 'store/fs-manager';
import { Skeleton } from '@/components/ui/skeleton';


const StudentDetailHeader = () => {
  const param = useParams();
  const store = useFsManagerStore();
  const [id, setId] = useState('');

  useEffect(() => {
    // Check that id is not undefined
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  const student = store?.students?.find((student) => student.id === id);

  if (!student) {
    return (
      <div className="h-[90px] flex justify-between items-center">
        <div className="flex flex-col justify-center gap-2">
          <Skeleton className="w-80 h-9" />
          <Skeleton className="w-28 h-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-[90px] flex justify-between items-center">
      <div className="flex flex-col justify-center">
        <h1>{ student.firstName + ' ' + student.middleName + ' ' + student.lastName }</h1>
        <p>ID: {student.id}</p>
      </div>
      <div>
        <NewRecord />
      </div>
    </div>
  );
}

export default StudentDetailHeader;