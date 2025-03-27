'use client';

import { useQuery } from 'react-query';
import useStudentStore from 'store/fs-manager/students';
import React from 'react';
import toast from 'react-hot-toast';
import studentApi from '@/data/api/fs-manager/students-api';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = useStudentStore();

  useQuery('students', studentApi.getAll, {
    // Cache settings: data remains fresh for 5 minutes, cached for 30 minutes
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes

    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s

    // Refetch every minute seconds to keep data fresh while focused
    refetchInterval: 2 * 60 * 1000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,

    // Callbacks for success, error, and settled states
    onSuccess: (data) => {
      store.setStudents(data.data);
    },
    onError: (error: unknown) => {
      const errorMessage =
        (error as Error).message ||
        'An error occurred while loading classes data.';
      store.setStudentError((error as Error).message);
      toast.error(`Klassen konnten nicht geladen werden: ${errorMessage}`);
      console.error('Error fetching classes:', error);
    },
    onSettled: () => {
      store.setIsStudentLoading(false);
    },
  });

  return <>{children}</>;
}
