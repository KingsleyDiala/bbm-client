'use client';
import React, { useEffect, useState } from 'react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import dynamic from 'next/dynamic';
import useInstructorStore from 'store/fs-manager/instructors';
import { TInstructor } from 'store/fs-manager/types';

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
