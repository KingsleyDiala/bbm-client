'use client';
import React, { useEffect, useState } from 'react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import useInstructorStore from 'store/fs-manager/instructors';
import { TInstructor } from 'store/fs-manager/types';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import { useCommonTranslation } from '@/hooks/use-translation';
import InstructorDetailsHeader from './components/header';
import InstructorDetailsBody from './components/body';
import Footer from './components/footer';

const InstructorDetailView = () => {
  const { openModal } = useStackedModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const store = useInstructorStore();

  useEffect(() => {
    const instructor = store.getInstructor(params?.id?.[0]);
    if (
      !!instructor &&
      (pathname as string) ===
        routes.fsManager.fahrlehrer.details(params?.id?.[0])
    ) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname, store.instructors]);

  useEffect(() => {
    if (shouldOpenModal) {
      openModal(<InstructorView />, {
        size: '5xl',
        className: 'max-w-[1710px]',
        isDismissible: false,
      });
    }
  }, [shouldOpenModal]);

  return null;
};

export default InstructorDetailView;

export function InstructorView(props: {
  instructor?: TInstructor;
  onClose?: VoidFunction;
}) {
  const { t } = useCommonTranslation();

  // Fetch the instructor from database
  const instructorQuery = useQuery({
    queryKey: ['instructor', props.instructor?.id ?? ''],
    queryFn: async () => {
      const response = await instructorApi.fetch(props.instructor?.id ?? '');
      // Since we're passing an id, fetch returns a single instructor
      return {
        ...response,
        data: response.data as TInstructor,
      };
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('toast.errors.loadInstructor');
      toast.error(errorMessage);
    },
    enabled: !!props.instructor?.id,
  });

  // Only show loading spinner on initial fetch (when no cached data exists)
  // Background refetches keep showing existing data for better UX
  const isLoading = instructorQuery.isLoading;

  return (
    <div className="relative flex h-[90vh] w-full flex-col">
      {/* Header - fixed at top */}
      <div className="flex-none">
        <InstructorDetailsHeader
          isLoading={isLoading}
          isRefreshing={instructorQuery.isFetching}
          instructor={instructorQuery.data?.data}
          refresh={instructorQuery.refetch}
        />
      </div>
      {/* Body - scrollable, flex-1 with min-h-0 for Safari */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <InstructorDetailsBody
          instructor={instructorQuery.data?.data}
          isLoading={isLoading}
          onRefresh={instructorQuery.refetch}
        />
      </div>
      {/* Footer - fixed at bottom, flex-none prevents Safari shrinking */}
      <div className="flex-none pb-2">
        <Footer
          instructor={instructorQuery.data?.data as TInstructor}
          onClose={props.onClose}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
