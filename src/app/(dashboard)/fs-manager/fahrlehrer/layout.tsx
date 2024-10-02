'use client';

import { useQuery } from 'react-query';
import useInstructorStore from 'store/fs-manager/instructors';
import { useEffect } from 'react';
import React from 'react';
import instructorApi from '@/data/api/fs-manager/instructor-api';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = useInstructorStore();

  const {
    data,
    isLoading,
    error,
  }: { data: any; isLoading: boolean; error: any } = useQuery('instructors', {
    queryFn: async () => {
      const students = await instructorApi.getAll();
      return { students };
    },
    retry: 3,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: true,
  });

  useEffect(() => {
    store.setIsInstructorLoading(isLoading);
    store.setInstructor(data?.students?.data);
    store.setInstructorError(error);
  }, [isLoading]);
  return <>{children}</>;
}
