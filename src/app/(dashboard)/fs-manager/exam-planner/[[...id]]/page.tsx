'use client';

import { routes } from '@/config/routes';
import TestTable from '@/app/shared/exams/test-list/table';
import { useTranslations } from 'next-intl';

import CreateEditTestModal from './create-edit';
import React from 'react';
import TableLayout from '../table-layout';

export default function TestsPage() {
  const t = useTranslations('common');

  const pageHeader = {
    title: t('pageHeaders.testPlanner'),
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
        name: t('pageHeaders.testPlanner'),
      },
    ],
  };

  return (
    <TableLayout
      title={pageHeader.title}
      breadcrumb={pageHeader.breadcrumb}
    >
      <TestTable />

      <CreateEditTestModal />
    </TableLayout>
  );
}
