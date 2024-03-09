import React, { useEffect, useState } from 'react';
import type { StudentType } from 'store/fs-manager/types';
import useStudentStore from 'store/fs-manager/students';
import { useParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

const StudentCreateHeader = () => {
  const param = useParams();
  const [id, setId] = useState<string>('');

  const student: StudentType | undefined = useStudentStore(
    (state) => state?.students?.find((student) => (student.id === id ? id : ''))
  );

  useEffect(() => {
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  if (!student) {
    return (
      <div className="flex h-[90px] items-center justify-between border-b border-gray-200">
        <div className="flex flex-col justify-center">
          <Skeleton className="h-10 w-80" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[90px] items-center justify-between border-b border-gray-200">
      <div className="flex flex-col justify-center">
        <h1>
          {student.firstName +
            ' ' +
            student.middleName +
            ' ' +
            student.lastName}
        </h1>
      </div>
    </div>
  );
};

export default StudentCreateHeader;
