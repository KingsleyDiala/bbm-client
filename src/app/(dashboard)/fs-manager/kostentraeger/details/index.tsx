'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import Footer from './components/footer';
import BenefactorDetailsBody from './components/body';
import BenefactorDetailsHeader from './components/header';
import { useTheme } from 'next-themes';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import useBenefactorStore from 'store/fs-manager/benefactors';

const BenefactorDetailView = () => {
  const { openModal } = useCustomModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const store = useBenefactorStore();
  const theme = useTheme();

  useEffect(() => {
    const benefactor = store.getBenefactor(params?.id?.[0]);
    if (
      pathname === routes.fsManager.fahrschueler.details(params?.id?.[0]) &&
      !!benefactor
    ) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname, store.benefactors]);

  useEffect(() => {
    const benefactor = store.getBenefactor(params?.id?.[0]);
    if (shouldOpenModal && benefactor) {
      openModal({
        view: <BenefactorDetailsView benefactor={benefactor} />,
        size: '5xl',
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
        className: 'max-w-[1900px] dark:bg-gray-30',
        isDismissible: false,
      });
    }
  }, [shouldOpenModal]);

  return null;
};

export default BenefactorDetailView;

export function BenefactorDetailsView(props: {
  benefactor: TBenefactor;
  onClose?: VoidFunction;
}) {
  const benefactors = useBenefactorStore().getBenefactor(
    props.benefactor.id
  ) as TBenefactor;
  return (
    <div className=" relative h-[86vh] min-h-[800px] w-[100%] px-[5px]">
      <BenefactorDetailsHeader benefactor={benefactors} />
      <BenefactorDetailsBody benefactor={benefactors} />
      <Footer benefactor={benefactors} onClose={props.onClose} />
    </div>
  );
}
