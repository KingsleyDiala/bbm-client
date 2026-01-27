import ReconciliationDashboard from '@/app/shared/finsuite/reconciliation/dashboard-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Abstimmung'),
};

export default function ReconciliationPage() {
  return (
    <div className="@container">
      <ReconciliationDashboard className="mt-4" />
    </div>
  );
}
