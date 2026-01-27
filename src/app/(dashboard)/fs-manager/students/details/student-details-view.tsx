import React, { useEffect, useRef } from 'react';
import studentApi from '@/data/api/fs-manager/students-api';
import toast from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';
import { TStudent } from 'store/fs-manager/types';
import StudentEntries from '../new-entries/new-entries';
import StudentDetailsBody from './components/body';
import Footer from './components/footer';
import StudentDetailsHeader from './components/header';
import { QUERY_KEYS } from '@/config/query-config';

// StudentDetailsView is now the default export for dynamic import
export default function StudentDetailsView(props: {
  student?: TStudent;
  onClose?: VoidFunction;
}) {
  // Fetch the student from database
  // Uses QUERY_KEYS.STUDENT for consistent cache invalidation
  const studentQuery = useQuery({
    queryKey: [QUERY_KEYS.STUDENT, props.student?.id ?? ''],
    queryFn: () => studentApi.getOne(props.student?.id ?? ''),
    enabled: !!props.student?.id,
  });

  // Handle error (v5 pattern) - use ref to prevent duplicate toasts
  const hasShownErrorRef = useRef(false);
  useEffect(() => {
    if (studentQuery.error && !hasShownErrorRef.current) {
      hasShownErrorRef.current = true;
      toast.error('Fehler beim Laden des Schülers.');
    }
    if (!studentQuery.error) {
      hasShownErrorRef.current = false;
    }
  }, [studentQuery.error]);

  // Only show loading spinner on initial fetch (when no cached data exists)
  // Background refetches keep showing existing data for better UX
  const isLoading = studentQuery.isLoading;

  return (
    <StudentEntries>
      <div className="relative flex h-[90vh] w-full flex-col px-[5px]">
        {/* Header - fixed at top */}
        <div className="flex-none">
          <StudentDetailsHeader
            isLoading={isLoading}
            isRefreshing={studentQuery.isFetching}
            student={studentQuery.data?.data}
            refresh={studentQuery.refetch}
          />
        </div>
        {/* Body - scrollable, flex-1 with min-h-0 for Safari */}
        <div className="min-h-0 flex-1 overflow-hidden">
          <StudentDetailsBody
            error={studentQuery.error}
            refetch={studentQuery.refetch}
            student={studentQuery.data?.data}
            isLoading={isLoading}
            isError={studentQuery.isError}
          />
        </div>
        {/* Footer - fixed at bottom, flex-none prevents Safari shrinking */}
        <div className="flex-none">
          <Footer
            student={studentQuery.data?.data}
            onClose={props.onClose}
            isLoading={isLoading}
          />
        </div>
      </div>
    </StudentEntries>
  );
}
