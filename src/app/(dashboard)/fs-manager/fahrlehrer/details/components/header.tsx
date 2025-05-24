import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import useInstructorStore from 'store/fs-manager/instructors';
import { Skeleton } from '@/components/ui/skeleton';
import { TInstructor } from 'store/fs-manager/types';

const InstructorDetailHeader = (props: { instructor?: TInstructor }) => {
  const param = useParams();
  const store = useInstructorStore();
  const [id, setId] = useState('');

  useEffect(() => {
    // Check that id is not undefined
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  const instructor = props.instructor
    ? props.instructor
    : store?.instructors?.find((instructor) => instructor.id === id);

  if (!instructor) {
    return (
      <div className="flex h-[70px] items-center justify-between">
        <div className="flex flex-col justify-center gap-2">
          <Skeleton className="h-9 w-80" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[70px] items-center justify-between">
      <div className="hidden flex-col justify-center gap-1 sm:visible sm:flex">
        <h1>
          {instructor.first_name +
            ' ' +
            instructor.middle_name +
            ' ' +
            instructor.last_name}
        </h1>
        <p>ID: {instructor.id}</p>
      </div>
    </div>
  );
};

export default InstructorDetailHeader;
