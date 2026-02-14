'use client';

import { routes } from '@/config/routes';
import { useTranslations } from 'next-intl';

import TableLayout from '../table-layout';
import dynamic from 'next/dynamic';
const CreateBenefactorModal = dynamic(() => import('./create-edit'), {
  ssr: false,
});
const BenefactorsTable = dynamic(
  () => import('@/app/shared/cost-carriers/benefactor-list/table'),
  { ssr: false }
);

export default function BenefactorsPage() {
  const t = useTranslations('common');

  const pageHeader = {
    title: t('pageHeaders.costCarriers'),
    breadcrumb: [
      {
        href: routes.fsManager.students.index,
        name: t('pageHeaders.apps'),
      },
      {
        href: routes.drivingSchool,
        name: t('pageHeaders.fsManager'),
      },
      {
        name: t('pageHeaders.costCarriers'),
      },
    ],
  };

  return (
    <TableLayout
      title={pageHeader.title}
      breadcrumb={pageHeader.breadcrumb}
    >
      <BenefactorsTable />

      <CreateBenefactorModal />
    </TableLayout>
  );
}
