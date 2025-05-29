'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import Footer from './components/footer';
import InstructorDetailsBody from './components/body';
import InstructorDetailsHeader from './components/header';
import useInstructorStore from 'store/fs-manager/instructors';
import { useTheme } from 'next-themes';
import { TInstructor } from 'store/fs-manager/types';

const InstructorDetailView = () => {
  const { openModal } = useCustomModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const store = useInstructorStore();
  const theme = useTheme();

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
      openModal({
        view: <InstructorView />,
        size: '5xl',
        className: 'max-w-[1710px] dark:bg-gray-30',
        isDismissible: false,
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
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
  return (
    <div className=" relative h-[86vh] min-h-[800px] w-[100%] px-[5px]">
      <InstructorDetailsHeader instructor={props.instructor} />
      <InstructorDetailsBody instructor={props.instructor} />
      <Footer
        instructor={props.instructor as TInstructor}
        onClose={props.onClose}
      />
    </div>
  );
}
