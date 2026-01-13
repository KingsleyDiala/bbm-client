import ReconciliationRunsTable from '@/app/shared/finsuite/reconciliation/runs/table';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Abstimmungsläufe'),
};

export default function ReconciliationRunsPage() {
  return (
    <div className="@container">
      <ReconciliationRunsTable className="mt-4" />
    </div>
  );
}
