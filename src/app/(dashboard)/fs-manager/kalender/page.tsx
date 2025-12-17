'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';

const FSCalendar = dynamic(() => import('./calendar'), { ssr: false });
const SelectorComponent = dynamic(
  () => import('./components/selector-component'),
  { ssr: false }
);

export default function EventCalendarPage() {
  const t = useTranslations('common');

  const pageHeader = {
    title: t('pageHeaders.calendar'),
    breadcrumb: [
      {
        href: '#',
        name: t('pageHeaders.apps'),
      },
      {
        href: '#',
        name: t('pageHeaders.fsManager'),
      },
      {
        href: routes.eventCalendar,
        name: t('pageHeaders.calendar'),
      },
    ],
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <SelectorComponent />
        </div>
      </PageHeader>

      <FSCalendar />
    </>
  );
}
