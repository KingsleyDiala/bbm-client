import { metaObject } from '@/config/site.config';
import NotificationsPageView from './notifications-view';

export const metadata = {
  ...metaObject('Benachrichtigungen'),
};

export default function NotificationsPage() {
  return <NotificationsPageView />;
}
