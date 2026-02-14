import DeletionRequestsView from '@/app/shared/admin/deletion-requests/deletion-requests-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Konto-Löschungsanfragen'),
};

export default function DeletionRequestsPage() {
  return <DeletionRequestsView />;
}
