import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
const NewRecord = dynamic(() => import('../new-entry/button'), { ssr: false });
import { useParams } from 'next/navigation';
import useStudentStore from 'store/fs-manager/students';
import { Skeleton } from '@/components/ui/skeleton';
import { TStudent } from 'store/fs-manager/types';
import { Button } from 'rizzui';
import { GrUpdate } from 'react-icons/gr';
import { useTranslations } from 'next-intl';

const StudentDetailHeader = (props: {
  student?: TStudent;
  isLoading: boolean;
  refresh: VoidFunction;
}) => {
  const param = useParams();
  const store = useStudentStore();
  const [id, setId] = useState('');
  const t = useTranslations('dashboard');

  useEffect(() => {
    // Check that id is not undefined
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  const student = props.student
    ? props.student
    : store?.students?.find((student) => student.id === id);

  if (!student) {
    return <div className="flex h-[70px] items-center justify-between"></div>;
  }

  if (props.isLoading) {
    return (
      <div className="flex h-[70px] items-center justify-between">
        <div className="flex flex-col justify-center gap-2">
          <Skeleton className="h-9 w-80" />
          <Skeleton className="h-4 w-28" />
        </div>
        <div className="flex gap-3">
          <Button
            onClick={props.refresh}
            isLoading={props.isLoading}
            title={t('actions.refresh')}
            variant="flat"
          >
            <GrUpdate size={15} />
          </Button>
          <Skeleton className="h-10 w-44" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[70px] items-center justify-between">
      {props.student && (
        <>
          <div className="hidden flex-col justify-center gap-1 sm:visible sm:flex">
            <h1>
              {student.first_name +
                ' ' +
                student.middle_name +
                ' ' +
                student.last_name}
            </h1>
            <p>ID: {student.id}</p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={props.refresh}
              isLoading={props.isLoading}
              title={t('actions.refresh')}
              variant="flat"
            >
              <GrUpdate size={15} />
            </Button>
            <NewRecord student={student} />
          </div>
        </>
      )}
    </div>
  );
};

export default StudentDetailHeader;
