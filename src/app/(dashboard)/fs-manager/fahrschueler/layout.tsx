'use client';

import { useQuery, useQueryClient } from 'react-query';
import useFsManagerStore from 'store/fs-manager';
import { studentsData } from '@/utils/api/fs-manager/students-data';
import { useEffect } from 'react';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = useFsManagerStore();
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    error,
  }: { data: any; isLoading: boolean; error: any } = useQuery('students', {
    queryFn: async () => {
      const students = await studentsData.getAll();
      return { students };
    },
    retry: 3,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: true,
    onSuccess: () => {
      queryClient.invalidateQueries('students');
    },
  });

  useEffect(() => {
    store.setIsStudentLoading(isLoading);
    store.setStudents(data?.students?.data);
    store.setStudentError(error);
  }, [isLoading]);

  return <>{children}</>;
}
