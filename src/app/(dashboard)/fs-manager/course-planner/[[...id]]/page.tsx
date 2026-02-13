'use client';

import { routes } from '@/config/routes';
import CourseTable from '@/app/shared/course-planner/course-list/table';
import { useTranslations } from 'next-intl';

import CreateCourseModal from './create-edit';
import TableLayout from '../table-layout';

export default function CoursePlannerPage() {
  const t = useTranslations('common');

  const pageHeader = {
    title: t('pageHeaders.coursePlanner'),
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
        name: t('pageHeaders.coursePlanner'),
      },
    ],
  };

  return (
    <TableLayout
      title={pageHeader.title}
      breadcrumb={pageHeader.breadcrumb}
    >
      <CourseTable />

      <CreateCourseModal />
    </TableLayout>
  );
}
