import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import InstructorSelector from './components/instructorSelector';
import FSCalendar from './components';

export const metadata = {
  ...metaObject('Terminkalender'),
};

const pageHeader = {
  title: 'Terminkalender',
  breadcrumb: [
    {
      href: '#',
      name: 'Apps',
    },
    {
      href: '#',
      name: 'FS Manager',
    },
    {
      href: routes.eventCalendar,
      name: 'Kalender',
    },
  ],
};

export default function EventCalendarPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <InstructorSelector />
        </div>
      </PageHeader>

      <FSCalendar />
    </>
  );
}
