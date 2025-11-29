'use client';
import React, { useEffect, useState } from 'react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import dynamic from 'next/dynamic';
import useInstructorStore from 'store/fs-manager/instructors';
import { TInstructor } from 'store/fs-manager/types';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import { useCommonTranslation } from '@/hooks/use-translation';

// Dynamically import heavy detail subcomponents for performance
const InstructorDetailsHeader = dynamic(() => import('./components/header'), {
  ssr: false,
});
const InstructorDetailsBody = dynamic(() => import('./components/body'), {
  ssr: false,
});
const Footer = dynamic(() => import('./components/footer'), { ssr: false });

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
        className: 'max-w-[1900px]',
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

  const isLoading =
    instructorQuery.isLoading ||
    instructorQuery.isFetching ||
    instructorQuery.isRefetching;

  return (
    <div className=" relative h-[86vh] min-h-[800px] w-[100%] px-[5px]">
      <InstructorDetailsHeader
        isLoading={isLoading}
        instructor={instructorQuery.data?.data}
        refresh={instructorQuery.refetch}
      />
      <InstructorDetailsBody
        instructor={instructorQuery.data?.data}
        isLoading={isLoading}
        onRefresh={instructorQuery.refetch}
      />
      <Footer
        instructor={instructorQuery.data?.data as TInstructor}
        onClose={props.onClose}
      />
    </div>
  );
}
