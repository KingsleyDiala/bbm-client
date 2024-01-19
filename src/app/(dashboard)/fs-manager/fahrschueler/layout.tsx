'use client';

import { useQuery } from 'react-query';
import useFsManagerStore from 'store/fs-manager';
import { studentsData } from '@/data/api/fs-manager/students-data';
import { useEffect } from 'react';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = useFsManagerStore();

  const {
    data,
    isLoading,
    error,
  }: { data: any; isLoading: boolean; error: any } = useQuery('countries', {
    queryFn: async () => {
      const students = await studentsData.getAll();
      return { students };
    },
    retry: 3,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    store.setIsStudentLoading(isLoading);
    store.setStudents(data?.students?.data);
    store.setError(error);
  }, [isLoading]);
  
  return <>{children}</>;
}
