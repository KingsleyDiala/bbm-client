'use client';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { TInstructor } from 'store/fs-manager/types';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { useQuery } from '@tanstack/react-query';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import InstructorDetailsHeader from './components/header';
import InstructorDetailsBody from './components/body';
import Footer from './components/footer';

const InstructorDetailView = () => {
  const { openModal, closeModal } = useStackedModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const instructorId = params?.id?.[0] as string | undefined;

  useEffect(() => {
    if (
      instructorId &&
      (pathname as string) ===
        routes.fsManager.instructors.details(instructorId)
    ) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname, instructorId]);

  const handleClose = useCallback(() => {
    closeModal();
    router.push(routes.fsManager.instructors.index);
  }, [closeModal, router]);

  useEffect(() => {
    if (shouldOpenModal && instructorId) {
      openModal(
        <InstructorView instructorId={instructorId} onClose={handleClose} />,
        {
          size: '5xl',
          className: 'max-w-[1900px]',
          isDismissible: false,
        }
      );
    }
  }, [shouldOpenModal, instructorId]);

  return null;
};

export default InstructorDetailView;

export function InstructorView(props: {
  instructor?: TInstructor;
  instructorId?: string;
  onClose?: VoidFunction;
}) {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const hasShownErrorRef = useRef(false);

  const id = props.instructor?.id || props.instructorId;

  // Fetch the instructor from database
  const instructorQuery = useQuery({
    queryKey: ['instructor', id ?? ''],
    queryFn: async () => {
      const response = await instructorApi.fetch(id!);
      // Since we're passing an id, fetch returns a single instructor
      return {
        ...response,
        data: response.data as TInstructor,
      };
    },
    enabled: !!id,
  });

  // Handle error with useEffect (TanStack Query v5 pattern)
  useEffect(() => {
    if (instructorQuery.error && !hasShownErrorRef.current) {
      hasShownErrorRef.current = true;
      const error = instructorQuery.error as any;
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('toast.errors.loadInstructor');
      showError(errorMessage, { title: t('error') });
    }
    if (!instructorQuery.error) {
      hasShownErrorRef.current = false;
    }
  }, [instructorQuery.error, t, showError]);

  // Only show loading spinner on initial fetch (when no cached data exists)
  // Background refetches keep showing existing data for better UX
  const isLoading = instructorQuery.isLoading;

  return (
    <div className="relative flex h-[90vh] w-full flex-col px-[5px]">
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
      <div className="flex-none">
        <Footer
          instructor={instructorQuery.data?.data as TInstructor}
          onClose={props.onClose}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
