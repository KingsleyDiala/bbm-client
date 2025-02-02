'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import Footer from './components/footer';
import InstructorDetailsBody from './components/body';
import InstructorDetailsHeader from './components/header';
import useInstructorStore from 'store/fs-manager/instructors';

const InstructorDetailView = () => {
  const { openModal } = useCustomModal();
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
      openModal({
        view: <View />,
        size: '5xl',
        className: 'max-w-[1710px]',
        isDismissible: false,
      });
    }
  }, [shouldOpenModal]);

  return null;
};

export default InstructorDetailView;

function View() {
  return (
    <div className=" relative h-[86vh] min-h-[800px] w-[100%] px-[5px]">
      <InstructorDetailsHeader />
      <InstructorDetailsBody />
      <Footer />
    </div>
  );
}
