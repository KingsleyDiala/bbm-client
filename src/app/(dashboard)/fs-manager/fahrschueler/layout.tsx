'use client';

import { useQuery, useQueryClient } from 'react-query';
import useStudentStore from 'store/fs-manager/students';
import { studentsApi } from '@/utils/api/fs-manager/students-api';
import { useEffect } from 'react';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = useStudentStore();
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    error,
  }: { data: any; isLoading: boolean; error: any } = useQuery('students', {
    queryFn: async () => {
      const students = await studentsApi.getAll();
      return { students };
    },
    retry: 3,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: true,
  });

  useEffect(() => {
    store.setIsStudentLoading(isLoading);
    store.setStudents(data?.students?.data);
    store.setStudentError(error);
  }, [isLoading]);

  return <>{children}</>;
}
