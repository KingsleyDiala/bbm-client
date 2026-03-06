import LeaveRequestsView from '../../leave-requests/leave-requests-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Urlaubsanträge'),
};

export default function LeaveRequestsPage() {
  return <LeaveRequestsView />;
}
